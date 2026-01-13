import { NextRequest, NextResponse } from 'next/server'
import { Keypair, PublicKey } from '@solana/web3.js'
import { supabaseAdmin } from '@/lib/database'
import { encryptPrivateKey } from '@/lib/encryption'
import { isValidSolanaAddress } from '@/lib/solana'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      name,
      symbol,
      description,
      imageUrl,
      telegramUsername,
      creatorWallet,
      initialBuy,
    } = body

    // Validation
    if (!name || !symbol || !creatorWallet || !telegramUsername) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (!isValidSolanaAddress(creatorWallet)) {
      return NextResponse.json(
        { error: 'Invalid creator wallet address' },
        { status: 400 }
      )
    }

    if (symbol.length > 10) {
      return NextResponse.json(
        { error: 'Symbol must be 10 characters or less' },
        { status: 400 }
      )
    }

    if (!telegramUsername.match(/^@?[\w\d_]{5,}$/)) {
      return NextResponse.json(
        { error: 'Invalid Telegram username' },
        { status: 400 }
      )
    }

    // Generate fee wallet
    const feeWallet = Keypair.generate()
    const encryptedPrivateKey = encryptPrivateKey(feeWallet.secretKey)

    // TODO: Integrate with pump.fun SDK to create token
    // For now, we'll just generate a mock token mint
    const tokenMint = Keypair.generate().publicKey.toString()

    // Save to database
    const { data, error } = await supabaseAdmin
      .from('coins')
      .insert([
        {
          token_mint: tokenMint,
          creator_wallet: creatorWallet,
          fee_wallet_pubkey: feeWallet.publicKey.toString(),
          fee_wallet_privkey: encryptedPrivateKey,
          telegram_username: telegramUsername,
          telegram_verified: false,
          metadata: {
            name,
            symbol,
            description,
            image_url: imageUrl,
          },
        },
      ])
      .select()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to create coin record' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      coin: data?.[0],
      tokenMint,
      feeWallet: feeWallet.publicKey.toString(),
      message: 'Coin created successfully. Please verify your Telegram username to claim fees.',
    })
  } catch (error) {
    console.error('Error creating coin:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
