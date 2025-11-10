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

    const result = encrypt(text, 'ecdsa', '')

    const userAgent = request.headers.get('user-agent') || ''
    const isCurl = userAgent.includes('curl')

    if (isCurl) {
      return new NextResponse(result, {
        headers: { 'Content-Type': 'text/plain' }
      })
    }

    return NextResponse.json({
      algorithm: 'ecdsa',
      input: text,
      result,
      note: 'Returns ECDSA signature (r + s values)'
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'ECDSA signing failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}