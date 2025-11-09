// Main encryption module - imports all algorithm implementations
// Each algorithm has its own dedicated, properly implemented file

import { encryptAES } from './encryption/aes'
import { encryptChaCha20 } from './encryption/chacha20'
import { hashSHA3 } from './encryption/sha3'
import { encryptBlowfish } from './encryption/blowfish'
import { encrypt3DES } from './encryption/des'
import { encryptRSA } from './encryption/rsa'
import { encryptECC } from './encryption/ecc'
import { encryptCaesar } from './encryption/caesar'

// Main encryption function that routes to appropriate algorithm
export function encrypt(plaintext: string, algorithm: string, key: string): string {
  if (!plaintext.trim()) return ""

  try {
    switch (algorithm) {
      case "aes":
        return encryptAES(plaintext, key)

      case "chacha20":
        return encryptChaCha20(plaintext, key)

      case "rsa":
        return encryptRSA(plaintext, key)

      case "ecc":
        return encryptECC(plaintext, key)

      case "sha3":
        return hashSHA3(plaintext)

      case "blowfish":
        return encryptBlowfish(plaintext, key)

      case "3des":
        return encrypt3DES(plaintext, key)

      case "caesar":
        const shift = parseInt(key) || 3
        return encryptCaesar(plaintext, shift)

      default:
        return "Algorithm not implemented"
    }
  } catch (error) {
    return `Error: ${error instanceof Error ? error.message : 'Encryption failed'}`
  }
}

// Export individual algorithm functions for direct use if needed
export {
  encryptAES,
  encryptChaCha20,
  hashSHA3,
  encryptBlowfish,
  encrypt3DES,
  encryptRSA,
  encryptECC,
  encryptCaesar
}

// Export utility functions from utils module
export { bytesToHex, hexToBytes, stringToBytes } from './encryption/utils'