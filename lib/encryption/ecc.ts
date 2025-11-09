// ECC (Elliptic Curve Cryptography) Implementation (Educational/Simplified)
// Demonstrates ECDH key exchange and basic ECC concepts

import { bytesToHex, randomBytes } from './utils'

// Simple elliptic curve: y² = x³ + ax + b (mod p)
// Using a small curve for educational purposes
const CURVE = {
  p: 23, // Prime modulus (very small for demo)
  a: 1,  // Curve parameter a
  b: 1,  // Curve parameter b
  g: { x: 3, y: 10 }, // Generator point
  n: 29 // Order of the generator point
}

interface Point {
  x: number
  y: number
}

class EllipticCurve {
  private p: number
  private a: number
  private b: number

  constructor(p: number, a: number, b: number) {
    this.p = p
    this.a = a
    this.b = b
  }

  // Modular arithmetic helpers
  private mod(n: number): number {
    return ((n % this.p) + this.p) % this.p
  }

  private modInverse(a: number): number {
    // Extended Euclidean algorithm for modular inverse
    let [old_r, r] = [a, this.p]
    let [old_s, s] = [1, 0]

    while (r !== 0) {
      const quotient = Math.floor(old_r / r);
      [old_r, r] = [r, old_r - quotient * r];
      [old_s, s] = [s, old_s - quotient * s]
    }

    return this.mod(old_s)
  }

  // Point addition on elliptic curve
  pointAdd(p1: Point | null, p2: Point | null): Point | null {
    if (!p1) return p2
    if (!p2) return p1

    if (p1.x === p2.x) {
      if (p1.y === p2.y) {
        return this.pointDouble(p1)
      } else {
        return null // Point at infinity
      }
    }

    const dx = this.mod(p2.x - p1.x)
    const dy = this.mod(p2.y - p1.y)
    const slope = this.mod(dy * this.modInverse(dx))

    const x3 = this.mod(slope * slope - p1.x - p2.x)
    const y3 = this.mod(slope * (p1.x - x3) - p1.y)

    return { x: x3, y: y3 }
  }

  // Point doubling
  private pointDouble(point: Point): Point | null {
    const numerator = this.mod(3 * point.x * point.x + this.a)
    const denominator = this.mod(2 * point.y)

    if (denominator === 0) return null // Point at infinity

    const slope = this.mod(numerator * this.modInverse(denominator))
    const x3 = this.mod(slope * slope - 2 * point.x)
    const y3 = this.mod(slope * (point.x - x3) - point.y)

    return { x: x3, y: y3 }
  }

  // Scalar multiplication (k * point)
  scalarMultiply(k: number, point: Point): Point | null {
    if (k === 0) return null
    if (k === 1) return point

    let result: Point | null = null
    let addend: Point | null = point

    while (k > 0) {
      if (k & 1) {
        result = this.pointAdd(result, addend)
      }
      addend = this.pointDouble(addend!)
      k >>= 1
    }

    return result
  }

  // Check if point is on curve
  isOnCurve(point: Point): boolean {
    const left = this.mod(point.y * point.y)
    const right = this.mod(point.x * point.x * point.x + this.a * point.x + this.b)
    return left === right
  }
}

class ECDH {
  private curve: EllipticCurve
  private generator: Point
  private order: number

  constructor() {
    this.curve = new EllipticCurve(CURVE.p, CURVE.a, CURVE.b)
    this.generator = CURVE.g
    this.order = CURVE.n
  }

  generateKeyPair(): { privateKey: number; publicKey: Point | null } {
    // Generate random private key
    const privateKey = Math.floor(Math.random() * (this.order - 1)) + 1

    // Calculate public key = privateKey * generator
    const publicKey = this.curve.scalarMultiply(privateKey, this.generator)

    return { privateKey, publicKey }
  }

  computeSharedSecret(privateKey: number, otherPublicKey: Point): Point | null {
    return this.curve.scalarMultiply(privateKey, otherPublicKey)
  }
}

export function encryptECC(plaintext: string, keyString: string): string {
  try {
    const ecdh = new ECDH()

    // Generate ephemeral key pair for this encryption
    const ephemeralKeys = ecdh.generateKeyPair()

    // Generate recipient's key pair (in practice, public key would be provided)
    const recipientKeys = ecdh.generateKeyPair()

    // Compute shared secret
    const sharedSecret = ecdh.computeSharedSecret(
      ephemeralKeys.privateKey,
      recipientKeys.publicKey!
    )

    if (!sharedSecret) {
      return "Error: Could not compute shared secret"
    }

    // Use shared secret coordinates as encryption key (simplified)
    const keyBytes = new Uint8Array([
      sharedSecret.x & 0xFF,
      sharedSecret.y & 0xFF,
      (sharedSecret.x >> 8) & 0xFF,
      (sharedSecret.y >> 8) & 0xFF
    ])

    // Simple XOR encryption with derived key
    const plainBytes = new TextEncoder().encode(plaintext)
    const encrypted = new Uint8Array(plainBytes.length)

    for (let i = 0; i < plainBytes.length; i++) {
      encrypted[i] = plainBytes[i] ^ keyBytes[i % keyBytes.length]
    }

    // Include ephemeral public key for demonstration
    const ephemeralPubHex = bytesToHex(new Uint8Array([
      ephemeralKeys.publicKey!.x,
      ephemeralKeys.publicKey!.y
    ]))

    const encryptedHex = bytesToHex(encrypted)

    return `ephemeral:${ephemeralPubHex}|data:${encryptedHex}`
  } catch (error) {
    return "Error: ECC encryption failed"
  }
}