import { Connection, PublicKey, Keypair, Transaction } from '@solana/web3.js'

const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com'
const SOLANA_NETWORK =
  (process.env.NEXT_PUBLIC_SOLANA_NETWORK as 'devnet' | 'testnet' | 'mainnet-beta') ||
  'devnet'

export const connection = new Connection(SOLANA_RPC_URL, 'confirmed')

export function getExplorerUrl(
  address: string,
  type: 'address' | 'tx' = 'address'
): string {
  const baseUrl = {
    devnet: 'https://explorer.solana.com',
    testnet: 'https://explorer.solana.com',
    'mainnet-beta': 'https://solscan.io',
  }[SOLANA_NETWORK]

  return `${baseUrl}/${type === 'tx' ? 'tx' : 'address'}/${address}?cluster=${SOLANA_NETWORK}`
}

export function isValidSolanaAddress(address: string): boolean {
  try {
    new PublicKey(address)
    return true
  } catch {
    return false
  }
}

export async function getBalance(address: string): Promise<number> {
  try {
    const publicKey = new PublicKey(address)
    const balance = await connection.getBalance(publicKey)
    return balance / 1e9 // Convert lamports to SOL
  } catch (error) {
    console.error('Error getting balance:', error)
    return 0
  }
}

export async function airdropSOL(address: string, amount: number = 2) {
  if (SOLANA_NETWORK === 'mainnet-beta') {
    throw new Error('Airdrops are not available on mainnet')
  }

  try {
    const publicKey = new PublicKey(address)
    const signature = await connection.requestAirdrop(publicKey, amount * 1e9)
    await connection.confirmTransaction(signature)
    return signature
  } catch (error) {
    console.error('Error requesting airdrop:', error)
    throw error
  }
}

export async function sendTransaction(
  transaction: Transaction,
  signerKeypair: Keypair
): Promise<string> {
  try {
    transaction.feePayer = signerKeypair.publicKey
    transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash

    transaction.sign(signerKeypair)

    const signature = await connection.sendRawTransaction(transaction.serialize())
    await connection.confirmTransaction(signature)

    return signature
  } catch (error) {
    console.error('Error sending transaction:', error)
    throw error
  }
}

export function generateNewKeypair(): Keypair {
  return Keypair.generate()
}

export function keypairFromSecret(secret: Uint8Array): Keypair {
  return Keypair.fromSecretKey(secret)
}

export function getNetworkName(): string {
  const networkMap = {
    devnet: 'Solana Devnet',
    testnet: 'Solana Testnet',
    'mainnet-beta': 'Solana Mainnet',
  }
  return networkMap[SOLANA_NETWORK]
}
