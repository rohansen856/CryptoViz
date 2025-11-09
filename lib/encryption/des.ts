// 3DES (Triple DES) Implementation
// Educational implementation - simplified but demonstrates the concept

import { bytesToHex, padPKCS7, randomBytes } from './utils'

// DES S-boxes (simplified - first S-box only for demo)
const SBOX = [
  [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
    [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
    [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
    [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13]
  ]
  // Additional S-boxes would be here in full implementation
]

// Initial permutation table (simplified)
const IP = [
  58, 50, 42, 34, 26, 18, 10, 2,
  60, 52, 44, 36, 28, 20, 12, 4,
  62, 54, 46, 38, 30, 22, 14, 6,
  64, 56, 48, 40, 32, 24, 16, 8,
  57, 49, 41, 33, 25, 17, 9, 1,
  59, 51, 43, 35, 27, 19, 11, 3,
  61, 53, 45, 37, 29, 21, 13, 5,
  63, 55, 47, 39, 31, 23, 15, 7
]

class SimpleDES {
  private keys: Uint8Array[]

  constructor(key: Uint8Array) {
    if (key.length !== 8) {
      throw new Error('DES key must be 8 bytes')
    }
    this.keys = this.generateRoundKeys(key)
  }

  private generateRoundKeys(key: Uint8Array): Uint8Array[] {
    const keys: Uint8Array[] = []

    // Simplified key schedule - just use rotated/modified versions of the main key
    for (let round = 0; round < 16; round++) {
      const roundKey = new Uint8Array(8)
      for (let i = 0; i < 8; i++) {
        roundKey[i] = key[(i + round) % 8] ^ (round + 1)
      }
      keys.push(roundKey)
    }

    return keys
  }

  private feistel(right: Uint32Array, key: Uint8Array): Uint32Array {
    // Simplified Feistel function
    const expanded = new Uint32Array(8)

    // Simple expansion and key mixing
    for (let i = 0; i < 8; i++) {
      expanded[i] = (right[i % 4] ^ key[i]) & 0xFF
    }

    // Simplified S-box substitution
    const substituted = new Uint32Array(4)
    for (let i = 0; i < 4; i++) {
      const input = expanded[i * 2] & 0x3F
      const row = (input & 0x30) >> 4
      const col = input & 0x0F
      substituted[i] = SBOX[0][row % 4][col % 16]
    }

    return substituted
  }

  private desRound(left: Uint32Array, right: Uint32Array, key: Uint8Array): [Uint32Array, Uint32Array] {
    const newLeft = new Uint32Array(right)
    const f = this.feistel(right, key)
    const newRight = new Uint32Array(4)

    for (let i = 0; i < 4; i++) {
      newRight[i] = left[i] ^ f[i]
    }

    return [newLeft, newRight]
  }

  encryptBlock(block: Uint8Array): Uint8Array {
    // Convert bytes to 32-bit words
    let left = new Uint32Array(4)
    let right = new Uint32Array(4)

    for (let i = 0; i < 4; i++) {
      left[i] = block[i]
      right[i] = block[i + 4]
    }

    // 16 rounds
    for (let round = 0; round < 16; round++) {
      [left, right] = this.desRound(left, right, this.keys[round])
    }

    // Final swap and convert back to bytes
    const result = new Uint8Array(8)
    for (let i = 0; i < 4; i++) {
      result[i] = right[i] & 0xFF
      result[i + 4] = left[i] & 0xFF
    }

    return result
  }

  decryptBlock(block: Uint8Array): Uint8Array {
    // Convert bytes to 32-bit words
    let left = new Uint32Array(4)
    let right = new Uint32Array(4)

    for (let i = 0; i < 4; i++) {
      left[i] = block[i]
      right[i] = block[i + 4]
    }

    // 16 rounds with reversed key order
    for (let round = 15; round >= 0; round--) {
      [left, right] = this.desRound(left, right, this.keys[round])
    }

    // Final swap and convert back to bytes
    const result = new Uint8Array(8)
    for (let i = 0; i < 4; i++) {
      result[i] = right[i] & 0xFF
      result[i + 4] = left[i] & 0xFF
    }

    return result
  }
}

class TripleDES {
  private des1: SimpleDES
  private des2: SimpleDES
  private des3: SimpleDES

  constructor(key: Uint8Array) {
    if (key.length !== 24) {
      throw new Error('3DES key must be 24 bytes')
    }

    this.des1 = new SimpleDES(key.slice(0, 8))
    this.des2 = new SimpleDES(key.slice(8, 16))
    this.des3 = new SimpleDES(key.slice(16, 24))
  }

  encryptBlock(block: Uint8Array): Uint8Array {
    // Encrypt -> Decrypt -> Encrypt (EDE mode)
    let result = this.des1.encryptBlock(block)
    result = this.des2.decryptBlock(result)
    result = this.des3.encryptBlock(result)
    return result
  }

  encrypt(data: Uint8Array): Uint8Array {
    const paddedData = padPKCS7(data, 8)
    const result = new Uint8Array(paddedData.length)

    for (let i = 0; i < paddedData.length; i += 8) {
      const block = paddedData.slice(i, i + 8)
      const encrypted = this.encryptBlock(block)
      result.set(encrypted, i)
    }

    return result
  }
}

export function encrypt3DES(plaintext: string, keyHex: string): string {
  try {
    // Prepare 24-byte key
    const keyString = keyHex.padEnd(48, '0').substring(0, 48)
    const key = new Uint8Array(24)

    for (let i = 0; i < 24; i++) {
      const hex = keyString.substring(i * 2, i * 2 + 2)
      key[i] = parseInt(hex, 16) || 0
    }

    const data = new TextEncoder().encode(plaintext)
    const tripleDes = new TripleDES(key)
    const iv = randomBytes(8)
    const encrypted = tripleDes.encrypt(data)

    // Return IV + encrypted data as hex
    const result = new Uint8Array(iv.length + encrypted.length)
    result.set(iv)
    result.set(encrypted, iv.length)

    return bytesToHex(result)
  } catch (error) {
    return "Error: Invalid 3DES input"
  }
}