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

    const result = encrypt(text, 'aes', key)

    // For curl/simple usage, return plain text
    const userAgent = request.headers.get('user-agent') || ''
    const isCurl = userAgent.includes('curl')

    if (isCurl) {
      return new NextResponse(result, {
        headers: { 'Content-Type': 'text/plain' }
      })
    }

    return NextResponse.json({
      algorithm: 'aes',
      input: text,
      key: '***hidden***',
      result
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'AES encryption failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, key } = body

    if (!text) {
      return NextResponse.json(
        { error: 'Missing required field: text' },
        { status: 400 }
      )
    }

    if (!key) {
      return NextResponse.json(
        { error: 'Missing required field: key' },
        { status: 400 }
      )
    }

    const result = encrypt(text, 'aes', key)

    return NextResponse.json({
      algorithm: 'aes',
      input: text,
      key: '***hidden***',
      result
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'AES encryption failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}