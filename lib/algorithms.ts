export interface AlgorithmStep {
  title: string
  description: string
  example?: string
}

export interface Algorithm {
  id: string
  name: string
  category: "symmetric" | "asymmetric" | "hashing"
  keySize: string | string[]
  useCases: string[]
  description: string
  securityLevel: "high" | "medium" | "deprecated"
  year: number
  steps: AlgorithmStep[]
  example: {
    plaintext: string
    key: string
    ciphertext: string
  }
}

export const algorithms: Algorithm[] = [
  {
    id: "aes",
    name: "AES (Advanced Encryption Standard)",
    category: "symmetric",
    keySize: "128, 192, 256 bits",
    useCases: ["Government systems", "Financial services", "SSL/TLS", "Storage encryption"],
    description: "The global standard for symmetric encryption. Fast, secure, and efficient for bulk data encryption.",
    securityLevel: "high",
    year: 2001,
    steps: [
      {
        title: "Key Expansion",
        description: "The encryption key is expanded into multiple round keys using the key schedule algorithm.",
        example: "Key: 128-bits → 176 bytes (44 words) for AES-128",
      },
      {
        title: "Initial Round",
        description: "The plaintext undergoes the AddRoundKey operation using the first round key.",
      },
      {
        title: "Main Rounds",
        description:
          "Multiple rounds (9, 11, or 13 depending on key size) of SubBytes, ShiftRows, MixColumns, and AddRoundKey operations.",
      },
      {
        title: "Final Round",
        description: "Last round without MixColumns operation, producing the ciphertext.",
      },
    ],
    example: {
      plaintext: "Hello, World!!!!",
      key: "0123456789ABCDEF0123456789ABCDEF",
      ciphertext: "A4B8F3D7C2E9A1F6",
    },
  },
  {
    id: "chacha20",
    name: "ChaCha20",
    category: "symmetric",
    keySize: "256 bits",
    useCases: ["TLS (Chrome, Android)", "VPNs", "Mobile devices", "Stream encryption"],
    description: "A modern stream cipher that is faster on mobile devices and resistant to timing attacks.",
    securityLevel: "high",
    year: 2008,
    steps: [
      {
        title: "Initialization",
        description: "Initialize the ChaCha state with key, nonce, and counter values.",
      },
      {
        title: "Quarter-Round Operations",
        description: "Perform 20 quarter-round operations (5 rounds × 4 operations) on the state.",
      },
      {
        title: "Keystream Generation",
        description: "Generate 64 bytes of keystream from the ChaCha state.",
      },
      {
        title: "XOR with Plaintext",
        description: "XOR the keystream with plaintext to produce ciphertext.",
      },
    ],
    example: {
      plaintext: "Hello, World!!!!",
      key: "0123456789ABCDEF0123456789ABCDEF",
      ciphertext: "C5D2A8F1E9B7C3D5",
    },
  },
  {
    id: "rsa",
    name: "RSA (Rivest–Shamir–Adleman)",
    category: "asymmetric",
    keySize: "2048, 4096 bits",
    useCases: ["SSL/TLS", "Digital signatures", "Key exchange", "Secure email"],
    description: "The most widely used asymmetric encryption algorithm. Uses public and private key pairs.",
    securityLevel: "high",
    year: 1977,
    steps: [
      {
        title: "Key Generation",
        description: "Select two large prime numbers p and q, compute n = p×q and φ(n) = (p-1)×(q-1).",
      },
      {
        title: "Public Exponent",
        description: "Choose e (usually 65537) that is coprime with φ(n). Public key is (n, e).",
      },
      {
        title: "Private Exponent",
        description: "Calculate d such that e×d ≡ 1 (mod φ(n)). Private key is (n, d).",
      },
      {
        title: "Encryption",
        description: "Ciphertext = Plaintext^e mod n (using public key)",
      },
      {
        title: "Decryption",
        description: "Plaintext = Ciphertext^d mod n (using private key)",
      },
    ],
    example: {
      plaintext: "Secret Message",
      key: "Public: (n, e) | Private: (n, d)",
      ciphertext: "ENCRYPTED_DATA_HASH",
    },
  },
  {
    id: "ecc",
    name: "ECC (Elliptic Curve Cryptography)",
    category: "asymmetric",
    keySize: "256 bits (≈ 3072-bit RSA security)",
    useCases: ["TLS", "Cryptocurrency", "IoT security", "Digital signatures"],
    description: "Modern asymmetric encryption using elliptic curves. More secure per bit than RSA.",
    securityLevel: "high",
    year: 1985,
    steps: [
      {
        title: "Curve Selection",
        description: "Choose an elliptic curve (e.g., P-256, Curve25519) and base point G.",
      },
      {
        title: "Key Generation",
        description: "Private key is a random number d. Public key is point Q = d×G on the curve.",
      },
      {
        title: "Encryption Setup",
        description: "Generate ephemeral key pair for the message.",
      },
      {
        title: "Shared Secret",
        description: "Compute shared secret using ECDH: secret = d_A × Q_B",
      },
    ],
    example: {
      plaintext: "Secret Message",
      key: "Private: d | Public: Q(x, y)",
      ciphertext: "ENCRYPTED_ELLIPTIC_CURVE_DATA",
    },
  },
  {
    id: "sha3",
    name: "SHA-3 (Secure Hash Algorithm 3)",
    category: "hashing",
    keySize: "Variable output (224-512 bits)",
    useCases: ["Password hashing", "Digital signatures", "Blockchain", "Data integrity"],
    description: "The newest NIST standard hash function. Based on the Keccak algorithm.",
    securityLevel: "high",
    year: 2015,
    steps: [
      {
        title: "Padding",
        description: "Append padding bits to the message to reach the required block size.",
      },
      {
        title: "Absorption Phase",
        description: "Process padded message in blocks, XORing with state and applying Keccak permutation.",
      },
      {
        title: "Squeezing Phase",
        description: "Extract output hash bits from the state until desired length is reached.",
      },
    ],
    example: {
      plaintext: "Hello, World!",
      key: "N/A - Hashing function",
      ciphertext: "a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a",
    },
  },
  {
    id: "blowfish",
    name: "Blowfish",
    category: "symmetric",
    keySize: "Up to 448 bits",
    useCases: ["File encryption", "Password hashing (bcrypt)", "Legacy systems"],
    description: "A fast block cipher suitable for applications requiring small key size. Still secure but older.",
    securityLevel: "medium",
    year: 1993,
    steps: [
      {
        title: "Key Setup",
        description: "Initialize P-array and S-boxes using the encryption key.",
      },
      {
        title: "Block Processing",
        description: "Divide plaintext into 64-bit blocks and process with Feistel network.",
      },
      {
        title: "Rounds",
        description: "Apply 16 rounds of mixing and substitution using P-array and S-boxes.",
      },
    ],
    example: {
      plaintext: "Hello!!!!!!!!!!",
      key: "0123456789ABCDEF",
      ciphertext: "B7F3A8D2C9E1F5A7",
    },
  },
  {
    id: "3des",
    name: "3DES (Triple DES)",
    category: "symmetric",
    keySize: "168 bits",
    useCases: ["Legacy financial systems", "ATMs", "Old payment systems"],
    description: "Apply DES encryption three times. Deprecated due to vulnerabilities and speed issues.",
    securityLevel: "deprecated",
    year: 1998,
    steps: [
      {
        title: "First Encryption",
        description: "Encrypt plaintext with first key using DES algorithm.",
      },
      {
        title: "Decryption",
        description: "Decrypt result with second key.",
      },
      {
        title: "Second Encryption",
        description: "Encrypt again with third key (or first key for 2-key variant).",
      },
    ],
    example: {
      plaintext: "Hello!!!!!!!!!!",
      key: "0123456789ABCDEF0123456789ABCDEF",
      ciphertext: "F9E3D2C1B8A7F6E5",
    },
  },
  {
    id: "caesar",
    name: "Caesar Cipher",
    category: "symmetric",
    keySize: "1-25 (shift value)",
    useCases: ["Historical cipher", "Educational purposes", "Simple obfuscation", "Puzzle games"],
    description: "One of the oldest known encryption techniques. Shifts each letter by a fixed number of positions in the alphabet.",
    securityLevel: "deprecated",
    year: -50,
    steps: [
      {
        title: "Key Selection",
        description: "Choose a shift value between 1 and 25 (Caesar originally used 3).",
        example: "Shift = 3",
      },
      {
        title: "Character Processing",
        description: "For each letter, shift it forward in the alphabet by the key amount.",
        example: "A → D, B → E, C → F",
      },
      {
        title: "Alphabet Wrapping",
        description: "When reaching the end of alphabet, wrap around to the beginning.",
        example: "X → A, Y → B, Z → C (with shift 3)",
      },
      {
        title: "Non-alphabetic Preservation",
        description: "Numbers, spaces, and special characters remain unchanged.",
      },
    ],
    example: {
      plaintext: "Hello, World!",
      key: "3",
      ciphertext: "Khoor, Zruog!",
    },
  },
]
