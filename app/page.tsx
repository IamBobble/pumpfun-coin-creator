'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function Home() {
  const [isLoading, setIsLoading] = useState(false)

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation */}
        <nav className="flex justify-between items-center py-6">
          <div className="flex items-center gap-2">
            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
              💰
            </div>
            <span className="text-xl font-bold text-white">PumpCreator</span>
          </div>
          <div className="flex gap-4">
            <Link
              href="/create"
              className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
            >
              Launch Coin
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
            >
              Dashboard
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="pt-20 pb-32 text-center">
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Create Solana Tokens
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
              with Fee Splits
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Launch your coin on pump.fun, set up Telegram-based fee splitting, and claim creator
            fees with ease.
          </p>

          <div className="flex gap-6 justify-center mb-12">
            <Link
              href="/create"
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition text-lg"
            >
              Get Started →
            </Link>
            <a
              href="https://pump.fun"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-slate-700 text-white font-semibold rounded-lg hover:bg-slate-600 transition text-lg"
            >
              Learn More
            </a>
          </div>

          {/* Feature Cards */}
          <div className="mt-20 grid md:grid-cols-3 gap-8">
            <div className="bg-slate-700/50 backdrop-blur p-8 rounded-lg border border-slate-600">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-bold text-white mb-3">Quick Launch</h3>
              <p className="text-gray-300">
                Create and launch your Solana token in minutes using the pump.fun SDK
              </p>
            </div>

            <div className="bg-slate-700/50 backdrop-blur p-8 rounded-lg border border-slate-600">
              <div className="text-4xl mb-4">💸</div>
              <h3 className="text-xl font-bold text-white mb-3">Fee Splitting</h3>
              <p className="text-gray-300">
                Automatically split creator fees across multiple Telegram-verified wallets
              </p>
            </div>

            <div className="bg-slate-700/50 backdrop-blur p-8 rounded-lg border border-slate-600">
              <div className="text-4xl mb-4">🔐</div>
              <h3 className="text-xl font-bold text-white mb-3">Secure Claims</h3>
              <p className="text-gray-300">
                Verify Telegram ownership and claim fees directly through our bot
              </p>
            </div>
          </div>
        </div>

        {/* How it Works */}
        <div className="py-20 border-t border-slate-600">
          <h2 className="text-4xl font-bold text-white text-center mb-16">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { num: '1', title: 'Connect', desc: 'Connect your Solana wallet' },
              { num: '2', title: 'Create', desc: 'Fill in token details' },
              { num: '3', title: 'Deploy', desc: 'Launch on pump.fun' },
              { num: '4', title: 'Claim', desc: 'Use Telegram bot to claim fees' },
            ].map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-gray-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-600 py-12 text-center text-gray-400">
          <p>Built for creators • Powered by Pump.fun & Solana</p>
        </footer>
      </div>
    </main>
  )
}
