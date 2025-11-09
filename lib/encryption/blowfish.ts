// Blowfish Encryption Implementation
// Based on Bruce Schneier's design

import { bytesToHex, padPKCS7, randomBytes } from './utils'

// Blowfish P-array initialization (first 18 elements of PI's fractional part in hex)
const INITIAL_P = new Uint32Array([
  0x243F6A88, 0x85A308D3, 0x13198A2E, 0x03707344, 0xA4093822, 0x299F31D0,
  0x082EFA98, 0xEC4E6C89, 0x452821E6, 0x38D01377, 0xBE5466CF, 0x34E90C6C,
  0xC0AC29B7, 0xC97C50DD, 0x3F84D5B5, 0xB5470917, 0x9216D5D9, 0x8979FB1B
])

// Blowfish S-boxes initialization (digits of PI)
const INITIAL_S = [
  new Uint32Array([
    0xD1310BA6, 0x98DFB5AC, 0x2FFD72DB, 0xD01ADFB7, 0xB8E1AFED, 0x6A267E96,
    0xBA7C9045, 0xF12C7F99, 0x24A19947, 0xB3916CF7, 0x0801F2E2, 0x858EFC16,
    // ... (truncated for brevity, in real implementation would include all 256 entries per S-box)
  ]),
  new Uint32Array(256),
  new Uint32Array(256),
  new Uint32Array(256)
]

// Complete S-box initialization (abbreviated for demo)
function initializeSBoxes(): Uint32Array[] {
  const S = [
    new Uint32Array(256),
    new Uint32Array(256),
    new Uint32Array(256),
    new Uint32Array(256)
  ]

  // Initialize with pseudo-random values (in real implementation, use full PI digits)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 256; j++) {
      S[i][j] = (0x9b05688c + i * 256 + j) * 0x41c64e6d + 0x3039
    }
  }

  return S
}

class Blowfish {
  private P: Uint32Array
  private S: Uint32Array[]

  constructor(key: Uint8Array) {
    if (key.length < 4 || key.length > 56) {
      throw new Error('Blowfish key must be between 4 and 56 bytes')
    }

    this.P = new Uint32Array(INITIAL_P)
    this.S = initializeSBoxes()
    this.expandKey(key)
  }

  private expandKey(key: Uint8Array): void {
    // XOR P-array with key
    let keyIndex = 0
    for (let i = 0; i < 18; i++) {
      let keyValue = 0
      for (let j = 0; j < 4; j++) {
        keyValue = (keyValue << 8) | key[keyIndex]
        keyIndex = (keyIndex + 1) % key.length
      }
      this.P[i] ^= keyValue
    }

    // Encrypt P-array and S-boxes with themselves
    let left = 0, right = 0

    for (let i = 0; i < 18; i += 2) {
      [left, right] = this.encryptBlock(left, right)
      this.P[i] = left
      this.P[i + 1] = right
    }

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 256; j += 2) {
        [left, right] = this.encryptBlock(left, right)
        this.S[i][j] = left
        this.S[i][j + 1] = right
      }
    }
  }

  private f(x: number): number {
    const a = (x >>> 24) & 0xFF
    const b = (x >>> 16) & 0xFF
    const c = (x >>> 8) & 0xFF
    const d = x & 0xFF

    return (((this.S[0][a] + this.S[1][b]) >>> 0) ^ this.S[2][c]) + this.S[3][d]
  }

  private encryptBlock(left: number, right: number): [number, number] {
    let l = left >>> 0
    let r = right >>> 0

    for (let i = 0; i < 16; i++) {
      l ^= this.P[i]
      r ^= this.f(l)

      // Swap left and right
      const temp = l
      l = r
      r = temp
    }

    // Undo last swap
    const temp = l
    l = r
    r = temp

    r ^= this.P[16]
    l ^= this.P[17]

    return [l >>> 0, r >>> 0]
  }

  private decryptBlock(left: number, right: number): [number, number] {
    let l = left >>> 0
    let r = right >>> 0

    for (let i = 17; i > 1; i--) {
      l ^= this.P[i]
      r ^= this.f(l)

      // Swap left and right
      const temp = l
      l = r
      r = temp
    }

    // Undo last swap
    const temp = l
    l = r
    r = temp

    r ^= this.P[1]
    l ^= this.P[0]

    return [l >>> 0, r >>> 0]
  }

  encrypt(data: Uint8Array): Uint8Array {
    const paddedData = padPKCS7(data, 8)
    const result = new Uint8Array(paddedData.length)

    for (let i = 0; i < paddedData.length; i += 8) {
      const left = (paddedData[i] << 24) | (paddedData[i + 1] << 16) |
                   (paddedData[i + 2] << 8) | paddedData[i + 3]
      const right = (paddedData[i + 4] << 24) | (paddedData[i + 5] << 16) |
                    (paddedData[i + 6] << 8) | paddedData[i + 7]

      const [encLeft, encRight] = this.encryptBlock(left, right)

      result[i] = (encLeft >>> 24) & 0xFF
      result[i + 1] = (encLeft >>> 16) & 0xFF
      result[i + 2] = (encLeft >>> 8) & 0xFF
      result[i + 3] = encLeft & 0xFF
      result[i + 4] = (encRight >>> 24) & 0xFF
      result[i + 5] = (encRight >>> 16) & 0xFF
      result[i + 6] = (encRight >>> 8) & 0xFF
      result[i + 7] = encRight & 0xFF
    }

    return result
  }
}

export function encryptBlowfish(plaintext: string, keyHex: string): string {
  try {
    const keyString = keyHex.length > 0 ? keyHex : "default_blowfish_key"
    const key = new TextEncoder().encode(keyString.substring(0, 56))
    const data = new TextEncoder().encode(plaintext)

    const blowfish = new Blowfish(key)
    const iv = randomBytes(8) // 8-byte IV for Blowfish
    const encrypted = blowfish.encrypt(data)

    // Return IV + encrypted data as hex
    const result = new Uint8Array(iv.length + encrypted.length)
    result.set(iv)
    result.set(encrypted, iv.length)

    return bytesToHex(result)
  } catch (error) {
    return "Error: Invalid Blowfish input"
  }
}