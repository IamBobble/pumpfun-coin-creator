import { NextRequest, NextResponse } from 'next/server'
import { PublicKey } from '@solana/web3.js'
import { getBalance, isValidSolanaAddress } from '@/lib/solana'
import { supabaseAdmin } from '@/lib/database'

export async function GET(req: NextRequest) {
  try {
    const feeWalletAddress = req.nextUrl.searchParams.get('feeWallet')
    const coinId = req.nextUrl.searchParams.get('coinId')

    if (!feeWalletAddress) {
      return NextResponse.json(
        { error: 'Missing feeWallet parameter' },
        { status: 400 }
      )
    }

    if (!isValidSolanaAddress(feeWalletAddress)) {
      return NextResponse.json(
        { error: 'Invalid fee wallet address' },
        { status: 400 }
      )
    }

    // Get balance
    const balanceSOL = await getBalance(feeWalletAddress)

    // Get coin details if coinId provided
    let coinDetails = null
    if (coinId) {
      const { data, error } = await supabaseAdmin
        .from('coins')
        .select('*')
        .eq('id', coinId)
        .single()

      if (!error && data) {
        coinDetails = {
          ...data,
          fee_wallet_privkey: undefined, // Never return the encrypted key
        }
      }
    }

    return NextResponse.json({
      success: true,
      feeWallet: feeWalletAddress,
      balanceSOL,
      balanceLamports: Math.floor(balanceSOL * 1e9),
      coinDetails,
    })
  } catch (error) {
    console.error('Error getting fee balance:', error)
    return NextResponse.json(
      { error: 'Failed to get fee balance' },
      { status: 500 }
    )
  }
}
