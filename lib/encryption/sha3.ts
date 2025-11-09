// SHA-3 (Keccak) Hash Function Implementation
// Based on FIPS 202 standard

import { bytesToHex } from './utils'

// Keccak round constants
const KECCAK_RC = new BigUint64Array([
  0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an, 0x0000000080008000n,
  0x000000000000808bn, 0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n,
  0x000000000000008an, 0x0000000000000088n, 0x0000000080008009n, 0x8000000000008003n,
  0x8000000000008002n, 0x8000000000000080n, 0x000000000000800an, 0x800000008000000an,
  0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n,
  0x0000000000008082n, 0x0000000000000001n, 0x8000000080008080n, 0x8000000000008003n
])

// Keccak rotation offsets
const KECCAK_OFFSETS = new Uint8Array([
  0, 1, 62, 28, 27,
  36, 44, 6, 55, 20,
  3, 10, 43, 25, 39,
  41, 45, 15, 21, 8,
  18, 2, 61, 56, 14
])

class Keccak {
  private state: BigUint64Array
  private rate: number
  private capacity: number
  private outputLength: number

  constructor(outputBits: number = 256) {
    this.outputLength = outputBits / 8
    this.capacity = 2 * this.outputLength
    this.rate = 200 - this.capacity
    this.state = new BigUint64Array(25) // 5x5 matrix of 64-bit lanes
  }

  private rotateLeft64(value: bigint, amount: number): bigint {
    const mask = 0xFFFFFFFFFFFFFFFFn
    return ((value << BigInt(amount)) | (value >> BigInt(64 - amount))) & mask
  }

  private keccakF(): void {
    for (let round = 0; round < 24; round++) {
      // θ (Theta) step
      const C = new BigUint64Array(5)
      for (let x = 0; x < 5; x++) {
        C[x] = this.state[x] ^ this.state[x + 5] ^ this.state[x + 10] ^ this.state[x + 15] ^ this.state[x + 20]
      }

      const D = new BigUint64Array(5)
      for (let x = 0; x < 5; x++) {
        D[x] = C[(x + 4) % 5] ^ this.rotateLeft64(C[(x + 1) % 5], 1)
      }

      for (let x = 0; x < 5; x++) {
        for (let y = 0; y < 5; y++) {
          this.state[5 * y + x] ^= D[x]
        }
      }

      // ρ (Rho) and π (Pi) steps
      let current = this.state[1]
      for (let t = 0; t < 24; t++) {
        const Y = (2 * t + 3 * t * t) % 5
        const X = t % 5
        const temp = this.state[5 * Y + X]
        this.state[5 * Y + X] = this.rotateLeft64(current, KECCAK_OFFSETS[t])
        current = temp
      }

      // χ (Chi) step
      const temp = new BigUint64Array(25)
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
          temp[5 * y + x] = this.state[5 * y + x] ^
            ((~this.state[5 * y + ((x + 1) % 5)]) & this.state[5 * y + ((x + 2) % 5)])
        }
      }
      this.state.set(temp)

      // ι (Iota) step
      this.state[0] ^= KECCAK_RC[round]
    }
  }

  private absorb(data: Uint8Array): void {
    let offset = 0

    while (offset < data.length) {
      const blockSize = Math.min(this.rate, data.length - offset)

      // XOR input into state
      for (let i = 0; i < blockSize; i++) {
        const laneIndex = Math.floor(i / 8)
        const byteIndex = i % 8
        const byte = BigInt(data[offset + i])
        this.state[laneIndex] ^= byte << BigInt(8 * byteIndex)
      }

      offset += blockSize

      if (blockSize === this.rate) {
        this.keccakF()
      }
    }
  }

  private squeeze(outputLength: number): Uint8Array {
    const output = new Uint8Array(outputLength)
    let outputOffset = 0

    while (outputOffset < outputLength) {
      const blockSize = Math.min(this.rate, outputLength - outputOffset)

      // Extract bytes from state
      for (let i = 0; i < blockSize && outputOffset < outputLength; i++) {
        const laneIndex = Math.floor(i / 8)
        const byteIndex = i % 8
        output[outputOffset++] = Number((this.state[laneIndex] >> BigInt(8 * byteIndex)) & 0xFFn)
      }

      if (outputOffset < outputLength) {
        this.keccakF()
      }
    }

    return output
  }

  hash(input: Uint8Array): Uint8Array {
    // Reset state
    this.state.fill(0n)

    // Pad input for SHA-3 (10*1 padding)
    const paddedInput = new Uint8Array(input.length + 1 + Math.ceil((this.rate - (input.length + 1) % this.rate) % this.rate))
    paddedInput.set(input)
    paddedInput[input.length] = 0x06 // SHA-3 domain separator
    paddedInput[paddedInput.length - 1] |= 0x80 // Final padding bit

    // Absorb phase
    this.absorb(paddedInput)

    // Squeeze phase
    return this.squeeze(this.outputLength)
  }
}

export function hashSHA3(input: string, outputBits: number = 256): string {
  try {
    const data = new TextEncoder().encode(input)
    const keccak = new Keccak(outputBits)
    const hash = keccak.hash(data)
    return bytesToHex(hash)
  } catch (error) {
    return "Error: Invalid SHA-3 input"
  }
}