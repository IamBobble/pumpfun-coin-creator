'use client'

import { useState } from 'react'
import Link from 'next/link'
import CoinForm, { CoinFormData } from '@/components/CoinForm'

export default function CreatePage() {
  const [walletConnected, setWalletConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [createdCoin, setCreatedCoin] = useState<any>(null)

  const connectWallet = async () => {
    try {
      setError('')
      // For now, we'll use a simple placeholder for wallet connection
      // In production, integrate with @solana/wallet-adapter-react
      const mockAddress = 'CZ2rk3PJDTQfv9gBxDBMPbnL9kn2JY2q5yx7NyB5Jbzh'
      setWalletAddress(mockAddress)
      setWalletConnected(true)
    } catch (err) {
      setError('Failed to connect wallet')
    }
  }

  const handleFormSubmit = async (formData: CoinFormData) => {
    if (!walletConnected || !walletAddress) {
      setError('Please connect your wallet first')
      return
    }

    try {
      setIsLoading(true)
      setError('')
      setSuccess(false)

      // Upload image to temporary storage if exists
      let imageUrl = ''
      if (formData.imageFile) {
        // TODO: Upload to IPFS or Arweave
        imageUrl = 'ipfs://placeholder'
      }

      // Create coin
      const response = await fetch('/api/create-coin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          symbol: formData.symbol,
          description: formData.description,
          imageUrl,
          telegramUsername: formData.telegramUsername,
          creatorWallet: walletAddress,
          initialBuy: formData.initialBuy,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create coin')
      }

      setSuccess(true)
      setCreatedCoin(result)

      // Generate verification code
      if (result.coin?.id) {
        const verifyResponse = await fetch('/api/verify-telegram', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            coinId: result.coin.id,
            telegramUsername: formData.telegramUsername,
          }),
        })

        const verifyResult = await verifyResponse.json()
        if (verifyResult.verificationCode) {
          setCreatedCoin({
            ...result,
            verificationCode: verifyResult.verificationCode,
          })
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-white">
            💰 PumpCreator
          </Link>
          <div className="flex gap-4">
            <button
              onClick={connectWallet}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                walletConnected
                  ? 'bg-green-500/20 text-green-300 border border-green-500'
                  : 'bg-slate-700 text-white hover:bg-slate-600'
              }`}
            >
              {walletConnected
                ? `Connected: ${walletAddress.slice(0, 8)}...${walletAddress.slice(-4)}`
                : 'Connect Wallet'}
            </button>
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Create Your Token</h1>
          <p className="text-gray-400">
            Launch a coin on pump.fun and set up automatic fee splitting to your Telegram
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500 text-red-200 rounded-lg">
            ❌ {error}
          </div>
        )}

        {success && createdCoin && (
          <div className="mb-6 p-6 bg-green-500/20 border border-green-500 rounded-lg">
            <h2 className="text-xl font-bold text-green-200 mb-4">✅ Token Created Successfully!</h2>

            <div className="space-y-3 text-gray-200 mb-6">
              <p>
                <strong>Token Name:</strong> {createdCoin.coin?.metadata.name}
              </p>
              <p>
                <strong>Symbol:</strong> {createdCoin.coin?.metadata.symbol}
              </p>
              <p>
                <strong>Token Mint:</strong>
                <br />
                <code className="bg-black/30 px-3 py-1 rounded text-xs break-all">
                  {createdCoin.tokenMint}
                </code>
              </p>
              <p>
                <strong>Fee Wallet:</strong>
                <br />
                <code className="bg-black/30 px-3 py-1 rounded text-xs break-all">
                  {createdCoin.feeWallet}
                </code>
              </p>
              {createdCoin.verificationCode && (
                <div className="mt-4 p-4 bg-black/30 rounded border border-green-500/30">
                  <p className="text-sm mb-2">
                    <strong>📱 Next Steps:</strong>
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>Open Telegram and find the PumpCreator Bot</li>
                    <li>
                      Send this verification code:
                      <br />
                      <code className="bg-black px-2 py-1 rounded text-xs break-all">
                        {createdCoin.verificationCode.slice(0, 50)}...
                      </code>
                    </li>
                    <li>Use the bot to claim fees from your token</li>
                  </ol>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setSuccess(false)
                setCreatedCoin(null)
              }}
              className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
            >
              Create Another Token
            </button>
          </div>
        )}

        {!success && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              {walletConnected ? (
                <CoinForm onSubmit={handleFormSubmit} isLoading={isLoading} />
              ) : (
                <div className="p-8 bg-slate-700/50 rounded-lg border border-slate-600 text-center">
                  <p className="text-gray-300 mb-4">
                    Please connect your Solana wallet to create a token
                  </p>
                  <button
                    onClick={connectWallet}
                    className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-semibold"
                  >
                    Connect Wallet
                  </button>
                </div>
              )}
            </div>

            {/* Info Sidebar */}
            <div className="bg-slate-700/50 backdrop-blur p-6 rounded-lg border border-slate-600 h-fit">
              <h3 className="text-lg font-bold text-white mb-4">💡 How It Works</h3>
              <ol className="space-y-4 text-sm text-gray-300">
                <li>
                  <strong className="text-white">1. Connect Wallet</strong>
                  <p className="text-xs text-gray-400 mt-1">
                    Connect your Solana wallet to authenticate
                  </p>
                </li>
                <li>
                  <strong className="text-white">2. Fill Details</strong>
                  <p className="text-xs text-gray-400 mt-1">
                    Enter token metadata and Telegram username
                  </p>
                </li>
                <li>
                  <strong className="text-white">3. Create Token</strong>
                  <p className="text-xs text-gray-400 mt-1">
                    Deploy on pump.fun and generate fee wallet
                  </p>
                </li>
                <li>
                  <strong className="text-white">4. Verify Telegram</strong>
                  <p className="text-xs text-gray-400 mt-1">
                    Use the bot to verify ownership and claim fees
                  </p>
                </li>
              </ol>

              <div className="mt-6 pt-6 border-t border-slate-600">
                <h4 className="text-sm font-bold text-white mb-3">⚡ Requirements</h4>
                <ul className="text-xs text-gray-400 space-y-2">
                  <li>✓ Solana wallet (Phantom, Solflare, etc.)</li>
                  <li>✓ ~0.05 SOL for transaction fees</li>
                  <li>✓ Telegram account</li>
                  <li>✓ Public Telegram username</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
