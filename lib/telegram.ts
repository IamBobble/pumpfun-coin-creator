import TelegramBot from 'node-telegram-bot-api'

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || ''

if (!TELEGRAM_BOT_TOKEN) {
  console.warn('TELEGRAM_BOT_TOKEN not set - bot will not work')
}

let botInstance: TelegramBot | null = null

export function getBotInstance(): TelegramBot {
  if (!botInstance) {
    if (!TELEGRAM_BOT_TOKEN) {
      throw new Error('TELEGRAM_BOT_TOKEN not configured')
    }
    botInstance = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: false })
  }
  return botInstance
}

export interface BotMessage {
  chat_id: number | string
  text: string
  parse_mode?: 'HTML' | 'MarkdownV2' | 'Markdown'
}

export async function sendMessage(
  chatId: number | string,
  text: string,
  parseMode: 'HTML' | 'MarkdownV2' | 'Markdown' = 'HTML'
): Promise<TelegramBot.Message> {
  const bot = getBotInstance()
  return bot.sendMessage(chatId, text, { parse_mode: parseMode })
}

export async function answerCallbackQuery(
  queryId: string,
  text: string,
  showAlert: boolean = false
): Promise<boolean> {
  const bot = getBotInstance()
  return bot.answerCallbackQuery(queryId, { text, show_alert: showAlert })
}

export function createKeyboard(buttons: string[][]): TelegramBot.InlineKeyboardMarkup {
  return {
    inline_keyboard: buttons.map((row) =>
      row.map((text) => ({
        text,
        callback_data: text,
      }))
    ),
  }
}

export function formatBalance(balanceSOL: number): string {
  return `💰 Balance: ${balanceSOL.toFixed(4)} SOL`
}

export function formatTransaction(
  signature: string,
  network: 'devnet' | 'testnet' | 'mainnet-beta' = 'devnet'
): string {
  const explorerBase = {
    devnet: 'https://explorer.solana.com',
    testnet: 'https://explorer.solana.com',
    'mainnet-beta': 'https://solscan.io',
  }[network]

  return `<a href="${explorerBase}/tx/${signature}?cluster=${network}">View on Explorer</a>`
}

export const BOT_COMMANDS = {
  START: '/start',
  VERIFY: '/verify',
  BALANCE: '/balance',
  WITHDRAW: '/withdraw',
  HELP: '/help',
  STATUS: '/status',
}

export const BOT_MESSAGES = {
  WELCOME: `Welcome to PumpCreator Bot! 🚀

Commands:
${BOT_COMMANDS.VERIFY} <code> - Verify your Telegram username
${BOT_COMMANDS.BALANCE} - Check your fee balance
${BOT_COMMANDS.WITHDRAW} <wallet> - Withdraw fees to a Solana wallet
${BOT_COMMANDS.STATUS} - Check verification status
${BOT_COMMANDS.HELP} - Show this help message`,

  INVALID_CODE: 'Invalid or expired verification code. Please try again.',
  VERIFIED: 'Your Telegram username has been verified! ✅',
  ALREADY_VERIFIED:
    'Your Telegram username is already verified. Use /withdraw to claim fees.',
  NOT_VERIFIED:
    'Please verify your Telegram username first using /verify <code>',
  INVALID_ADDRESS: 'Invalid Solana wallet address.',
  WITHDRAWAL_INITIATED: 'Withdrawal initiated... ⏳',
  WITHDRAWAL_SUCCESS: 'Withdrawal successful! ✅',
  WITHDRAWAL_FAILED: 'Withdrawal failed. Please try again later.',
}
