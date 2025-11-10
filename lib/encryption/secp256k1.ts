// secp256k1 Elliptic Curve Implementation
// Used by Bitcoin, Ethereum, and many other blockchains

import { bytesToHex, randomBytes } from './utils'

// secp256k1 curve parameters
const CURVE = {
  // Prime field modulus
  p: 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2Fn,

  // Curve equation: y² = x³ + 7 (a = 0, b = 7)
  a: 0n,
  b: 7n,

  // Generator point coordinates
  Gx: 0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798n,
  Gy: 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8n,

  // Order of the generator point (number of points)
  n: 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n
}

interface Point {
  x: bigint
  y: bigint
}

class Secp256k1 {
  // Modular arithmetic
  private mod(n: bigint, modulus: bigint = CURVE.p): bigint {
    const result = n % modulus
    return result < 0n ? result + modulus : result
  }

  // Modular inverse using extended Euclidean algorithm
  private modInverse(a: bigint, modulus: bigint = CURVE.p): bigint {
    let [old_r, r] = [a, modulus]
    let [old_s, s] = [1n, 0n]

    while (r !== 0n) {
      const quotient = old_r / r;
      [old_r, r] = [r, old_r - quotient * r];
      [old_s, s] = [s, old_s - quotient * s]
    }

    return this.mod(old_s, modulus)
  }

  // Check if point is on the curve: y² = x³ + 7 (mod p)
  isOnCurve(point: Point): boolean {
    const { x, y } = point
    const left = this.mod(y * y)
    const right = this.mod(x * x * x + CURVE.b)
    return left === right
  }

  // Point addition on secp256k1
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
    const { x, y } = point

    if (y === 0n) return null // Point at infinity

    const numerator = this.mod(3n * x * x + CURVE.a) // 3x² + a (a = 0 for secp256k1)
    const denominator = this.mod(2n * y)
    const slope = this.mod(numerator * this.modInverse(denominator))

    const x3 = this.mod(slope * slope - 2n * x)
    const y3 = this.mod(slope * (x - x3) - y)

    return { x: x3, y: y3 }
  }

  // Scalar multiplication using double-and-add algorithm
  scalarMultiply(k: bigint, point: Point): Point | null {
    if (k === 0n) return null
    if (k === 1n) return point

    let result: Point | null = null
    let addend: Point | null = point

    while (k > 0n) {
      if (k & 1n) {
        result = this.pointAdd(result, addend)
      }
      addend = this.pointDouble(addend!)
      k >>= 1n
    }

    return result
  }

  // Generate a random private key
  generatePrivateKey(): bigint {
    let privateKey: bigint
    do {
      const bytes = randomBytes(32)
      privateKey = BigInt('0x' + bytesToHex(bytes))
    } while (privateKey >= CURVE.n || privateKey === 0n)

    return privateKey
  }

  // Derive public key from private key
  getPublicKey(privateKey: bigint): Point {
    const generator = { x: CURVE.Gx, y: CURVE.Gy }
    const publicKey = this.scalarMultiply(privateKey, generator)

    if (!publicKey) {
      throw new Error('Invalid private key')
    }

    return publicKey
  }

  // Compress public key (Bitcoin format)
  compressPublicKey(point: Point): string {
    const prefix = point.y & 1n ? '03' : '02'
    const x = point.x.toString(16).padStart(64, '0')
    return prefix + x
  }

  // Decompress public key
  decompressPublicKey(compressed: string): Point {
    const isOdd = compressed.startsWith('03')
    const x = BigInt('0x' + compressed.slice(2))

    // Calculate y² = x³ + 7
    const ySquared = this.mod(x * x * x + CURVE.b)

    // Find square root of ySquared mod p
    let y = this.modSqrt(ySquared)

    // Choose correct y based on parity
    if ((y & 1n) !== (isOdd ? 1n : 0n)) {
      y = CURVE.p - y
    }

    return { x, y }
  }

  // Tonelli-Shanks algorithm for modular square root
  private modSqrt(n: bigint): bigint {
    // Simplified for secp256k1 (p ≡ 3 mod 4)
    const exponent = (CURVE.p + 1n) / 4n
    return this.modPow(n, exponent, CURVE.p)
  }

  // Modular exponentiation
  private modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
    let result = 1n
    base = base % modulus

    while (exponent > 0n) {
      if (exponent & 1n) {
        result = (result * base) % modulus
      }
      exponent >>= 1n
      base = (base * base) % modulus
    }

    return result
  }

  // Convert point to uncompressed format (Bitcoin/Ethereum)
  pointToUncompressed(point: Point): string {
    const x = point.x.toString(16).padStart(64, '0')
    const y = point.y.toString(16).padStart(64, '0')
    return '04' + x + y
  }

  // Bitcoin address generation example
  generateBitcoinAddress(publicKey: Point): string {
    // This is a simplified demo - real Bitcoin addresses use Base58Check
    const compressed = this.compressPublicKey(publicKey)
    // In reality: SHA-256 → RIPEMD-160 → Base58Check
    return `bc1q${compressed.slice(0, 32)}...` // Simplified format
  }
}

export function demonstrateSecp256k1(input: string): string {
  try {
    const secp = new Secp256k1()

    // Generate key pair
    const privateKey = secp.generatePrivateKey()
    const publicKey = secp.getPublicKey(privateKey)

    // Verify point is on curve
    const isValid = secp.isOnCurve(publicKey)

    // Format outputs
    const privateKeyHex = privateKey.toString(16).padStart(64, '0')
    const compressed = secp.compressPublicKey(publicKey)
    const uncompressed = secp.pointToUncompressed(publicKey)
    const address = secp.generateBitcoinAddress(publicKey)

    return JSON.stringify({
      message: `Processing: "${input}"`,
      privateKey: privateKeyHex,
      publicKeyCompressed: compressed,
      publicKeyUncompressed: uncompressed.slice(0, 20) + '...',
      bitcoinAddress: address,
      curveValid: isValid,
      curve: 'secp256k1'
    }, null, 2)

  } catch (error) {
    return "Error: secp256k1 operation failed"
  }
}

export { Secp256k1, CURVE }