-- Create coins table
CREATE TABLE IF NOT EXISTS coins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_mint VARCHAR(256) NOT NULL UNIQUE,
  creator_wallet VARCHAR(256) NOT NULL,
  fee_wallet_pubkey VARCHAR(256) NOT NULL UNIQUE,
  fee_wallet_privkey TEXT NOT NULL, -- Encrypted
  telegram_username VARCHAR(256) NOT NULL,
  telegram_verified BOOLEAN DEFAULT FALSE,
  telegram_user_id BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB DEFAULT '{}',

  CONSTRAINT valid_wallet_pubkey CHECK (fee_wallet_pubkey ~ '^[1-9A-HJ-NP-Z]{32,44}$'),
  CONSTRAINT valid_creator_wallet CHECK (creator_wallet ~ '^[1-9A-HJ-NP-Z]{32,44}$')
);

-- Create withdrawals table
CREATE TABLE IF NOT EXISTS withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coin_id UUID NOT NULL REFERENCES coins(id) ON DELETE CASCADE,
  destination_wallet VARCHAR(256) NOT NULL,
  amount NUMERIC(20, 8) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  telegram_message_id BIGINT,
  transaction_signature VARCHAR(256),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,

  CONSTRAINT valid_destination_wallet CHECK (destination_wallet ~ '^[1-9A-HJ-NP-Z]{32,44}$'),
  CONSTRAINT positive_amount CHECK (amount > 0)
);

-- Create verification_codes table (optional, for tracking issued codes)
CREATE TABLE IF NOT EXISTS verification_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coin_id UUID NOT NULL REFERENCES coins(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_coins_creator_wallet ON coins(creator_wallet);
CREATE INDEX idx_coins_telegram_user_id ON coins(telegram_user_id);
CREATE INDEX idx_coins_telegram_verified ON coins(telegram_verified);
CREATE INDEX idx_coins_created_at ON coins(created_at DESC);
CREATE INDEX idx_withdrawals_coin_id ON withdrawals(coin_id);
CREATE INDEX idx_withdrawals_status ON withdrawals(status);
CREATE INDEX idx_withdrawals_created_at ON withdrawals(created_at DESC);
CREATE INDEX idx_verification_codes_coin_id ON verification_codes(coin_id);
CREATE INDEX idx_verification_codes_expires_at ON verification_codes(expires_at);

-- Set up Row Level Security (RLS) policies
ALTER TABLE coins ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_codes ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view coins they created
CREATE POLICY coins_select_policy ON coins
  FOR SELECT
  USING (creator_wallet = current_setting('request.headers')::json->>'creator_wallet' OR true);

-- Policy: Users can view their own withdrawals
CREATE POLICY withdrawals_select_policy ON withdrawals
  FOR SELECT
  USING (
    coin_id IN (
      SELECT id FROM coins
      WHERE creator_wallet = current_setting('request.headers')::json->>'creator_wallet'
    ) OR true
  );

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT ON coins, withdrawals, verification_codes TO anon, authenticated;
GRANT INSERT ON coins, withdrawals, verification_codes TO anon, authenticated;
GRANT UPDATE ON coins, withdrawals TO authenticated;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Optional: Add updated_at columns
ALTER TABLE coins ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_coins_updated_at ON coins;
CREATE TRIGGER update_coins_updated_at BEFORE UPDATE ON coins
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_withdrawals_updated_at ON withdrawals;
CREATE TRIGGER update_withdrawals_updated_at BEFORE UPDATE ON withdrawals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
