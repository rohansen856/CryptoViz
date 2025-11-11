// 3DES (Triple DES) Implementation - Production Grade
// Based on FIPS 46-3 specification

import { bytesToHex, hexToBytes, padPKCS7, unpadPKCS7, randomBytes } from './utils'

// DES S-boxes (all 8 S-boxes for complete implementation)
const SBOXES = [
  // S1
  [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
    [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
    [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
    [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13]
  ],
  // S2
  [
    [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10],
    [3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5],
    [0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15],
    [13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9]
  ],
  // S3
  [
    [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8],
    [13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1],
    [13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7],
    [1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12]
  ],
  // S4
  [
    [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15],
    [13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9],
    [10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4],
    [3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14]
  ],
  // S5
  [
    [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9],
    [14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6],
    [4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14],
    [11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3]
  ],
  // S6
  [
    [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11],
    [10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8],
    [9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6],
    [4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13]
  ],
  // S7
  [
    [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1],
    [13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6],
    [1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2],
    [6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12]
  ],
  // S8
  [
    [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7],
    [1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2],
    [7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8],
    [2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11]
  ]
]

// Initial permutation table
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

// Final permutation table (inverse of IP)
const FP = [
  40, 8, 48, 16, 56, 24, 64, 32,
  39, 7, 47, 15, 55, 23, 63, 31,
  38, 6, 46, 14, 54, 22, 62, 30,
  37, 5, 45, 13, 53, 21, 61, 29,
  36, 4, 44, 12, 52, 20, 60, 28,
  35, 3, 43, 11, 51, 19, 59, 27,
  34, 2, 42, 10, 50, 18, 58, 26,
  33, 1, 41, 9, 49, 17, 57, 25
]

// Expansion table
const E = [
  32, 1, 2, 3, 4, 5,
  4, 5, 6, 7, 8, 9,
  8, 9, 10, 11, 12, 13,
  12, 13, 14, 15, 16, 17,
  16, 17, 18, 19, 20, 21,
  20, 21, 22, 23, 24, 25,
  24, 25, 26, 27, 28, 29,
  28, 29, 30, 31, 32, 1
]

// P-box permutation
const P = [
  16, 7, 20, 21, 29, 12, 28, 17,
  1, 15, 23, 26, 5, 18, 31, 10,
  2, 8, 24, 14, 32, 27, 3, 9,
  19, 13, 30, 6, 22, 11, 4, 25
]

// Permuted choice 1
const PC1 = [
  57, 49, 41, 33, 25, 17, 9,
  1, 58, 50, 42, 34, 26, 18,
  10, 2, 59, 51, 43, 35, 27,
  19, 11, 3, 60, 52, 44, 36,
  63, 55, 47, 39, 31, 23, 15,
  7, 62, 54, 46, 38, 30, 22,
  14, 6, 61, 53, 45, 37, 29,
  21, 13, 5, 28, 20, 12, 4
]

// Permuted choice 2
const PC2 = [
  14, 17, 11, 24, 1, 5,
  3, 28, 15, 6, 21, 10,
  23, 19, 12, 4, 26, 8,
  16, 7, 27, 20, 13, 2,
  41, 52, 31, 37, 47, 55,
  30, 40, 51, 45, 33, 48,
  44, 49, 39, 56, 34, 53,
  46, 42, 50, 36, 29, 32
]

// Left shift schedule
const SHIFTS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1]

class DES {
  private subKeys: number[]

  constructor(key: Uint8Array) {
    if (key.length !== 8) {
      throw new Error('DES key must be 8 bytes')
    }
    this.subKeys = this.generateSubKeys(key)
  }

  private bytesToBits(bytes: Uint8Array): number[] {
    const bits: number[] = []
    for (let i = 0; i < bytes.length; i++) {
      for (let j = 7; j >= 0; j--) {
        bits.push((bytes[i] >> j) & 1)
      }
    }
    return bits
  }

  private bitsToBytes(bits: number[]): Uint8Array {
    const bytes = new Uint8Array(bits.length / 8)
    for (let i = 0; i < bytes.length; i++) {
      let byte = 0
      for (let j = 0; j < 8; j++) {
        byte = (byte << 1) | bits[i * 8 + j]
      }
      bytes[i] = byte
    }
    return bytes
  }

  private permute(input: number[], table: number[]): number[] {
    const output: number[] = []
    for (let i = 0; i < table.length; i++) {
      output[i] = input[table[i] - 1]
    }
    return output
  }

  private leftShift(bits: number[], shifts: number): number[] {
    const result = [...bits]
    for (let i = 0; i < shifts; i++) {
      const temp = result[0]
      for (let j = 0; j < result.length - 1; j++) {
        result[j] = result[j + 1]
      }
      result[result.length - 1] = temp
    }
    return result
  }

  private generateSubKeys(key: Uint8Array): number[] {
    const keyBits = this.bytesToBits(key)
    const permutedKey = this.permute(keyBits, PC1)

    let left = permutedKey.slice(0, 28)
    let right = permutedKey.slice(28, 56)

    const subKeys: number[] = []

    for (let round = 0; round < 16; round++) {
      left = this.leftShift(left, SHIFTS[round])
      right = this.leftShift(right, SHIFTS[round])

      const combined = left.concat(right)
      const subKey = this.permute(combined, PC2)

      // Convert to number for efficient storage
      let keyValue = 0
      for (let i = 0; i < 48; i++) {
        keyValue = keyValue * 2 + subKey[i]
      }
      subKeys.push(keyValue)
    }

    return subKeys
  }

  private feistelFunction(right: number[], subKey: number): number[] {
    // Convert subKey back to bits
    const keyBits: number[] = []
    let temp = subKey
    for (let i = 47; i >= 0; i--) {
      keyBits[i] = temp & 1
      temp = Math.floor(temp / 2)
    }

    // Expansion
    const expanded = this.permute(right, E)

    // XOR with subkey
    const xored: number[] = []
    for (let i = 0; i < 48; i++) {
      xored[i] = expanded[i] ^ keyBits[i]
    }

    // S-box substitution
    const sBoxOutput: number[] = []
    for (let i = 0; i < 8; i++) {
      const chunk = xored.slice(i * 6, (i + 1) * 6)
      const row = chunk[0] * 2 + chunk[5]
      const col = chunk[1] * 8 + chunk[2] * 4 + chunk[3] * 2 + chunk[4]
      const value = SBOXES[i][row][col]

      // Convert to 4 bits
      for (let j = 3; j >= 0; j--) {
        sBoxOutput.push((value >> j) & 1)
      }
    }

    // P-box permutation
    return this.permute(sBoxOutput, P)
  }

  encryptBlock(block: Uint8Array): Uint8Array {
    const bits = this.bytesToBits(block)
    const permuted = this.permute(bits, IP)

    let left = permuted.slice(0, 32)
    let right = permuted.slice(32, 64)

    // 16 rounds
    for (let round = 0; round < 16; round++) {
      const temp = [...right]
      const fResult = this.feistelFunction(right, this.subKeys[round])

      for (let i = 0; i < 32; i++) {
        right[i] = left[i] ^ fResult[i]
      }
      left = temp
    }

    // Final permutation
    const combined = right.concat(left) // Note: right and left swapped
    const finalPermuted = this.permute(combined, FP)

    return this.bitsToBytes(finalPermuted)
  }

  decryptBlock(block: Uint8Array): Uint8Array {
    const bits = this.bytesToBits(block)
    const permuted = this.permute(bits, IP)

    let left = permuted.slice(0, 32)
    let right = permuted.slice(32, 64)

    // 16 rounds (reverse key order for decryption)
    for (let round = 0; round < 16; round++) {
      const temp = [...right]
      const fResult = this.feistelFunction(right, this.subKeys[15 - round])

      for (let i = 0; i < 32; i++) {
        right[i] = left[i] ^ fResult[i]
      }
      left = temp
    }

    // Final permutation
    const combined = right.concat(left) // Note: right and left swapped
    const finalPermuted = this.permute(combined, FP)

    return this.bitsToBytes(finalPermuted)
  }
}

class TripleDES {
  private des1: DES
  private des2: DES
  private des3: DES

  constructor(key: Uint8Array) {
    if (key.length !== 24 && key.length !== 16) {
      throw new Error('3DES key must be 16 or 24 bytes')
    }

    if (key.length === 16) {
      // Two-key 3DES (key1, key2, key1)
      this.des1 = new DES(key.slice(0, 8))
      this.des2 = new DES(key.slice(8, 16))
      this.des3 = new DES(key.slice(0, 8))
    } else {
      // Three-key 3DES
      this.des1 = new DES(key.slice(0, 8))
      this.des2 = new DES(key.slice(8, 16))
      this.des3 = new DES(key.slice(16, 24))
    }
  }

  encrypt(data: Uint8Array): Uint8Array {
    const result = new Uint8Array(data.length)

    for (let i = 0; i < data.length; i += 8) {
      const block = data.slice(i, i + 8)
      let encrypted = this.des1.encryptBlock(block)
      encrypted = this.des2.decryptBlock(encrypted) // Note: decrypt in middle
      encrypted = this.des3.encryptBlock(encrypted)
      result.set(encrypted, i)
    }

    return result
  }

  decrypt(data: Uint8Array): Uint8Array {
    const result = new Uint8Array(data.length)

    for (let i = 0; i < data.length; i += 8) {
      const block = data.slice(i, i + 8)
      let decrypted = this.des3.decryptBlock(block)
      decrypted = this.des2.encryptBlock(decrypted) // Note: encrypt in middle
      decrypted = this.des1.decryptBlock(decrypted)
      result.set(decrypted, i)
    }

    return result
  }
}

export function encrypt3DES(plaintext: string, keyHex: string): string {
  try {
    // Prepare 24-byte key (or 16-byte for two-key mode)
    let keyBytes: Uint8Array
    if (keyHex.length >= 48) {
      // 24-byte key
      keyBytes = hexToBytes(keyHex.substring(0, 48))
    } else if (keyHex.length >= 32) {
      // 16-byte key (two-key mode)
      keyBytes = hexToBytes(keyHex.substring(0, 32))
    } else {
      // Pad key if too short
      const padded = keyHex.padEnd(48, '0')
      keyBytes = hexToBytes(padded.substring(0, 48))
    }

    const data = new TextEncoder().encode(plaintext)
    const paddedData = padPKCS7(data, 8) // DES uses 8-byte blocks

    const tripleDes = new TripleDES(keyBytes)
    const iv = randomBytes(8) // Generate random IV for CBC
    const encrypted = new Uint8Array(paddedData.length)

    // CBC mode encryption
    let previousBlock = iv
    for (let i = 0; i < paddedData.length; i += 8) {
      const block = paddedData.slice(i, i + 8)

      // XOR with previous ciphertext block
      for (let j = 0; j < 8; j++) {
        block[j] ^= previousBlock[j]
      }

      const encryptedBlock = tripleDes.encrypt(block)
      encrypted.set(encryptedBlock, i)
      previousBlock = encryptedBlock
    }

    // Return IV + encrypted data as hex
    const result = new Uint8Array(iv.length + encrypted.length)
    result.set(iv)
    result.set(encrypted, iv.length)

    return bytesToHex(result)
  } catch (error) {
    return `Error: ${error instanceof Error ? error.message : '3DES encryption failed'}`
  }
}

export function decrypt3DES(ciphertextHex: string, keyHex: string): string {
  try {
    let keyBytes: Uint8Array
    if (keyHex.length >= 48) {
      keyBytes = hexToBytes(keyHex.substring(0, 48))
    } else if (keyHex.length >= 32) {
      keyBytes = hexToBytes(keyHex.substring(0, 32))
    } else {
      const padded = keyHex.padEnd(48, '0')
      keyBytes = hexToBytes(padded.substring(0, 48))
    }

    const cipherData = hexToBytes(ciphertextHex)
    if (cipherData.length < 16) {
      return "Error: Invalid ciphertext length"
    }

    const tripleDes = new TripleDES(keyBytes)
    const iv = cipherData.slice(0, 8)
    const encrypted = cipherData.slice(8)
    const decrypted = new Uint8Array(encrypted.length)

    // CBC mode decryption
    let previousBlock = iv
    for (let i = 0; i < encrypted.length; i += 8) {
      const block = encrypted.slice(i, i + 8)
      const decryptedBlock = tripleDes.decrypt(block)

      // XOR with previous ciphertext block
      for (let j = 0; j < 8; j++) {
        decryptedBlock[j] ^= previousBlock[j]
      }

      decrypted.set(decryptedBlock, i)
      previousBlock = block
    }

    const unpadded = unpadPKCS7(decrypted)
    return new TextDecoder().decode(unpadded)
  } catch (error) {
    return `Error: ${error instanceof Error ? error.message : '3DES decryption failed'}`
  }
}

export { TripleDES, DES }