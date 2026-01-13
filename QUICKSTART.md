# Quick Start (5 minutes)

## 1️⃣ Generate Keys

```bash
npm run generate-keys
```

Copy the output keys.

## 2️⃣ Create .env.local

```bash
touch .env.local
```

Add these to `.env.local`:

```env
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
SOLANA_RPC_URL_SERVER=https://api.devnet.solana.com

NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key

TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=

FEE_WALLET_ENCRYPTION_KEY=paste_from_above
JWT_SECRET=paste_from_above
```

> ⚠️ **For now**, leave Telegram empty. Get Supabase keys from https://supabase.com (create free project)

## 3️⃣ Install & Run

```bash
npm install
npm run dev
```

Visit http://localhost:3000

## 4️⃣ Set Up Database (5 min)

1. Create Supabase project at https://supabase.com
2. Go to **SQL Editor**
3. Copy file `supabase/migrations/001_initial_schema.sql`
4. Paste into SQL Editor and run
5. Copy your project keys to `.env.local`
6. Restart dev server (`npm run dev`)

## 5️⃣ Test It

1. Go to http://localhost:3000/create
2. Click "Connect Wallet"
3. Fill form:
   - Name: "Test"
   - Symbol: "TST"
   - Telegram: "@yourname"
4. Click "Create Token"
5. Check your Supabase **Table Editor** > **coins** - you should see it!

## 📱 Next: Add Telegram Bot (Optional)

1. Message @BotFather on Telegram
2. Send `/newbot`
3. Name it, get token
4. Add token to `.env.local`:
   ```env
   TELEGRAM_BOT_TOKEN=your_token_here
   TELEGRAM_WEBHOOK_SECRET=secret123
   ```
5. Restart dev server
6. Test bot with curl:
   ```bash
   curl -X POST http://localhost:3000/api/telegram-webhook \
     -H "Content-Type: application/json" \
     -d '{"message":{"chat":{"id":123},"from":{"id":456,"username":"yourname"},"text":"/start"}}'
   ```

## 🚀 Deploy

### Vercel (Frontend)
```bash
vercel deploy
```

### Set Telegram Webhook (After Vercel Deploy)
```bash
curl -X POST https://api.telegram.org/bot<TOKEN>/setWebhook \
  -d url="https://your-app.vercel.app/api/telegram-webhook"
```

## 📖 More Help

- **Full setup**: See `SETUP.md`
- **Project info**: See `PROJECT_STATUS.md`
- **Architecture**: See `README.md`

## 🎯 What Works Now

✅ Create coins with fee wallets
✅ Generate verification codes
✅ Check fee balances
✅ Telegram bot commands (local testing)
✅ Database storage
✅ Private key encryption

## ❌ Still Pending

⏳ Pump.fun SDK integration (waiting for official API docs)
⏳ Real wallet connection (Phantom/Solflare)
⏳ Image upload (IPFS/Arweave)

## 🆘 Troubleshooting

**"Can't find module"**
```bash
rm -rf node_modules package-lock.json
npm install
```

**"Supabase not connecting"**
- Check keys in `.env.local`
- Restart dev server

**"Database tables don't exist"**
- Run the SQL migration in Supabase SQL Editor

## That's it! 🎉

You now have a working coin creator with fee splitting. Customize and deploy!
