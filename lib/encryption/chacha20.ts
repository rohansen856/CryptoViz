// ChaCha20 Stream Cipher Implementation
// Based on RFC 7539

import { bytesToHex, randomBytes, rotateLeft } from './utils'

class ChaCha20 {
  private state: Uint32Array

  constructor(key: Uint8Array, nonce: Uint8Array, counter: number = 0) {
    if (key.length !== 32) throw new Error('ChaCha20 key must be 32 bytes')
    if (nonce.length !== 12) throw new Error('ChaCha20 nonce must be 12 bytes')

    this.state = new Uint32Array(16)
    this.initializeState(key, nonce, counter)
  }

  private initializeState(key: Uint8Array, nonce: Uint8Array, counter: number): void {
    // Constants "expand 32-byte k"
    this.state[0] = 0x61707865
    this.state[1] = 0x3320646e
    this.state[2] = 0x79622d32
    this.state[3] = 0x6b206574

    // Key (8 words)
    for (let i = 0; i < 8; i++) {
      this.state[4 + i] = this.bytesToWord(key, i * 4)
    }

    // Counter (1 word)
    this.state[12] = counter

    // Nonce (3 words)
    for (let i = 0; i < 3; i++) {
      this.state[13 + i] = this.bytesToWord(nonce, i * 4)
    }
  }

  private bytesToWord(bytes: Uint8Array, offset: number): number {
    return bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)
  }

  private wordToBytes(word: number): Uint8Array {
    return new Uint8Array([
      word & 0xff,
      (word >>> 8) & 0xff,
      (word >>> 16) & 0xff,
      (word >>> 24) & 0xff
    ])
  }

  private quarterRound(a: number, b: number, c: number, d: number): [number, number, number, number] {
    a = (a + b) >>> 0
    d ^= a
    d = rotateLeft(d, 16)

    c = (c + d) >>> 0
    b ^= c
    b = rotateLeft(b, 12)

    a = (a + b) >>> 0
    d ^= a
    d = rotateLeft(d, 8)

    c = (c + d) >>> 0
    b ^= c
    b = rotateLeft(b, 7)

    return [a, b, c, d]
  }

  private chachaBlock(): Uint8Array {
    const workingState = new Uint32Array(this.state)

    // 20 rounds (10 iterations of 2 rounds each)
    for (let i = 0; i < 10; i++) {
      // Column rounds
      let result = this.quarterRound(workingState[0], workingState[4], workingState[8], workingState[12])
      workingState[0] = result[0]; workingState[4] = result[1]; workingState[8] = result[2]; workingState[12] = result[3]

      result = this.quarterRound(workingState[1], workingState[5], workingState[9], workingState[13])
      workingState[1] = result[0]; workingState[5] = result[1]; workingState[9] = result[2]; workingState[13] = result[3]

      result = this.quarterRound(workingState[2], workingState[6], workingState[10], workingState[14])
      workingState[2] = result[0]; workingState[6] = result[1]; workingState[10] = result[2]; workingState[14] = result[3]

      result = this.quarterRound(workingState[3], workingState[7], workingState[11], workingState[15])
      workingState[3] = result[0]; workingState[7] = result[1]; workingState[11] = result[2]; workingState[15] = result[3]

      // Diagonal rounds
      result = this.quarterRound(workingState[0], workingState[5], workingState[10], workingState[15])
      workingState[0] = result[0]; workingState[5] = result[1]; workingState[10] = result[2]; workingState[15] = result[3]

      result = this.quarterRound(workingState[1], workingState[6], workingState[11], workingState[12])
      workingState[1] = result[0]; workingState[6] = result[1]; workingState[11] = result[2]; workingState[12] = result[3]

      result = this.quarterRound(workingState[2], workingState[7], workingState[8], workingState[13])
      workingState[2] = result[0]; workingState[7] = result[1]; workingState[8] = result[2]; workingState[13] = result[3]

      result = this.quarterRound(workingState[3], workingState[4], workingState[9], workingState[14])
      workingState[3] = result[0]; workingState[4] = result[1]; workingState[9] = result[2]; workingState[14] = result[3]
    }

    // Add original state
    for (let i = 0; i < 16; i++) {
      workingState[i] = (workingState[i] + this.state[i]) >>> 0
    }

    // Convert to bytes
    const block = new Uint8Array(64)
    for (let i = 0; i < 16; i++) {
      const wordBytes = this.wordToBytes(workingState[i])
      block.set(wordBytes, i * 4)
    }

    // Increment counter
    this.state[12] = (this.state[12] + 1) >>> 0

    return block
  }

  encrypt(data: Uint8Array): Uint8Array {
    const result = new Uint8Array(data.length)
    let offset = 0

    while (offset < data.length) {
      const keystream = this.chachaBlock()
      const blockSize = Math.min(64, data.length - offset)

      for (let i = 0; i < blockSize; i++) {
        result[offset + i] = data[offset + i] ^ keystream[i]
      }

      offset += blockSize
    }

    return result
  }
}

export function encryptChaCha20(plaintext: string, keyHex: string): string {
  try {
    // Prepare key (32 bytes)
    let keyBytes: Uint8Array
    if (keyHex.length >= 64) {
      keyBytes = new Uint8Array(32)
      for (let i = 0; i < 32; i++) {
        const hex = keyHex.substring(i * 2, i * 2 + 2)
        keyBytes[i] = parseInt(hex, 16) || 0
      }
    } else {
      // Pad key if too short
      const keyString = keyHex.padEnd(32, '0')
      keyBytes = new TextEncoder().encode(keyString.substring(0, 32))
    }

    // Generate random nonce (12 bytes)
    const nonce = randomBytes(12)

    // Encrypt data
    const data = new TextEncoder().encode(plaintext)
    const chacha = new ChaCha20(keyBytes, nonce)
    const encrypted = chacha.encrypt(data)

    // Return nonce + encrypted data as hex
    const result = new Uint8Array(nonce.length + encrypted.length)
    result.set(nonce)
    result.set(encrypted, nonce.length)

    return bytesToHex(result)
  } catch (error) {
    return "Error: Invalid ChaCha20 input"
  }
}