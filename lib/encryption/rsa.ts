// RSA Implementation (Educational/Simplified)
// For demonstration purposes - uses smaller numbers than production RSA

import { bytesToHex } from './utils'

// Simple prime number generator for demo purposes
function isPrime(n: number): boolean {
  if (n < 2) return false
  if (n === 2) return true
  if (n % 2 === 0) return false

  for (let i = 3; i <= Math.sqrt(n); i += 2) {
    if (n % i === 0) return false
  }
  return true
}

function generatePrime(min: number, max: number): number {
  let num = Math.floor(Math.random() * (max - min + 1)) + min
  if (num % 2 === 0) num++

  while (!isPrime(num)) {
    num += 2
    if (num > max) num = min + 1
  }
  return num
}

// Extended Euclidean algorithm
function extendedGCD(a: number, b: number): [number, number, number] {
  if (b === 0) return [a, 1, 0]

  const [gcd, x1, y1] = extendedGCD(b, a % b)
  const x = y1
  const y = x1 - Math.floor(a / b) * y1

  return [gcd, x, y]
}

// Modular inverse
function modInverse(a: number, m: number): number {
  const [gcd, x] = extendedGCD(a, m)
  if (gcd !== 1) throw new Error('Modular inverse does not exist')
  return ((x % m) + m) % m
}

// Modular exponentiation
function modPow(base: number, exponent: number, modulus: number): number {
  let result = 1
  base = base % modulus

  while (exponent > 0) {
    if (exponent % 2 === 1) {
      result = (result * base) % modulus
    }
    exponent = Math.floor(exponent / 2)
    base = (base * base) % modulus
  }

  return result
}

interface RSAKeyPair {
  publicKey: { n: number; e: number }
  privateKey: { n: number; d: number }
}

class RSA {
  static generateKeyPair(): RSAKeyPair {
    // Generate two distinct primes (small ones for demo)
    const p = generatePrime(100, 500)
    let q = generatePrime(100, 500)
    while (q === p) {
      q = generatePrime(100, 500)
    }

    const n = p * q
    const phi = (p - 1) * (q - 1)

    // Choose e (commonly 65537, but use smaller for demo)
    let e = 65537
    if (e >= phi) e = 3 // Fallback for small keys

    // Ensure e is coprime with phi
    while (this.gcd(e, phi) !== 1) {
      e += 2
    }

    // Calculate d
    const d = modInverse(e, phi)

    return {
      publicKey: { n, e },
      privateKey: { n, d }
    }
  }

  private static gcd(a: number, b: number): number {
    while (b !== 0) {
      const temp = b
      b = a % b
      a = temp
    }
    return a
  }

  static encrypt(message: number, publicKey: { n: number; e: number }): number {
    return modPow(message, publicKey.e, publicKey.n)
  }

  static decrypt(ciphertext: number, privateKey: { n: number; d: number }): number {
    return modPow(ciphertext, privateKey.d, privateKey.n)
  }
}

export function encryptRSA(plaintext: string, keyString: string): string {
  try {
    // For demo purposes, generate a new key pair each time
    // In practice, you would use provided public key
    const keyPair = RSA.generateKeyPair()

    // Convert string to numbers and encrypt each character
    const encrypted: number[] = []
    for (let i = 0; i < plaintext.length; i++) {
      const charCode = plaintext.charCodeAt(i)
      if (charCode >= keyPair.publicKey.n) {
        // Character code too large for key size
        encrypted.push(charCode) // Just pass through
      } else {
        const encryptedChar = RSA.encrypt(charCode, keyPair.publicKey)
        encrypted.push(encryptedChar)
      }
    }

    // Convert to hex representation
    let hexResult = ''
    for (const num of encrypted) {
      hexResult += num.toString(16).padStart(4, '0')
    }

    // Include key info in result for demonstration
    const keyInfo = `n:${keyPair.publicKey.n},e:${keyPair.publicKey.e}`
    const keyInfoHex = bytesToHex(new TextEncoder().encode(keyInfo))

    return `${keyInfoHex}|${hexResult}`
  } catch (error) {
    return "Error: RSA encryption failed"
  }
}