import { NextRequest, NextResponse } from 'next/server'
import * as jose from 'jose'
import { supabaseAdmin } from '@/lib/database'
import {
  sendMessage,
  BOT_MESSAGES,
  formatBalance,
  formatTransaction
} from '@/lib/telegram'
import { getBalance, isValidSolanaAddress } from '@/lib/solana'
import { decryptPrivateKey } from '@/lib/encryption'
import { Keypair, Transaction, SystemProgram, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js'
import { connection } from '@/lib/solana'

const JWT_SECRET = process.env.JWT_SECRET || ''

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const message = body.message

    if (!message) {
      return NextResponse.json({ ok: true })
    }

    const chatId = message.chat.id
    const text = message.text || ''
    const userId = message.from.id
    const username = message.from.username

    // Parse command and arguments
    const parts = text.trim().split(/\s+/)
    const command = parts[0].toLowerCase()
    const args = parts.slice(1)

    try {
      if (command === '/start') {
        await handleStart(chatId, username)
      } else if (command === '/verify') {
        await handleVerify(chatId, username, userId, args.join(' '))
      } else if (command === '/balance') {
        await handleBalance(chatId, userId, username)
      } else if (command === '/withdraw') {
        await handleWithdraw(chatId, userId, username, args[0])
      } else if (command === '/status') {
        await handleStatus(chatId, userId, username)
      } else if (command === '/help') {
        await sendMessage(chatId, BOT_MESSAGES.WELCOME)
      } else {
        await sendMessage(
          chatId,
          'Unknown command. Use /help to see available commands.'
        )
      }
    } catch (error) {
      console.error('Error handling command:', error)
      await sendMessage(
        chatId,
        'An error occurred. Please try again later.'
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Error in telegram webhook:', error)
    return NextResponse.json({ ok: true })
  }
}

async function handleStart(chatId: number, username?: string) {
  await sendMessage(chatId, BOT_MESSAGES.WELCOME)
}

async function handleVerify(
  chatId: number,
  username: string | undefined,
  userId: number,
  verificationCode: string
) {
  if (!verificationCode) {
    await sendMessage(
      chatId,
      'Please provide a verification code: /verify <code>'
    )
    return
  }

  if (!JWT_SECRET) {
    await sendMessage(chatId, BOT_MESSAGES.INVALID_CODE)
    return
  }

  try {
    // Verify JWT
    const secret = new TextEncoder().encode(JWT_SECRET)
    const verified = await jose.jwtVerify(verificationCode, secret)
    const payload = verified.payload as any

    const coinId = payload.coinId
    const telegramUsername = payload.telegramUsername

    // Verify username matches
    if (username && username !== telegramUsername) {
      await sendMessage(
        chatId,
        'Verification code username does not match your Telegram username.'
      )
      return
    }

    // Update coin record
    const { error } = await supabaseAdmin
      .from('coins')
      .update({
        telegram_verified: true,
        telegram_user_id: userId,
      })
      .eq('id', coinId)

    if (error) {
      console.error('Database error:', error)
      await sendMessage(chatId, BOT_MESSAGES.INVALID_CODE)
      return
    }

    await sendMessage(chatId, BOT_MESSAGES.VERIFIED)
  } catch (error) {
    console.error('Verification error:', error)
    await sendMessage(chatId, BOT_MESSAGES.INVALID_CODE)
  }
}

async function handleBalance(
  chatId: number,
  userId: number,
  username: string | undefined
) {
  try {
    // Get all verified coins for this user
    const { data: coins, error } = await supabaseAdmin
      .from('coins')
      .select('*')
      .eq('telegram_user_id', userId)
      .eq('telegram_verified', true)

    if (error || !coins || coins.length === 0) {
      await sendMessage(chatId, BOT_MESSAGES.NOT_VERIFIED)
      return
    }

    // Get balance for each coin's fee wallet
    let totalBalance = 0
    let response = '📊 <b>Your Coin Fee Balances:</b>\n\n'

    for (const coin of coins) {
      const balance = await getBalance(coin.fee_wallet_pubkey)
      totalBalance += balance
      response += `<b>${coin.metadata.symbol}</b> (${coin.metadata.name})\n`
      response += `${formatBalance(balance)}\n`
      response += `Wallet: <code>${coin.fee_wallet_pubkey.slice(0, 8)}...${coin.fee_wallet_pubkey.slice(-8)}</code>\n\n`
    }

    response += `<b>Total Balance: ${totalBalance.toFixed(4)} SOL</b>`

    await sendMessage(chatId, response)
  } catch (error) {
    console.error('Error getting balance:', error)
    await sendMessage(chatId, 'Failed to retrieve balance. Please try again.')
  }
}

async function handleWithdraw(
  chatId: number,
  userId: number,
  username: string | undefined,
  destinationWallet: string | undefined
) {
  try {
    if (!destinationWallet) {
      await sendMessage(
        chatId,
        'Please provide a destination wallet: /withdraw <solana_wallet>'
      )
      return
    }

    if (!isValidSolanaAddress(destinationWallet)) {
      await sendMessage(chatId, BOT_MESSAGES.INVALID_ADDRESS)
      return
    }

    // Get verified coins for this user
    const { data: coins, error } = await supabaseAdmin
      .from('coins')
      .select('*')
      .eq('telegram_user_id', userId)
      .eq('telegram_verified', true)

    if (error || !coins || coins.length === 0) {
      await sendMessage(chatId, BOT_MESSAGES.NOT_VERIFIED)
      return
    }

    await sendMessage(chatId, BOT_MESSAGES.WITHDRAWAL_INITIATED)

    // Process withdrawal for each coin
    let successCount = 0
    let failureCount = 0

    for (const coin of coins) {
      try {
        // Get balance
        const balance = await getBalance(coin.fee_wallet_pubkey)

        if (balance <= 0.001) {
          // Skip if dust balance
          continue
        }

        // Decrypt private key
        const decrypted = decryptPrivateKey(coin.fee_wallet_privkey)
        const feeKeypair = Keypair.fromSecretKey(decrypted)

        // Create transaction
        const transaction = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: feeKeypair.publicKey,
            toPubkey: new PublicKey(destinationWallet),
            lamports: Math.floor((balance - 0.0005) * LAMPORTS_PER_SOL), // Leave 0.0005 SOL for fees
          })
        )

        // Send transaction
        transaction.feePayer = feeKeypair.publicKey
        transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash
        transaction.sign(feeKeypair)

        const signature = await connection.sendRawTransaction(transaction.serialize())
        await connection.confirmTransaction(signature)

        // Record withdrawal
        await supabaseAdmin.from('withdrawals').insert([
          {
            coin_id: coin.id,
            destination_wallet: destinationWallet,
            amount: (balance - 0.0005).toString(),
            status: 'completed',
            transaction_signature: signature,
            telegram_message_id: null,
          },
        ])

        successCount++

        // Send confirmation
        const explorerLink = formatTransaction(signature)
        await sendMessage(
          chatId,
          `✅ Withdrew ${(balance - 0.0005).toFixed(4)} SOL from <b>${coin.metadata.symbol}</b>\n${explorerLink}`
        )
      } catch (error) {
        console.error('Withdrawal error for coin:', error)
        failureCount++
      }
    }

    if (successCount === 0 && failureCount > 0) {
      await sendMessage(chatId, BOT_MESSAGES.WITHDRAWAL_FAILED)
    } else if (successCount > 0) {
      await sendMessage(chatId, BOT_MESSAGES.WITHDRAWAL_SUCCESS)
    }
  } catch (error) {
    console.error('Error handling withdrawal:', error)
    await sendMessage(chatId, BOT_MESSAGES.WITHDRAWAL_FAILED)
  }
}

async function handleStatus(
  chatId: number,
  userId: number,
  username: string | undefined
) {
  try {
    // Get all coins for this user
    const { data: coins, error } = await supabaseAdmin
      .from('coins')
      .select('*')
      .eq('telegram_user_id', userId)

    if (error || !coins || coins.length === 0) {
      await sendMessage(chatId, 'You have no coins created yet.')
      return
    }

    let response = '📋 <b>Your Coins Status:</b>\n\n'

    for (const coin of coins) {
      const status = coin.telegram_verified ? '✅ Verified' : '⏳ Pending'
      response += `<b>${coin.metadata.symbol}</b> - ${status}\n`
      response += `Mint: <code>${coin.token_mint.slice(0, 8)}...${coin.token_mint.slice(-8)}</code>\n\n`
    }

    await sendMessage(chatId, response)
  } catch (error) {
    console.error('Error getting status:', error)
    await sendMessage(chatId, 'Failed to retrieve status. Please try again.')
  }
}

export function GET(req: NextRequest) {
  return NextResponse.json({ ok: true })
}
