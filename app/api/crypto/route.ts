import { NextRequest, NextResponse } from 'next/server'
import { encrypt } from '@/lib/encryption'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const algorithm = searchParams.get('algorithm')
    const text = searchParams.get('text')
    const key = searchParams.get('key')

    if (!algorithm) {
      return NextResponse.json(
        { error: 'Missing required parameter: algorithm' },
        { status: 400 }
      )
    }

    if (!text) {
      return NextResponse.json(
        { error: 'Missing required parameter: text' },
        { status: 400 }
      )
    }

    // For hashing algorithms, key is optional
    const hashingAlgorithms = ['sha256', 'sha3', 'keccak256', 'ripemd160']
    if (!hashingAlgorithms.includes(algorithm) && !key) {
      return NextResponse.json(
        { error: 'Missing required parameter: key (required for encryption algorithms)' },
        { status: 400 }
      )
    }

    const result = encrypt(text, algorithm, key || '')

    return NextResponse.json({
      algorithm,
      input: text,
      key: key ? '***hidden***' : undefined,
      result
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid algorithm or encryption failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { algorithm, text, key } = body

    if (!algorithm) {
      return NextResponse.json(
        { error: 'Missing required field: algorithm' },
        { status: 400 }
      )
    }

    if (!text) {
      return NextResponse.json(
        { error: 'Missing required field: text' },
        { status: 400 }
      )
    }

    const hashingAlgorithms = ['sha256', 'sha3', 'keccak256', 'ripemd160']
    if (!hashingAlgorithms.includes(algorithm) && !key) {
      return NextResponse.json(
        { error: 'Missing required field: key (required for encryption algorithms)' },
        { status: 400 }
      )
    }

    const result = encrypt(text, algorithm, key || '')

    return NextResponse.json({
      algorithm,
      input: text,
      key: key ? '***hidden***' : undefined,
      result
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid algorithm or encryption failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}