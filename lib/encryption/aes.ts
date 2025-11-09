// AES (Advanced Encryption Standard) Implementation
// Based on FIPS 197 specification

import { bytesToHex, hexToBytes, padPKCS7, randomBytes } from './utils'

// AES S-box
const SBOX = new Uint8Array([
  0x63, 0x7C, 0x77, 0x7B, 0xF2, 0x6B, 0x6F, 0xC5, 0x30, 0x01, 0x67, 0x2B, 0xFE, 0xD7, 0xAB, 0x76,
  0xCA, 0x82, 0xC9, 0x7D, 0xFA, 0x59, 0x47, 0xF0, 0xAD, 0xD4, 0xA2, 0xAF, 0x9C, 0xA4, 0x72, 0xC0,
  0xB7, 0xFD, 0x93, 0x26, 0x36, 0x3F, 0xF7, 0xCC, 0x34, 0xA5, 0xE5, 0xF1, 0x71, 0xD8, 0x31, 0x15,
  0x04, 0xC7, 0x23, 0xC3, 0x18, 0x96, 0x05, 0x9A, 0x07, 0x12, 0x80, 0xE2, 0xEB, 0x27, 0xB2, 0x75,
  0x09, 0x83, 0x2C, 0x1A, 0x1B, 0x6E, 0x5A, 0xA0, 0x52, 0x3B, 0xD6, 0xB3, 0x29, 0xE3, 0x2F, 0x84,
  0x53, 0xD1, 0x00, 0xED, 0x20, 0xFC, 0xB1, 0x5B, 0x6A, 0xCB, 0xBE, 0x39, 0x4A, 0x4C, 0x58, 0xCF,
  0xD0, 0xEF, 0xAA, 0xFB, 0x43, 0x4D, 0x33, 0x85, 0x45, 0xF9, 0x02, 0x7F, 0x50, 0x3C, 0x9F, 0xA8,
  0x51, 0xA3, 0x40, 0x8F, 0x92, 0x9D, 0x38, 0xF5, 0xBC, 0xB6, 0xDA, 0x21, 0x10, 0xFF, 0xF3, 0xD2,
  0xCD, 0x0C, 0x13, 0xEC, 0x5F, 0x97, 0x44, 0x17, 0xC4, 0xA7, 0x7E, 0x3D, 0x64, 0x5D, 0x19, 0x73,
  0x60, 0x81, 0x4F, 0xDC, 0x22, 0x2A, 0x90, 0x88, 0x46, 0xEE, 0xB8, 0x14, 0xDE, 0x5E, 0x0B, 0xDB,
  0xE0, 0x32, 0x3A, 0x0A, 0x49, 0x06, 0x24, 0x5C, 0xC2, 0xD3, 0xAC, 0x62, 0x91, 0x95, 0xE4, 0x79,
  0xE7, 0xC8, 0x37, 0x6D, 0x8D, 0xD5, 0x4E, 0xA9, 0x6C, 0x56, 0xF4, 0xEA, 0x65, 0x7A, 0xAE, 0x08,
  0xBA, 0x78, 0x25, 0x2E, 0x1C, 0xA6, 0xB4, 0xC6, 0xE8, 0xDD, 0x74, 0x1F, 0x4B, 0xBD, 0x8B, 0x8A,
  0x70, 0x3E, 0xB5, 0x66, 0x48, 0x03, 0xF6, 0x0E, 0x61, 0x35, 0x57, 0xB9, 0x86, 0xC1, 0x1D, 0x9E,
  0xE1, 0xF8, 0x98, 0x11, 0x69, 0xD9, 0x8E, 0x94, 0x9B, 0x1E, 0x87, 0xE9, 0xCE, 0x55, 0x28, 0xDF,
  0x8C, 0xA1, 0x89, 0x0D, 0xBF, 0xE6, 0x42, 0x68, 0x41, 0x99, 0x2D, 0x0F, 0xB0, 0x54, 0xBB, 0x16
])

// AES round constants
const RCON = new Uint8Array([
  0x8d, 0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36
])

// Galois field multiplication lookup table for MixColumns
const GMUL = [
  new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]),
  new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x0e, 0x0f]),
  new Uint8Array([0x00, 0x02, 0x04, 0x06, 0x08, 0x0a, 0x0c, 0x0e, 0x10, 0x12, 0x14, 0x16, 0x18, 0x1a, 0x1c, 0x1e]),
  new Uint8Array([0x00, 0x03, 0x06, 0x05, 0x0c, 0x0f, 0x0a, 0x09, 0x18, 0x1b, 0x1e, 0x1d, 0x14, 0x17, 0x12, 0x11])
]

// Initialize full GMUL table
for (let i = 0; i < 256; i++) {
  GMUL[0][i] = 0
  GMUL[1][i] = i
  GMUL[2][i] = (i << 1) ^ (i & 0x80 ? 0x1B : 0)
  GMUL[3][i] = GMUL[2][i] ^ i
}

class AES {
  private keySize: number
  private rounds: number
  private roundKeys: Uint8Array[]

  constructor(key: Uint8Array) {
    this.keySize = key.length
    this.rounds = this.keySize === 16 ? 10 : this.keySize === 24 ? 12 : 14
    this.roundKeys = this.expandKey(key)
  }

  private expandKey(key: Uint8Array): Uint8Array[] {
    const keyWords = this.keySize / 4
    const totalWords = 4 * (this.rounds + 1)
    const w = new Array(totalWords)

    // Copy initial key
    for (let i = 0; i < keyWords; i++) {
      w[i] = new Uint8Array([
        key[4 * i],
        key[4 * i + 1],
        key[4 * i + 2],
        key[4 * i + 3]
      ])
    }

    // Generate remaining words
    for (let i = keyWords; i < totalWords; i++) {
      let temp = new Uint8Array(w[i - 1])

      if (i % keyWords === 0) {
        // RotWord and SubWord
        temp = new Uint8Array([
          SBOX[temp[1]],
          SBOX[temp[2]],
          SBOX[temp[3]],
          SBOX[temp[0]]
        ])
        temp[0] ^= RCON[i / keyWords]
      } else if (keyWords > 6 && i % keyWords === 4) {
        // SubWord for AES-256
        temp = new Uint8Array([
          SBOX[temp[0]],
          SBOX[temp[1]],
          SBOX[temp[2]],
          SBOX[temp[3]]
        ])
      }

      w[i] = new Uint8Array(4)
      for (let j = 0; j < 4; j++) {
        w[i][j] = w[i - keyWords][j] ^ temp[j]
      }
    }

    // Convert to round keys
    const roundKeys = []
    for (let i = 0; i <= this.rounds; i++) {
      const roundKey = new Uint8Array(16)
      for (let j = 0; j < 4; j++) {
        for (let k = 0; k < 4; k++) {
          roundKey[4 * j + k] = w[4 * i + j][k]
        }
      }
      roundKeys.push(roundKey)
    }

    return roundKeys
  }

  private subBytes(state: Uint8Array): void {
    for (let i = 0; i < 16; i++) {
      state[i] = SBOX[state[i]]
    }
  }

  private shiftRows(state: Uint8Array): void {
    const temp = new Uint8Array(state)

    // Row 1: shift left by 1
    state[1] = temp[5]
    state[5] = temp[9]
    state[9] = temp[13]
    state[13] = temp[1]

    // Row 2: shift left by 2
    state[2] = temp[10]
    state[6] = temp[14]
    state[10] = temp[2]
    state[14] = temp[6]

    // Row 3: shift left by 3
    state[3] = temp[15]
    state[7] = temp[3]
    state[11] = temp[7]
    state[15] = temp[11]
  }

  private mixColumns(state: Uint8Array): void {
    const temp = new Uint8Array(state)

    for (let c = 0; c < 4; c++) {
      const col = c * 4
      state[col] = GMUL[2][temp[col]] ^ GMUL[3][temp[col + 1]] ^ temp[col + 2] ^ temp[col + 3]
      state[col + 1] = temp[col] ^ GMUL[2][temp[col + 1]] ^ GMUL[3][temp[col + 2]] ^ temp[col + 3]
      state[col + 2] = temp[col] ^ temp[col + 1] ^ GMUL[2][temp[col + 2]] ^ GMUL[3][temp[col + 3]]
      state[col + 3] = GMUL[3][temp[col]] ^ temp[col + 1] ^ temp[col + 2] ^ GMUL[2][temp[col + 3]]
    }
  }

  private addRoundKey(state: Uint8Array, roundKey: Uint8Array): void {
    for (let i = 0; i < 16; i++) {
      state[i] ^= roundKey[i]
    }
  }

  encryptBlock(block: Uint8Array): Uint8Array {
    const state = new Uint8Array(block)

    // Initial round
    this.addRoundKey(state, this.roundKeys[0])

    // Main rounds
    for (let round = 1; round < this.rounds; round++) {
      this.subBytes(state)
      this.shiftRows(state)
      this.mixColumns(state)
      this.addRoundKey(state, this.roundKeys[round])
    }

    // Final round
    this.subBytes(state)
    this.shiftRows(state)
    this.addRoundKey(state, this.roundKeys[this.rounds])

    return state
  }
}

export function encryptAES(plaintext: string, keyHex: string): string {
  try {
    const key = hexToBytes(keyHex.padEnd(32, '0').substring(0, 32)) // Ensure 128-bit key
    const data = new TextEncoder().encode(plaintext)
    const paddedData = padPKCS7(data, 16)

    const aes = new AES(key)
    const iv = randomBytes(16) // Generate random IV
    const encrypted = new Uint8Array(paddedData.length)

    // CBC mode encryption
    let previousBlock = iv
    for (let i = 0; i < paddedData.length; i += 16) {
      const block = paddedData.slice(i, i + 16)

      // XOR with previous ciphertext block (CBC)
      for (let j = 0; j < 16; j++) {
        block[j] ^= previousBlock[j]
      }

      const encryptedBlock = aes.encryptBlock(block)
      encrypted.set(encryptedBlock, i)
      previousBlock = encryptedBlock
    }

    // Return IV + encrypted data as hex
    const result = new Uint8Array(iv.length + encrypted.length)
    result.set(iv)
    result.set(encrypted, iv.length)

    return bytesToHex(result)
  } catch (error) {
    return "Error: Invalid AES input"
  }
}