import { NextRequest, NextResponse } from 'next/server'
import { encrypt } from '@/lib/encryption'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const text = searchParams.get('text')
    const key = searchParams.get('key')

    if (!text) {
      return NextResponse.json(
        { error: 'Missing required parameter: text' },
        { status: 400 }
      )
    }

    if (!key) {
      return NextResponse.json(
        { error: 'Missing required parameter: key' },
        { status: 400 }
      )
    }

    const result = encrypt(text, 'chacha20', key)

    const userAgent = request.headers.get('user-agent') || ''
    const isCurl = userAgent.includes('curl')

    if (isCurl) {
      return new NextResponse(result, {
        headers: { 'Content-Type': 'text/plain' }
      })
    }

    return NextResponse.json({
      algorithm: 'chacha20',
      input: text,
      key: '***hidden***',
      result
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'ChaCha20 encryption failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}