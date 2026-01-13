import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pump.fun Coin Creator',
  description: 'Create coins on pump.fun with Telegram fee claims',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
