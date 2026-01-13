import { NextRequest, NextResponse } from 'next/server'
import * as jose from 'jose'

const JWT_SECRET = process.env.JWT_SECRET || ''

if (!JWT_SECRET) {
  console.warn('JWT_SECRET not configured')
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { coinId, telegramUsername } = body

    if (!coinId || !telegramUsername) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (!JWT_SECRET) {
      return NextResponse.json(
        { error: 'Server not properly configured' },
        { status: 500 }
      )
    }

    // Create JWT with 10 minute expiration
    const secret = new TextEncoder().encode(JWT_SECRET)
    const token = await jose.SignJWT({
      coinId,
      telegramUsername,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('10m')
      .sign(secret)

    return NextResponse.json({
      success: true,
      verificationCode: token,
      expiresIn: 600, // 10 minutes in seconds
      message:
        'Send this code to the bot using /verify <code> to claim fees from this coin',
    })
  } catch (error) {
    console.error('Error generating verification code:', error)
    return NextResponse.json(
      { error: 'Failed to generate verification code' },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const coinId = req.nextUrl.searchParams.get('coinId')
    const telegramUsername = req.nextUrl.searchParams.get('telegramUsername')

    if (!coinId || !telegramUsername) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    // For GET requests, we'll redirect to the POST endpoint via a form
    const body = JSON.stringify({ coinId, telegramUsername })

    // Create a new request with POST method
    const postReq = new NextRequest(req, {
      method: 'POST',
      body,
    })

    return POST(postReq)
  } catch (error) {
    console.error('Error in verify-telegram GET:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
