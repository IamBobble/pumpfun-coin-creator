'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function DashboardPage() {
  const [coins, setCoins] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [balances, setBalances] = useState<Record<string, number>>({})

  useEffect(() => {
    // TODO: Fetch user's coins from database
    // For now, show placeholder
    setIsLoading(false)
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Navigation */}
      <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-white">
            💰 PumpCreator
          </Link>
          <div className="flex gap-4">
            <Link
              href="/create"
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
            >
              Create New Token
            </Link>
            <Link
              href="/"
              className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
            >
              Home
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-white mb-8">Your Tokens</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500 text-red-200 rounded-lg">
            ❌ {error}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading your tokens...</p>
          </div>
        ) : coins.length === 0 ? (
          <div className="text-center py-12 bg-slate-700/50 rounded-lg border border-slate-600">
            <p className="text-gray-400 mb-4">You haven't created any tokens yet</p>
            <Link
              href="/create"
              className="inline-block px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-semibold"
            >
              Create Your First Token
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coins.map((coin) => (
              <div
                key={coin.id}
                className="bg-slate-700/50 backdrop-blur p-6 rounded-lg border border-slate-600"
              >
                <h3 className="text-lg font-bold text-white mb-2">{coin.name}</h3>
                <p className="text-sm text-gray-400 mb-4">{coin.symbol}</p>

                <div className="space-y-2 text-sm text-gray-300 mb-4">
                  <p>
                    <strong>Balance:</strong> {balances[coin.id] || 0} SOL
                  </p>
                  <p>
                    <strong>Status:</strong>{' '}
                    {coin.telegram_verified ? (
                      <span className="text-green-400">✅ Verified</span>
                    ) : (
                      <span className="text-yellow-400">⏳ Pending</span>
                    )}
                  </p>
                </div>

                <button className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm">
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 grid md:grid-cols-2 gap-8">
          <div className="bg-slate-700/50 backdrop-blur p-6 rounded-lg border border-slate-600">
            <h3 className="text-lg font-bold text-white mb-4">📱 Telegram Bot</h3>
            <p className="text-gray-300 mb-4">
              Use the PumpCreator Bot on Telegram to verify your ownership and claim fees from your
              tokens.
            </p>
            <a
              href="https://t.me/pumpcreatorbotlink"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              Open Bot
            </a>
          </div>

          <div className="bg-slate-700/50 backdrop-blur p-6 rounded-lg border border-slate-600">
            <h3 className="text-lg font-bold text-white mb-4">💡 Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://pump.fun"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 transition"
                >
                  → Visit pump.fun
                </a>
              </li>
              <li>
                <a
                  href="https://solscan.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 transition"
                >
                  → View on Solscan
                </a>
              </li>
              <li>
                <a
                  href="/docs"
                  className="text-blue-400 hover:text-blue-300 transition"
                >
                  → Documentation
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}
