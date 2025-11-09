// Caesar Cipher Implementation
// Classic substitution cipher with alphabet shifting

export function encryptCaesar(plaintext: string, shift: number): string {
  // Ensure shift is within valid range (0-25)
  const normalizedShift = ((shift % 26) + 26) % 26

  return plaintext.split('').map(char => {
    if (char.match(/[a-z]/i)) {
      const isUpperCase = char === char.toUpperCase()
      const charCode = char.toLowerCase().charCodeAt(0)
      const shifted = ((charCode - 97 + normalizedShift) % 26)
      const newChar = String.fromCharCode(shifted + 97)
      return isUpperCase ? newChar.toUpperCase() : newChar
    }
    return char // Keep non-alphabetic characters unchanged
  }).join('')
}

export function decryptCaesar(ciphertext: string, shift: number): string {
  // Decryption is encryption with negative shift
  return encryptCaesar(ciphertext, -shift)
}

// Frequency analysis for breaking Caesar cipher
export function analyzeCaesar(ciphertext: string): Array<{shift: number, score: number, text: string}> {
  // English letter frequency (approximate)
  const englishFreq = {
    'e': 12.7, 't': 9.1, 'a': 8.2, 'o': 7.5, 'i': 7.0, 'n': 6.7, 's': 6.3, 'h': 6.1,
    'r': 6.0, 'd': 4.3, 'l': 4.0, 'c': 2.8, 'u': 2.8, 'm': 2.4, 'w': 2.4, 'f': 2.2,
    'g': 2.0, 'y': 2.0, 'p': 1.9, 'b': 1.3, 'v': 1.0, 'k': 0.8, 'j': 0.15, 'x': 0.15,
    'q': 0.10, 'z': 0.07
  }

  const results: Array<{shift: number, score: number, text: string}> = []

  for (let shift = 0; shift < 26; shift++) {
    const decrypted = decryptCaesar(ciphertext, shift)
    const letterCounts: {[key: string]: number} = {}
    let totalLetters = 0

    // Count letter frequencies in decrypted text
    for (const char of decrypted.toLowerCase()) {
      if (char.match(/[a-z]/)) {
        letterCounts[char] = (letterCounts[char] || 0) + 1
        totalLetters++
      }
    }

    // Calculate chi-squared score (lower is better match to English)
    let score = 0
    for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
      const observed = ((letterCounts[letter] || 0) / totalLetters) * 100
      const expected = englishFreq[letter as keyof typeof englishFreq] || 0.01
      score += Math.pow(observed - expected, 2) / expected
    }

    results.push({ shift, score, text: decrypted })
  }

  return results.sort((a, b) => a.score - b.score)
}