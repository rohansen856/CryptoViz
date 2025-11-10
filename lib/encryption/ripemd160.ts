// RIPEMD-160 Implementation
// Used by Bitcoin for address generation (SHA-256 → RIPEMD-160 → Base58Check)

import { bytesToHex } from './utils'

// RIPEMD-160 constants
const H_INIT = new Uint32Array([
  0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0
])

const K_LEFT = new Uint32Array([
  0x00000000, 0x5A827999, 0x6ED9EBA1, 0x8F1BBCDC, 0xA953FD4E
])

const K_RIGHT = new Uint32Array([
  0x50A28BE6, 0x5C4DD124, 0x6D703EF3, 0x7A6D76E9, 0x00000000
])

// Selection of message word for left line
const R_LEFT = new Uint8Array([
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
  7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8,
  3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12,
  1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2,
  4, 0, 5, 9, 7, 12, 2, 10, 14, 1, 3, 8, 11, 6, 15, 13
])

// Selection of message word for right line
const R_RIGHT = new Uint8Array([
  5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12,
  6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2,
  15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13,
  8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14,
  12, 15, 10, 4, 1, 5, 8, 7, 6, 2, 13, 14, 0, 3, 9, 11
])

// Amount for left rotate for left line
const S_LEFT = new Uint8Array([
  11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8,
  7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12,
  11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5,
  11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12,
  9, 15, 5, 11, 6, 8, 13, 12, 5, 12, 13, 14, 11, 8, 5, 6
])

// Amount for left rotate for right line
const S_RIGHT = new Uint8Array([
  8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6,
  9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11,
  9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5,
  15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8,
  8, 5, 12, 9, 12, 5, 14, 6, 8, 13, 6, 5, 15, 13, 11, 11
])

class RIPEMD160 {
  private h: Uint32Array

  constructor() {
    this.h = new Uint32Array(H_INIT)
  }

  // Left rotate function
  private rotl(n: number, x: number): number {
    return ((x << n) | (x >>> (32 - n))) >>> 0
  }

  // RIPEMD-160 functions
  private f(j: number, x: number, y: number, z: number): number {
    if (j < 16) return x ^ y ^ z
    if (j < 32) return (x & y) | (~x & z)
    if (j < 48) return (x | ~y) ^ z
    if (j < 64) return (x & z) | (y & ~z)
    return x ^ (y | ~z)
  }

  // Process a 512-bit block
  private processBlock(block: Uint8Array): void {
    const X = new Uint32Array(16)

    // Convert bytes to 32-bit words (little-endian)
    for (let i = 0; i < 16; i++) {
      X[i] = block[i * 4] |
             (block[i * 4 + 1] << 8) |
             (block[i * 4 + 2] << 16) |
             (block[i * 4 + 3] << 24)
    }

    // Initialize working variables
    let [al, bl, cl, dl, el] = this.h // Left line
    let [ar, br, cr, dr, er] = this.h // Right line

    // Main loop - 80 rounds
    for (let j = 0; j < 80; j++) {
      // Left line
      const tl = (al + this.f(j, bl, cl, dl) + X[R_LEFT[j]] + K_LEFT[Math.floor(j / 16)]) >>> 0
      const temp_al = (this.rotl(S_LEFT[j], tl) + el) >>> 0
      al = el
      el = dl
      dl = this.rotl(10, cl)
      cl = bl
      bl = temp_al

      // Right line
      const tr = (ar + this.f(79 - j, br, cr, dr) + X[R_RIGHT[j]] + K_RIGHT[Math.floor(j / 16)]) >>> 0
      const temp_ar = (this.rotl(S_RIGHT[j], tr) + er) >>> 0
      ar = er
      er = dr
      dr = this.rotl(10, cr)
      cr = br
      br = temp_ar
    }

    // Combine results
    const t = (this.h[1] + cl + dr) >>> 0
    this.h[1] = (this.h[2] + dl + er) >>> 0
    this.h[2] = (this.h[3] + el + ar) >>> 0
    this.h[3] = (this.h[4] + al + br) >>> 0
    this.h[4] = (this.h[0] + bl + cr) >>> 0
    this.h[0] = t
  }

  // Pad message according to RIPEMD-160 specification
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

    // Append length as 64-bit little-endian
    for (let i = 0; i < 8; i++) {
      padded[padded.length - 8 + i] = (bitLength >>> (i * 8)) & 0xff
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

    // Convert hash to bytes (little-endian)
    const result = new Uint8Array(20)
    for (let i = 0; i < 5; i++) {
      result[i * 4] = this.h[i] & 0xff
      result[i * 4 + 1] = (this.h[i] >>> 8) & 0xff
      result[i * 4 + 2] = (this.h[i] >>> 16) & 0xff
      result[i * 4 + 3] = (this.h[i] >>> 24) & 0xff
    }

    return result
  }
}

export function hashRIPEMD160(input: string): string {
  try {
    const data = new TextEncoder().encode(input)
    const ripemd = new RIPEMD160()
    const hash = ripemd.hash(data)
    return bytesToHex(hash)
  } catch (error) {
    return "Error: RIPEMD-160 hashing failed"
  }
}

// Bitcoin address generation (simplified)
export function generateBitcoinAddressHash(publicKeyHash: string): string {
  try {
    // Bitcoin address = Base58Check(version + RIPEMD-160(SHA-256(pubkey)))
    // This function only does the RIPEMD-160 part
    const publicKeyBytes = new Uint8Array(publicKeyHash.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || [])
    const ripemd = new RIPEMD160()
    const hash = ripemd.hash(publicKeyBytes)
    return bytesToHex(hash)
  } catch (error) {
    return "Error: Bitcoin address hash generation failed"
  }
}

// Demonstrate Bitcoin address generation process
export function demonstrateBitcoinAddress(publicKey: string): string {
  try {
    // Step 1: Take public key (already provided)
    // Step 2: SHA-256 hash would be applied first (not shown here)
    // Step 3: Apply RIPEMD-160
    const addressHash = generateBitcoinAddressHash(publicKey)

    return JSON.stringify({
      publicKey: publicKey.slice(0, 32) + '...',
      ripemd160Hash: addressHash,
      note: "In Bitcoin: SHA-256(pubkey) → RIPEMD-160 → Base58Check",
      algorithm: "RIPEMD-160"
    }, null, 2)
  } catch (error) {
    return "Error: Bitcoin address demonstration failed"
  }
}

export { RIPEMD160 }