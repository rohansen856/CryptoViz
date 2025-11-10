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

    const result = encrypt(text, 'keccak256', '')

    const userAgent = request.headers.get('user-agent') || ''
    const isCurl = userAgent.includes('curl')

    if (isCurl) {
      return new NextResponse(result, {
        headers: { 'Content-Type': 'text/plain' }
      })
    }

    return NextResponse.json({
      algorithm: 'keccak256',
      input: text,
      result
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'Keccak-256 hashing failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}