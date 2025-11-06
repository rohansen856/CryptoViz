// Encryption implementations for algorithm visualization
// Note: These are simplified implementations for educational purposes

// Utility functions
function stringToBytes(str: string): number[] {
  return Array.from(new TextEncoder().encode(str))
}

function bytesToHex(bytes: number[]): string {
  return bytes.map(b => b.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex: string): number[] {
  const result = []
  for (let i = 0; i < hex.length; i += 2) {
    result.push(parseInt(hex.substr(i, 2), 16))
  }
  return result
}

function xorBytes(a: number[], b: number[]): number[] {
  const result = []
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    result.push((a[i] || 0) ^ (b[i % b.length] || 0))
  }
  return result
}

// Simple Caesar cipher for demonstration
function caesarCipher(text: string, shift: number): string {
  return text.split('').map(char => {
    if (char.match(/[a-z]/i)) {
      const isUpperCase = char === char.toUpperCase()
      const charCode = char.toLowerCase().charCodeAt(0)
      const shifted = ((charCode - 97 + shift) % 26 + 26) % 26
      const newChar = String.fromCharCode(shifted + 97)
      return isUpperCase ? newChar.toUpperCase() : newChar
    }
    return char
  }).join('')
}

// Simplified AES (using a simple substitution for demo)
export function encryptAES(plaintext: string, key: string): string {
  try {
    const textBytes = stringToBytes(plaintext)
    const keyBytes = stringToBytes(key.substring(0, 16)) // Use first 16 chars as key

    // Simple XOR with key (not real AES, but demonstrates the concept)
    const encrypted = xorBytes(textBytes, keyBytes)

    // Apply a simple substitution box for obfuscation
    const substituted = encrypted.map(byte => {
      return ((byte * 7 + 13) % 256)
    })

    return bytesToHex(substituted)
  } catch (error) {
    return "Error: Invalid input"
  }
}

// Simplified ChaCha20 (using a simple stream cipher approach)
export function encryptChaCha20(plaintext: string, key: string): string {
  try {
    const textBytes = stringToBytes(plaintext)
    const keyBytes = stringToBytes(key.substring(0, 32)) // Use first 32 chars

    // Generate keystream (simplified)
    const keystream = []
    for (let i = 0; i < textBytes.length; i++) {
      const keystreamByte = ((keyBytes[i % keyBytes.length] + i) * 17 + 42) % 256
      keystream.push(keystreamByte)
    }

    const encrypted = xorBytes(textBytes, keystream)
    return bytesToHex(encrypted)
  } catch (error) {
    return "Error: Invalid input"
  }
}

// Simplified RSA (using modular arithmetic with small numbers for demo)
export function encryptRSA(plaintext: string, publicKey: string): string {
  try {
    // For demo purposes, use a simple character shifting based on key
    const keyHash = publicKey.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    const shift = keyHash % 26

    let result = ""
    for (let char of plaintext) {
      if (char.match(/[a-zA-Z]/)) {
        const isUpper = char === char.toUpperCase()
        const shifted = ((char.toLowerCase().charCodeAt(0) - 97 + shift) % 26 + 26) % 26
        const newChar = String.fromCharCode(shifted + 97)
        result += isUpper ? newChar.toUpperCase() : newChar
      } else {
        result += char
      }
    }

    // Convert to hex representation
    return bytesToHex(stringToBytes(result))
  } catch (error) {
    return "Error: Invalid input"
  }
}

// Simplified ECC (using a character mapping for demo)
export function encryptECC(plaintext: string, privateKey: string): string {
  try {
    const keyBytes = stringToBytes(privateKey)
    const keySum = keyBytes.reduce((sum, byte) => sum + byte, 0)

    let result = ""
    for (let i = 0; i < plaintext.length; i++) {
      const char = plaintext[i]
      if (char.match(/[a-zA-Z]/)) {
        const isUpper = char === char.toUpperCase()
        const shift = (keySum + i) % 26
        const shifted = ((char.toLowerCase().charCodeAt(0) - 97 + shift) % 26 + 26) % 26
        const newChar = String.fromCharCode(shifted + 97)
        result += isUpper ? newChar.toUpperCase() : newChar
      } else {
        result += char
      }
    }

    return bytesToHex(stringToBytes(result))
  } catch (error) {
    return "Error: Invalid input"
  }
}

// SHA-3 (simplified hash function)
export function hashSHA3(input: string): string {
  try {
    const bytes = stringToBytes(input)
    let hash = 0x9b8c7d6e // Initial hash value

    for (let i = 0; i < bytes.length; i++) {
      hash ^= bytes[i]
      hash = (hash << 13) | (hash >>> 19) // Rotate left by 13
      hash = (hash * 0x5bd1e995) ^ (hash >>> 15) // Mix
      hash = hash >>> 0 // Ensure unsigned 32-bit
    }

    // Generate 64 character hex string (SHA-3-256 simulation)
    let result = ""
    for (let i = 0; i < 8; i++) {
      hash = (hash * 0x85ebca6b + 0xc2b2ae35) >>> 0
      result += hash.toString(16).padStart(8, '0')
    }

    return result.substring(0, 64)
  } catch (error) {
    return "Error: Invalid input"
  }
}

// Blowfish (simplified using Feistel network concept)
export function encryptBlowfish(plaintext: string, key: string): string {
  try {
    const textBytes = stringToBytes(plaintext)
    const keyBytes = stringToBytes(key.substring(0, 32))

    // Pad to 8-byte blocks
    while (textBytes.length % 8 !== 0) {
      textBytes.push(0)
    }

    const encrypted = []
    for (let i = 0; i < textBytes.length; i += 8) {
      const block = textBytes.slice(i, i + 8)

      // Simple Feistel-like rounds (simplified)
      for (let round = 0; round < 4; round++) {
        const left = block.slice(0, 4)
        const right = block.slice(4, 8)

        // F function (simplified)
        const f = right.map((byte, idx) =>
          ((byte + keyBytes[idx % keyBytes.length] + round) * 31) % 256
        )

        // XOR and swap
        const newLeft = xorBytes(left, f)
        block.splice(0, 4, ...right)
        block.splice(4, 4, ...newLeft)
      }

      encrypted.push(...block)
    }

    return bytesToHex(encrypted)
  } catch (error) {
    return "Error: Invalid input"
  }
}

// 3DES (simplified triple encryption)
export function encrypt3DES(plaintext: string, key: string): string {
  try {
    const textBytes = stringToBytes(plaintext)
    const keyBytes = stringToBytes(key.substring(0, 24))

    // Three rounds of simple encryption (representing 3DES concept)
    let encrypted = textBytes

    for (let round = 0; round < 3; round++) {
      const roundKey = keyBytes.slice(round * 8, (round + 1) * 8)
      encrypted = xorBytes(encrypted, roundKey)

      // Simple substitution
      encrypted = encrypted.map(byte =>
        ((byte * (round * 2 + 7) + 23) % 256)
      )
    }

    return bytesToHex(encrypted)
  } catch (error) {
    return "Error: Invalid input"
  }
}

// Main encryption function
export function encrypt(plaintext: string, algorithm: string, key: string): string {
  if (!plaintext.trim()) return ""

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
    default:
      return "Algorithm not implemented"
  }
}