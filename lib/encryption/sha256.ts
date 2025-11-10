// SHA-256 Implementation
// Used by Bitcoin for mining, block hashing, and address generation

import { bytesToHex } from './utils'

// SHA-256 constants
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
])

// Initial hash values (first 32 bits of the fractional parts of the square roots of the first 8 primes)
const H_INIT = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
])

class SHA256 {
  private h: Uint32Array

  constructor() {
    this.h = new Uint32Array(H_INIT)
  }

  // Right rotate function
  private rotr(n: number, x: number): number {
    return (x >>> n) | (x << (32 - n))
  }

  // SHA-256 functions
  private ch(x: number, y: number, z: number): number {
    return (x & y) ^ (~x & z)
  }

  private maj(x: number, y: number, z: number): number {
    return (x & y) ^ (x & z) ^ (y & z)
  }

  private sigma0(x: number): number {
    return this.rotr(2, x) ^ this.rotr(13, x) ^ this.rotr(22, x)
  }

  private sigma1(x: number): number {
    return this.rotr(6, x) ^ this.rotr(11, x) ^ this.rotr(25, x)
  }

  private gamma0(x: number): number {
    return this.rotr(7, x) ^ this.rotr(18, x) ^ (x >>> 3)
  }

  private gamma1(x: number): number {
    return this.rotr(17, x) ^ this.rotr(19, x) ^ (x >>> 10)
  }

  // Process a 512-bit block
  private processBlock(block: Uint8Array): void {
    const w = new Uint32Array(64)

    // Copy block to first 16 words
    for (let i = 0; i < 16; i++) {
      w[i] = (block[i * 4] << 24) |
             (block[i * 4 + 1] << 16) |
             (block[i * 4 + 2] << 8) |
             (block[i * 4 + 3])
    }

    // Extend first 16 words to 64 words
    for (let i = 16; i < 64; i++) {
      w[i] = (this.gamma1(w[i - 2]) + w[i - 7] + this.gamma0(w[i - 15]) + w[i - 16]) >>> 0
    }

    // Initialize working variables
    let [a, b, c, d, e, f, g, h] = this.h

    // Main loop
    for (let i = 0; i < 64; i++) {
      const t1 = (h + this.sigma1(e) + this.ch(e, f, g) + K[i] + w[i]) >>> 0
      const t2 = (this.sigma0(a) + this.maj(a, b, c)) >>> 0

      h = g
      g = f
      f = e
      e = (d + t1) >>> 0
      d = c
      c = b
      b = a
      a = (t1 + t2) >>> 0
    }

    // Add working variables to hash value
    this.h[0] = (this.h[0] + a) >>> 0
    this.h[1] = (this.h[1] + b) >>> 0
    this.h[2] = (this.h[2] + c) >>> 0
    this.h[3] = (this.h[3] + d) >>> 0
    this.h[4] = (this.h[4] + e) >>> 0
    this.h[5] = (this.h[5] + f) >>> 0
    this.h[6] = (this.h[6] + g) >>> 0
    this.h[7] = (this.h[7] + h) >>> 0
  }

  // Pad message according to SHA-256 specification
  private padMessage(message: Uint8Array): Uint8Array {
    const msgLength = message.length
    const bitLength = msgLength * 8

    // Calculate padding length
    const k = (448 - (bitLength + 1) % 512 + 512) % 512
    const paddingLength = (k + 1) / 8

    // Create padded message
    const padded = new Uint8Array(msgLength + paddingLength + 8)
    padded.set(message)
    padded[msgLength] = 0x80 // Append '1' bit followed by zeros

    // Append length as 64-bit big-endian
    for (let i = 0; i < 8; i++) {
      padded[padded.length - 1 - i] = (bitLength >>> (i * 8)) & 0xff
    }

    return padded
  }

  // Main hash function
  hash(input: Uint8Array): Uint8Array {
    // Reset hash values
    this.h.set(H_INIT)

    // Pad the message
    const paddedMessage = this.padMessage(input)

    // Process message in 512-bit blocks
    for (let i = 0; i < paddedMessage.length; i += 64) {
      const block = paddedMessage.slice(i, i + 64)
      this.processBlock(block)
    }

    // Convert hash to bytes
    const result = new Uint8Array(32)
    for (let i = 0; i < 8; i++) {
      result[i * 4] = (this.h[i] >>> 24) & 0xff
      result[i * 4 + 1] = (this.h[i] >>> 16) & 0xff
      result[i * 4 + 2] = (this.h[i] >>> 8) & 0xff
      result[i * 4 + 3] = this.h[i] & 0xff
    }

    return result
  }

  // Double SHA-256 (used in Bitcoin)
  doubleHash(input: Uint8Array): Uint8Array {
    const firstHash = this.hash(input)
    // Reset for second hash
    this.h.set(H_INIT)
    return this.hash(firstHash)
  }
}

export function hashSHA256(input: string): string {
  try {
    const data = new TextEncoder().encode(input)
    const sha256 = new SHA256()
    const hash = sha256.hash(data)
    return bytesToHex(hash)
  } catch (error) {
    return "Error: SHA-256 hashing failed"
  }
}

export function doubleSHA256(input: string): string {
  try {
    const data = new TextEncoder().encode(input)
    const sha256 = new SHA256()
    const hash = sha256.doubleHash(data)
    return bytesToHex(hash)
  } catch (error) {
    return "Error: Double SHA-256 hashing failed"
  }
}

// Bitcoin block hash example
export function bitcoinBlockHash(blockHeader: string): string {
  try {
    // In Bitcoin, block hash is double SHA-256 of the block header
    return doubleSHA256(blockHeader)
  } catch (error) {
    return "Error: Bitcoin block hash failed"
  }
}

// Merkle root calculation (simplified)
export function calculateMerkleRoot(transactions: string[]): string {
  try {
    if (transactions.length === 0) return "0".repeat(64)

    let hashes = transactions.map(tx => hashSHA256(tx))

    while (hashes.length > 1) {
      const nextLevel: string[] = []

      for (let i = 0; i < hashes.length; i += 2) {
        const left = hashes[i]
        const right = i + 1 < hashes.length ? hashes[i + 1] : hashes[i]

        // Hash concatenated pair
        nextLevel.push(doubleSHA256(left + right))
      }

      hashes = nextLevel
    }

    return hashes[0]
  } catch (error) {
    return "Error: Merkle root calculation failed"
  }
}

export { SHA256 }