import { NextRequest, NextResponse } from 'next/server'
import { encrypt } from '@/lib/encryption'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const text = searchParams.get('text')

    if (!text) {
      return NextResponse.json(
        { error: 'Missing required parameter: text' },
        { status: 400 }
      )
    }

    const result = encrypt(text, 'secp256k1', '')

    const userAgent = request.headers.get('user-agent') || ''
    const isCurl = userAgent.includes('curl')

    if (isCurl) {
      return new NextResponse(result, {
        headers: { 'Content-Type': 'text/plain' }
      })
    }

    return NextResponse.json({
      algorithm: 'secp256k1',
      input: text,
      result,
      note: 'Returns compressed public key for Bitcoin/Ethereum'
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'secp256k1 key generation failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}