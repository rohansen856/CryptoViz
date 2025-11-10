// ECDSA (Elliptic Curve Digital Signature Algorithm) Implementation
// Used by Bitcoin, Ethereum, and many blockchains for transaction signatures

import { Secp256k1, CURVE } from './secp256k1'
import { hashSHA256 } from './sha256'
import { hashKeccak256 } from './keccak256'
import { bytesToHex, randomBytes } from './utils'

interface ECDSASignature {
  r: bigint
  s: bigint
  v?: number // Recovery parameter (used by Ethereum)
}

interface KeyPair {
  privateKey: bigint
  publicKey: { x: bigint; y: bigint }
}

class ECDSA {
  private secp: Secp256k1

  constructor() {
    this.secp = new Secp256k1()
  }

  // Generate ECDSA key pair
  generateKeyPair(): KeyPair {
    const privateKey = this.secp.generatePrivateKey()
    const publicKey = this.secp.getPublicKey(privateKey)
    return { privateKey, publicKey }
  }

  // Modular arithmetic
  private mod(n: bigint, modulus: bigint = CURVE.n): bigint {
    const result = n % modulus
    return result < 0n ? result + modulus : result
  }

  // Modular inverse
  private modInverse(a: bigint, modulus: bigint = CURVE.n): bigint {
    let [old_r, r] = [a, modulus]
    let [old_s, s] = [1n, 0n]

    while (r !== 0n) {
      const quotient = old_r / r;
      [old_r, r] = [r, old_r - quotient * r];
      [old_s, s] = [s, old_s - quotient * s]
    }

    return this.mod(old_s, modulus)
  }

  // Generate deterministic k value (RFC 6979 - simplified)
  private generateK(privateKey: bigint, messageHash: bigint): bigint {
    // Simplified deterministic k generation
    // In production, use proper RFC 6979 implementation
    let k: bigint
    let attempts = 0
    do {
      const entropy = new Uint8Array(32)
      // Mix private key and message hash for determinism
      const privateKeyBytes = privateKey.toString(16).padStart(64, '0')
      const messageHashBytes = messageHash.toString(16).padStart(64, '0')
      const combined = privateKeyBytes + messageHashBytes + attempts.toString()

      for (let i = 0; i < 32; i++) {
        entropy[i] = parseInt(combined.slice(i * 2, i * 2 + 2) || '00', 16) ^ (attempts + i)
      }

      k = BigInt('0x' + bytesToHex(entropy))
      attempts++
    } while (k >= CURVE.n || k === 0n)

    return k
  }

  // Sign a message hash with ECDSA
  sign(messageHash: string, privateKey: bigint): ECDSASignature {
    const hash = BigInt('0x' + messageHash)
    const generator = { x: CURVE.Gx, y: CURVE.Gy }

    let signature: ECDSASignature | null = null
    let attempts = 0

    while (!signature && attempts < 100) {
      // Generate deterministic k
      const k = this.generateK(privateKey, hash + BigInt(attempts))

      // Calculate r = (k * G).x mod n
      const kG = this.secp.scalarMultiply(k, generator)
      if (!kG) {
        attempts++
        continue
      }

      const r = this.mod(kG.x)
      if (r === 0n) {
        attempts++
        continue
      }

      // Calculate s = k⁻¹(hash + r * privateKey) mod n
      const kInv = this.modInverse(k)
      const s = this.mod(kInv * (hash + r * privateKey))
      if (s === 0n) {
        attempts++
        continue
      }

      // Ensure s is in lower half (canonical signature)
      const finalS = s > CURVE.n / 2n ? CURVE.n - s : s

      signature = { r, s: finalS }
      attempts++
    }

    if (!signature) {
      throw new Error('Failed to generate signature')
    }

    return signature
  }

  // Verify ECDSA signature
  verify(messageHash: string, signature: ECDSASignature, publicKey: { x: bigint; y: bigint }): boolean {
    try {
      const hash = BigInt('0x' + messageHash)
      const { r, s } = signature

      // Verify r and s are in valid range
      if (r <= 0n || r >= CURVE.n || s <= 0n || s >= CURVE.n) {
        return false
      }

      // Calculate verification values
      const w = this.modInverse(s)
      const u1 = this.mod(hash * w)
      const u2 = this.mod(r * w)

      // Calculate point
      const generator = { x: CURVE.Gx, y: CURVE.Gy }
      const point1 = this.secp.scalarMultiply(u1, generator)
      const point2 = this.secp.scalarMultiply(u2, publicKey)
      const point = this.secp.pointAdd(point1, point2)

      if (!point) return false

      // Verify r matches
      return this.mod(point.x) === r
    } catch (error) {
      return false
    }
  }

  // Sign with recovery parameter (Ethereum style)
  signWithRecovery(messageHash: string, privateKey: bigint): ECDSASignature {
    const signature = this.sign(messageHash, privateKey)
    const publicKey = this.secp.getPublicKey(privateKey)

    // Calculate recovery parameter (v)
    for (let recovery = 0; recovery < 4; recovery++) {
      const recoveredKey = this.recoverPublicKey(messageHash, signature, recovery)
      if (recoveredKey && recoveredKey.x === publicKey.x && recoveredKey.y === publicKey.y) {
        return { ...signature, v: recovery }
      }
    }

    return signature
  }

  // Recover public key from signature (used by Ethereum)
  recoverPublicKey(messageHash: string, signature: ECDSASignature, recovery: number): { x: bigint; y: bigint } | null {
    try {
      const hash = BigInt('0x' + messageHash)
      const { r, s } = signature

      // Calculate point R
      const x = r + (recovery >= 2 ? CURVE.n : 0n)
      if (x >= CURVE.p) return null

      // Calculate y coordinate
      const alpha = this.mod((x * x * x + CURVE.b), CURVE.p)
      const beta = this.modSqrt(alpha, CURVE.p)
      const y = (beta % 2n) === BigInt(recovery % 2) ? beta : CURVE.p - beta

      const R = { x, y }
      if (!this.secp.isOnCurve(R)) return null

      // Calculate public key
      const rInv = this.modInverse(r)
      const e = hash
      const eNeg = this.mod(-e)

      const point1 = this.secp.scalarMultiply(s, R)
      const generator = { x: CURVE.Gx, y: CURVE.Gy }
      const point2 = this.secp.scalarMultiply(eNeg, generator)
      const publicKey = this.secp.pointAdd(point1, point2)

      if (!publicKey) return null

      return this.secp.scalarMultiply(rInv, publicKey)
    } catch (error) {
      return null
    }
  }

  // Modular square root (Tonelli-Shanks for secp256k1)
  private modSqrt(n: bigint, p: bigint): bigint {
    // For secp256k1, p ≡ 3 mod 4, so we can use simple formula
    const exponent = (p + 1n) / 4n
    return this.modPow(n, exponent, p)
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

  // Bitcoin transaction signing (simplified)
  signBitcoinTransaction(transactionData: string, privateKey: bigint): string {
    try {
      // In Bitcoin, we hash the transaction data with SHA-256
      const hash = hashSHA256(transactionData)
      const signature = this.sign(hash, privateKey)

      // DER encoding for Bitcoin (simplified)
      const rHex = signature.r.toString(16).padStart(64, '0')
      const sHex = signature.s.toString(16).padStart(64, '0')

      return `${rHex}${sHex}`
    } catch (error) {
      return "Error: Bitcoin transaction signing failed"
    }
  }

  // Ethereum transaction signing
  signEthereumTransaction(transactionData: string, privateKey: bigint): string {
    try {
      // In Ethereum, we hash the transaction data with Keccak-256
      const hash = hashKeccak256(transactionData)
      const signature = this.signWithRecovery(hash, privateKey)

      const rHex = signature.r.toString(16).padStart(64, '0')
      const sHex = signature.s.toString(16).padStart(64, '0')
      const vHex = (signature.v! + 27).toString(16).padStart(2, '0') // Add 27 for Ethereum

      return `0x${rHex}${sHex}${vHex}`
    } catch (error) {
      return "Error: Ethereum transaction signing failed"
    }
  }
}

export function demonstrateECDSA(input: string): string {
  try {
    const ecdsa = new ECDSA()

    // Generate key pair
    const keyPair = ecdsa.generateKeyPair()

    // Create message hash
    const messageHash = hashSHA256(input)

    // Sign the message
    const signature = ecdsa.sign(messageHash, keyPair.privateKey)

    // Verify the signature
    const isValid = ecdsa.verify(messageHash, signature, keyPair.publicKey)

    // Bitcoin-style signature
    const bitcoinSig = ecdsa.signBitcoinTransaction(input, keyPair.privateKey)

    // Ethereum-style signature
    const ethereumSig = ecdsa.signEthereumTransaction(input, keyPair.privateKey)

    return JSON.stringify({
      message: `Signing: "${input}"`,
      messageHash,
      signature: {
        r: signature.r.toString(16),
        s: signature.s.toString(16)
      },
      verification: isValid,
      bitcoinSignature: bitcoinSig.slice(0, 32) + '...',
      ethereumSignature: ethereumSig.slice(0, 32) + '...',
      algorithm: 'ECDSA with secp256k1'
    }, null, 2)

  } catch (error) {
    return "Error: ECDSA operation failed"
  }
}

export { ECDSA, ECDSASignature, KeyPair }