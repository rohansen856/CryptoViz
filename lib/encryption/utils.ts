// Utility functions for encryption algorithms

export function stringToBytes(str: string): Uint8Array {
  return new TextEncoder().encode(str)
}

export function bytesToString(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes)
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

export function hexToBytes(hex: string): Uint8Array {
  const result = new Uint8Array(hex.length / 2)
  for (let i = 0; i < hex.length; i += 2) {
    result[i / 2] = parseInt(hex.substr(i, 2), 16)
  }
  return result
}

export function xorBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
  const result = new Uint8Array(Math.max(a.length, b.length))
  for (let i = 0; i < result.length; i++) {
    result[i] = (a[i] || 0) ^ (b[i % b.length] || 0)
  }
  return result
}

export function rotateLeft(value: number, amount: number): number {
  return ((value << amount) | (value >>> (32 - amount))) >>> 0
}

export function rotateRight(value: number, amount: number): number {
  return ((value >>> amount) | (value << (32 - amount))) >>> 0
}

export function padPKCS7(data: Uint8Array, blockSize: number): Uint8Array {
  const paddingLength = blockSize - (data.length % blockSize)
  const padding = new Uint8Array(paddingLength).fill(paddingLength)
  const result = new Uint8Array(data.length + paddingLength)
  result.set(data)
  result.set(padding, data.length)
  return result
}

export function unpadPKCS7(data: Uint8Array): Uint8Array {
  const paddingLength = data[data.length - 1]
  return data.slice(0, data.length - paddingLength)
}

// Convert 32-bit number to 4 bytes (little-endian)
export function numberToBytes(num: number): Uint8Array {
  return new Uint8Array([
    num & 0xff,
    (num >>> 8) & 0xff,
    (num >>> 16) & 0xff,
    (num >>> 24) & 0xff
  ])
}

// Convert 4 bytes to 32-bit number (little-endian)
export function bytesToNumber(bytes: Uint8Array, offset: number = 0): number {
  return bytes[offset] |
    (bytes[offset + 1] << 8) |
    (bytes[offset + 2] << 16) |
    (bytes[offset + 3] << 24)
}

// Secure random byte generation for keys/IVs
export function randomBytes(length: number): Uint8Array {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const result = new Uint8Array(length)
    crypto.getRandomValues(result)
    return result
  } else {
    // Fallback for environments without crypto
    const result = new Uint8Array(length)
    for (let i = 0; i < length; i++) {
      result[i] = Math.floor(Math.random() * 256)
    }
    return result
  }
}