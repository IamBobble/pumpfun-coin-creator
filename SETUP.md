# Step-by-Step Setup Guide

## Overview

This guide will walk you through setting up the Pump.fun Coin Creator platform on your local machine.

## Phase 1: Local Development Setup (10-15 minutes)

### Step 1: Generate Security Keys

```bash
cd pumpfun-coin-creator
npm run generate-keys
```

You'll see output like:
```
FEE_WALLET_ENCRYPTION_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d
JWT_SECRET=x9y8z7a6b5c4d3e2f1g0h9i8j7k6l5m4n3o2p1q0r9s8t7u6v5w4x3y2z1a
```

### Step 2: Create .env.local File

Create a new file called `.env.local` in the project root:

```bash
touch .env.local
```

Copy these contents and replace with your values:

```env
# Solana - Start with devnet for testing
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
SOLANA_RPC_URL_SERVER=https://api.devnet.solana.com

# Supabase - Leave empty for now, will configure in Phase 2
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Telegram - Leave empty for now, will configure in Phase 3
TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=

# Security - Paste your generated keys here
FEE_WALLET_ENCRYPTION_KEY=your_generated_key_here
JWT_SECRET=your_generated_secret_here
```

### Step 3: Install Dependencies

```bash
npm install
```

This should complete without errors. Ignore the security warnings for now.

### Step 4: Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000 in your browser. You should see the landing page.

## Phase 2: Set Up Supabase Database (5-10 minutes)

### Step 1: Create Supabase Project

1. Go to https://supabase.com
2. Sign up or log in
3. Click "New Project"
4. Choose your region
5. Create a strong password
6. Wait for the project to initialize

### Step 2: Get Your Credentials

In your Supabase dashboard:
1. Go to Project Settings > API
2. Copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret → `SUPABASE_SERVICE_ROLE_KEY`

3. Update your `.env.local` file with these values

### Step 3: Run Database Migrations

1. In Supabase dashboard, go to SQL Editor
2. Click "New Query"
3. Open the file `supabase/migrations/001_initial_schema.sql`
4. Copy all the SQL code and paste it into the Supabase SQL editor
5. Click "Run"

You should see output: "Success. No rows returned"

### Step 4: Verify Tables

In Supabase, go to Table Editor. You should see:
- coins
- withdrawals
- verification_codes

## Phase 3: Set Up Telegram Bot (5 minutes)

### Step 1: Create Telegram Bot

1. Open Telegram and search for "@BotFather"
2. Send `/start` and then `/newbot`
3. Choose a name (e.g., "PumpCreator Test Bot")
4. Choose a username (e.g., "pumpcreatortestbot")
5. Copy the bot token you receive

### Step 2: Update Environment

Add to your `.env.local`:

```env
TELEGRAM_BOT_TOKEN=your_token_here
TELEGRAM_WEBHOOK_SECRET=your_random_secret_here
```

Example:
```env
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_WEBHOOK_SECRET=my_secret_webhook_key_123456
```

### Step 3: Test Bot Communication

Once your app is deployed (Phase 4), set the webhook:

```bash
curl -X POST https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook \
  -d url="https://yourdomain.com/api/telegram-webhook"
```

For local testing, you can skip this and use bot polling.

## Phase 4: Local Testing (10 minutes)

### Test 1: Create a Coin

1. Go to http://localhost:3000/create
2. Click "Connect Wallet" (uses placeholder wallet)
3. Fill out the form:
   - Name: "My Test Token"
   - Symbol: "TEST"
   - Description: "A test token"
   - Telegram Username: "@yourname"
   - Initial Buy: 0.01
4. Click "Create Token"

You should see a success message with:
- Token Mint address
- Fee Wallet address

### Test 2: Check Database

Go to Supabase > Table Editor > coins. You should see your created coin with:
- token_mint filled
- fee_wallet_pubkey filled
- fee_wallet_privkey (encrypted)
- telegram_username set
- telegram_verified = false

### Test 3: Test Telegram Bot (Local)

For local testing without deployment:

```bash
# Terminal 1: Keep dev server running
npm run dev

# Terminal 2: Test the webhook manually
curl -X POST http://localhost:3000/api/telegram-webhook \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "chat": {"id": 123456789},
      "from": {"id": 987654321, "username": "yourname"},
      "text": "/start"
    }
  }'
```

## Phase 5: Deployment to Production (15-20 minutes)

### Option A: Deploy Frontend to Vercel

1. Push your code to GitHub
2. Go to https://vercel.com
3. Click "New Project"
4. Connect your GitHub repository
5. Configure environment variables:
   - Add all variables from `.env.local`
6. Deploy

### Option B: Deploy Bot to Railway

1. Create account at https://railway.app
2. Create new project
3. Connect GitHub repo
4. Add environment variables
5. Set start command: `npm run start`
6. Deploy

After deployment, update Telegram webhook:

```bash
curl -X POST https://api.telegram.org/bot<TOKEN>/setWebhook \
  -d url="https://your-deployed-app.com/api/telegram-webhook"
```

## Troubleshooting

### Issue: "Cannot find module '@solana/web3.js'"
**Solution:** Run `npm install` again and delete `node_modules` folder if needed

### Issue: "Supabase connection failed"
**Solution:**
- Double-check NEXT_PUBLIC_SUPABASE_URL and keys in `.env.local`
- Make sure you ran the database migrations
- Restart dev server after changing `.env.local`

### Issue: "JWT_SECRET not configured"
**Solution:** Run `npm run generate-keys` and add to `.env.local`

### Issue: Telegram bot not responding
**Solution:**
- For local: Test with curl POST requests to /api/telegram-webhook
- For production: Make sure webhook URL is publicly accessible
- Check bot token is correct

## Next Steps

### 1. Integrate Wallet Adapter (Recommended)
Currently uses placeholder wallet. To use real wallets:

```bash
npm install @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets
```

Then update `app/create/page.tsx` to use real wallet connection.

### 2. Implement Pump.fun SDK
When pump.fun releases official fee split API:

```bash
npm install pumpdotfun-sdk
```

Update `app/api/create-coin/route.ts` to use the SDK.

### 3. Add Image Upload
Implement IPFS/Arweave upload:

```bash
npm install nft.storage  # or use Arweave
```

### 4. Set Up Analytics
Add tracking to understand user behavior:

```bash
npm install @vercel/analytics @vercel/web-vitals
```

## Useful Commands

```bash
# Development
npm run dev              # Start dev server

# Building
npm run build            # Build for production
npm run start            # Start production server

# Utilities
npm run generate-keys    # Generate security keys
npm run lint             # Run ESLint

# Database (from Supabase CLI)
supabase db push         # Push migrations to database
supabase db pull         # Pull schema from database
```

## File Structure Reminder

```
pumpfun-coin-creator/
├── .env.local              ← Create this with your config
├── app/
│   ├── api/                ← API routes
│   ├── create/             ← Coin creation page
│   ├── dashboard/          ← User dashboard
│   └── page.tsx            ← Landing page
├── components/
│   └── CoinForm.tsx        ← Coin form component
├── lib/
│   ├── solana.ts           ← Solana helpers
│   ├── database.ts         ← Supabase client
│   ├── encryption.ts       ← Key encryption
│   └── telegram.ts         ← Bot helpers
├── scripts/
│   └── generate-keys.js    ← Key generation
├── supabase/
│   └── migrations/         ← Database schema
├── package.json
├── README.md
└── SETUP.md               ← You are here
```

## Security Reminder

🔒 **IMPORTANT:**
- Never commit `.env.local` to git
- Keep encryption keys secret
- Use strong passwords for Supabase
- Enable 2FA on all accounts
- Regularly rotate JWT secrets in production

## Questions?

Refer to:
- README.md for architecture overview
- Plan file at `.claude/plans/abundant-snuggling-quasar.md`
- Code comments in implementation files

Good luck! 🚀
