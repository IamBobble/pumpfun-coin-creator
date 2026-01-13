import nacl from 'tweetnacl'

const ENCRYPTION_KEY = process.env.FEE_WALLET_ENCRYPTION_KEY || ''

if (!ENCRYPTION_KEY) {
  console.warn('FEE_WALLET_ENCRYPTION_KEY not set - encryption will not work')
}

function getEncryptionKey(): Uint8Array {
  if (!ENCRYPTION_KEY) {
    throw new Error('FEE_WALLET_ENCRYPTION_KEY not configured')
  }

  // Convert hex string to Uint8Array
  const bytes = new Uint8Array(ENCRYPTION_KEY.length / 2)
  for (let i = 0; i < ENCRYPTION_KEY.length; i += 2) {
    bytes[i / 2] = parseInt(ENCRYPTION_KEY.substr(i, 2), 16)
  }

  if (bytes.length !== 32) {
    throw new Error('Encryption key must be 32 bytes (64 hex characters)')
  }

  return bytes
}

export function encryptPrivateKey(privateKey: Uint8Array): string {
  const key = getEncryptionKey()
  const nonce = nacl.randomBytes(24)

  // Encrypt the private key
  const encrypted = nacl.secretbox(privateKey, nonce, key)

  // Combine nonce + ciphertext and encode to base64
  const combined = Buffer.concat([
    Buffer.from(nonce),
    Buffer.from(encrypted),
  ])

  return combined.toString('base64')
}

export function decryptPrivateKey(encryptedKey: string): Uint8Array {
  const key = getEncryptionKey()

  // Decode from base64
  const combined = Buffer.from(encryptedKey, 'base64')

  // Extract nonce and ciphertext
  const nonce = combined.slice(0, 24)
  const ciphertext = combined.slice(24)

  // Decrypt
  const decrypted = nacl.secretbox.open(ciphertext, nonce, key)

  if (!decrypted) {
    throw new Error('Decryption failed - invalid key or corrupted data')
  }

  return decrypted
}

export function generateEncryptionKey(): string {
  const key = nacl.randomBytes(32)
  return key.toString('hex')
}
