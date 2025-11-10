// Keccak-256 Implementation (Ethereum Variant)
// Used by Ethereum for hashing, address generation, and smart contracts
// Note: This is the pre-standardized version used by Ethereum, different from SHA-3

import { bytesToHex } from './utils'

// Keccak round constants (same as SHA-3)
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

class Keccak256 {
  private state: BigUint64Array
  private rate: number
  private capacity: number

  constructor() {
    this.rate = 136 // 1088 bits / 8 = 136 bytes (for Keccak-256)
    this.capacity = 64 // 512 bits / 8 = 64 bytes
    this.state = new BigUint64Array(25) // 5x5 matrix of 64-bit lanes
  }

  private rotateLeft64(value: bigint, amount: number): bigint {
    const mask = 0xFFFFFFFFFFFFFFFFn
    return ((value << BigInt(amount)) | (value >> BigInt(64 - amount))) & mask
  }

  // Keccak-f[1600] permutation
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
        const Y = Math.floor((2 * t + 3 * t * t) / 5) % 5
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

  // Keccak-256 hash (Ethereum version)
  hash(input: Uint8Array): Uint8Array {
    // Reset state
    this.state.fill(0n)

    // Pad input for Keccak (01 padding, different from SHA-3's 06 padding)
    const paddedInput = new Uint8Array(input.length + 1 + Math.ceil((this.rate - (input.length + 1) % this.rate) % this.rate))
    paddedInput.set(input)
    paddedInput[input.length] = 0x01 // Keccak domain separator (different from SHA-3)
    paddedInput[paddedInput.length - 1] |= 0x80 // Final padding bit

    // Absorb phase
    this.absorb(paddedInput)

    // Squeeze phase (32 bytes for Keccak-256)
    return this.squeeze(32)
  }
}

export function hashKeccak256(input: string): string {
  try {
    const data = new TextEncoder().encode(input)
    const keccak = new Keccak256()
    const hash = keccak.hash(data)
    return bytesToHex(hash)
  } catch (error) {
    return "Error: Keccak-256 hashing failed"
  }
}

// Ethereum address generation from public key
export function generateEthereumAddress(publicKey: string): string {
  try {
    // Remove '04' prefix if present (uncompressed public key format)
    const cleanKey = publicKey.startsWith('04') ? publicKey.slice(2) : publicKey

    // Ethereum addresses are last 20 bytes of Keccak-256 hash of public key
    const hash = hashKeccak256(cleanKey)
    const address = '0x' + hash.slice(-40) // Last 40 hex chars = 20 bytes

    return address.toLowerCase()
  } catch (error) {
    return "Error: Ethereum address generation failed"
  }
}

// Smart contract address generation (CREATE opcode)
export function generateContractAddress(deployerAddress: string, nonce: number): string {
  try {
    // Contract address = Keccak-256(RLP(deployer_address, nonce))[-20:]
    // Simplified RLP encoding for demo
    const rlpEncoded = deployerAddress + nonce.toString(16).padStart(2, '0')
    const hash = hashKeccak256(rlpEncoded)
    return '0x' + hash.slice(-40)
  } catch (error) {
    return "Error: Contract address generation failed"
  }
}

// Ethereum function selector (first 4 bytes of Keccak-256 of function signature)
export function getFunctionSelector(signature: string): string {
  try {
    const hash = hashKeccak256(signature)
    return '0x' + hash.slice(0, 8) // First 8 hex chars = 4 bytes
  } catch (error) {
    return "Error: Function selector generation failed"
  }
}

// Ethereum event topic (Keccak-256 of event signature)
export function getEventTopic(signature: string): string {
  try {
    const hash = hashKeccak256(signature)
    return '0x' + hash
  } catch (error) {
    return "Error: Event topic generation failed"
  }
}

// Storage slot calculation for mappings
export function calculateStorageSlot(mappingSlot: number, key: string): string {
  try {
    const slotHex = mappingSlot.toString(16).padStart(64, '0')
    const keyHex = key.padStart(64, '0')
    const combined = keyHex + slotHex

    return hashKeccak256(combined)
  } catch (error) {
    return "Error: Storage slot calculation failed"
  }
}

export { Keccak256 }