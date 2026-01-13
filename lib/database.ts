import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not configured')
}

// Client for browser/client-side operations
export const supabaseClient = createClient(supabaseUrl, supabaseAnonKey)

// Admin client for server-side operations (service role)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

// Types for database tables
export interface Coin {
  id: string
  token_mint: string
  creator_wallet: string
  fee_wallet_pubkey: string
  fee_wallet_privkey: string // Encrypted
  telegram_username: string
  telegram_verified: boolean
  telegram_user_id: number | null
  created_at: string
  metadata: {
    name: string
    symbol: string
    description?: string
    image_url?: string
  }
}

export interface Withdrawal {
  id: string
  coin_id: string
  destination_wallet: string
  amount: string
  status: 'pending' | 'completed' | 'failed'
  telegram_message_id: number | null
  created_at: string
  completed_at: string | null
  transaction_signature?: string
}

export interface VerificationCode {
  code: string
  coin_id: string
  telegram_username: string
  expires_at: string
}
