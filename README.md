# Pump.fun Coin Creator with Telegram Fee Claims

A web platform that allows users to create coins on pump.fun with creator fee splits directed to pre-generated wallets. Fee recipients claim their funds through a Telegram bot after verifying username ownership.

## Project Status

This is a working implementation in progress. Core features have been implemented:

- ✅ Next.js 14 frontend with Tailwind CSS
- ✅ Solana Web3.js integration
- ✅ API routes for coin creation and fee management
- ✅ Telegram bot with verification flow
- ✅ Encrypted private key storage
- ✅ Database schema with Supabase
- ⏳ Pump.fun SDK integration (pending official documentation)
- ⏳ Wallet connection UI (placeholder implementation)
- ⏳ Image upload to IPFS/Arweave

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Solana CLI (optional, for testing)
- Telegram bot token (create via @BotFather)
- Supabase project

### 1. Environment Setup

Copy the example environment file:

```bash
cp .env.example .env.local
```

Fill in your credentials:

```env
# Solana (devnet for testing)
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Telegram Bot
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_WEBHOOK_SECRET=your-webhook-secret

# Security (generate with: npm run generate-keys)
FEE_WALLET_ENCRYPTION_KEY=your-32-byte-hex-key
JWT_SECRET=your-jwt-secret
```

### 2. Generate Security Keys

```bash
npm run generate-keys
```

This will output:
- FEE_WALLET_ENCRYPTION_KEY (32-byte hex string for AES encryption)
- JWT_SECRET (random secret for JWT signing)

### 3. Set Up Supabase

1. Create a Supabase project at https://supabase.com
2. Go to SQL Editor and run the migration from `supabase/migrations/001_initial_schema.sql`
3. Copy your project URL and keys to `.env.local`

### 4. Configure Telegram Bot

1. Create a bot with @BotFather on Telegram
2. Get your bot token and add to `.env.local`
3. Set the webhook URL for your deployment:

```bash
curl -X POST https://api.telegram.org/bot<YOUR_TOKEN>/setWebhook \
  -d url="https://yourdomain.com/api/telegram-webhook"
```

### 5. Install Dependencies

```bash
npm install
```

### 6. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Project Structure

```
pumpfun-coin-creator/
├── app/
│   ├── api/
│   │   ├── create-coin/          # Token creation endpoint
│   │   ├── verify-telegram/      # JWT code generation
│   │   ├── fee-balance/          # Fee wallet balance query
│   │   └── telegram-webhook/     # Telegram bot webhook
│   ├── create/                   # Coin creation page
│   ├── dashboard/                # User dashboard
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   └── globals.css               # Global styles
├── components/
│   └── CoinForm.tsx              # Token creation form
├── lib/
│   ├── solana.ts                 # Solana helpers
│   ├── database.ts               # Supabase client & types
│   ├── encryption.ts             # Private key encryption
│   └── telegram.ts               # Telegram bot helpers
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql # Database schema
├── package.json                   # Dependencies
├── tsconfig.json                  # TypeScript config
├── next.config.js                # Next.js config
├── tailwind.config.ts            # Tailwind config
└── README.md                      # This file
```

## Key Features

### 1. Coin Creation
- Users connect Solana wallets
- Provide token metadata (name, symbol, description, image)
- Specify Telegram username for fee recipient
- System generates dedicated fee wallet
- Token created on pump.fun with fee split configuration

### 2. Telegram Verification
- Users receive JWT-based verification code
- Send `/verify <code>` to bot on Telegram
- Bot verifies Telegram username ownership
- Links Telegram user ID to coin record

### 3. Fee Claiming
- `/balance` - View accumulated fees per coin
- `/withdraw <wallet>` - Claim fees to any Solana wallet
- Bot handles transaction signing and confirmation
- All transactions recorded in database

### 4. Dashboard
- View all created coins
- Monitor fee accumulation
- Check Telegram verification status
- Recent withdrawal history

## API Endpoints

### POST /api/create-coin
Creates a new coin and generates fee wallet.

**Request:**
```json
{
  "name": "My Token",
  "symbol": "MT",
  "description": "Token description",
  "imageUrl": "ipfs://...",
  "telegramUsername": "@username",
  "creatorWallet": "...",
  "initialBuy": "0.01"
}
```

**Response:**
```json
{
  "success": true,
  "coin": { ... },
  "tokenMint": "...",
  "feeWallet": "...",
  "message": "..."
}
```

### POST /api/verify-telegram
Generates JWT verification code.

**Request:**
```json
{
  "coinId": "uuid",
  "telegramUsername": "@username"
}
```

**Response:**
```json
{
  "success": true,
  "verificationCode": "jwt-token",
  "expiresIn": 600
}
```

### GET /api/fee-balance
Gets balance of a fee wallet.

**Query Parameters:**
- `feeWallet`: Fee wallet address
- `coinId`: (optional) Coin ID for additional details

**Response:**
```json
{
  "success": true,
  "feeWallet": "...",
  "balanceSOL": 1.5,
  "balanceLamports": 1500000000,
  "coinDetails": { ... }
}
```

### POST /api/telegram-webhook
Telegram bot webhook endpoint.

**Supported Commands:**
- `/start` - Show welcome message
- `/verify <code>` - Verify Telegram username
- `/balance` - Show accumulated fees
- `/withdraw <wallet>` - Withdraw fees
- `/status` - Show verification status
- `/help` - Show help message

## Security Considerations

1. **Private Key Encryption**: Fee wallet private keys are encrypted using NaCl secretbox before storage
2. **JWT Verification**: Verification codes are signed JWTs with 10-minute expiration
3. **Database RLS**: Row-level security policies restrict access to user's own data
4. **API Validation**: All inputs validated on server-side
5. **Telegram Signature Verification**: (TODO) Implement signature verification for webhook

## Known Limitations

1. **Pump.fun SDK**: Fee split API details pending official documentation
   - Current implementation creates token without explicit fee split configuration
   - Users may need to configure fee splits manually via pump.fun web UI

2. **Wallet Connection**: Placeholder implementation
   - Integrate with `@solana/wallet-adapter-react` for production

3. **Image Upload**: Not implemented
   - Need to integrate with IPFS or Arweave

4. **Database Auth**: Simple implementation
   - Consider adding proper authentication system

## Deployment

### Vercel (Frontend)

```bash
vercel deploy
```

Set environment variables in Vercel dashboard.

### Railway/Render (Telegram Bot)

The Telegram bot runs as part of the Next.js app via webhook. No separate deployment needed.

## Testing

### 1. Test Coin Creation
```bash
curl -X POST http://localhost:3000/api/create-coin \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Token",
    "symbol": "TEST",
    "description": "Test token",
    "telegramUsername": "@yourname",
    "creatorWallet": "...",
    "initialBuy": "0.01"
  }'
```

### 2. Test Verification Code
```bash
curl -X POST http://localhost:3000/api/verify-telegram \
  -H "Content-Type: application/json" \
  -d '{
    "coinId": "uuid",
    "telegramUsername": "@yourname"
  }'
```

### 3. Test Fee Balance
```bash
curl "http://localhost:3000/api/fee-balance?feeWallet=..."
```

## Future Enhancements

- [ ] Implement wallet adapter for Phantom/Solflare
- [ ] Add image upload to IPFS/Arweave
- [ ] Integrate official pump.fun SDK fee split API
- [ ] Add authentication system
- [ ] Implement fee analytics and charts
- [ ] Add Discord bot alternative
- [ ] Multi-signature wallet for fee withdrawals
- [ ] Mobile app for easier access
- [ ] Email notifications for fee accumulation

## Troubleshooting

### "FEE_WALLET_ENCRYPTION_KEY not configured"
Run `npm run generate-keys` and add the key to `.env.local`

### "Supabase connection failed"
Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in `.env.local`

### "Telegram bot not responding"
1. Verify bot token in `.env.local`
2. Check webhook URL is publicly accessible
3. Verify webhook secret in Telegram settings

## Contributing

This is an educational project. Feel free to fork and modify for your needs.

## License

MIT

## Support

For issues and questions, please refer to the documentation at the project root or check the plan file: `.claude/plans/abundant-snuggling-quasar.md`
