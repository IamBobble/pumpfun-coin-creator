#!/usr/bin/env node

const crypto = require('crypto');

// Generate FEE_WALLET_ENCRYPTION_KEY (32-byte hex)
const encryptionKey = crypto.randomBytes(32).toString('hex');

// Generate JWT_SECRET
const jwtSecret = crypto.randomBytes(32).toString('hex');

console.log('\n🔐 Security Keys Generated\n');
console.log('Add these to your .env.local file:\n');
console.log('-----------------------------------');
console.log(`FEE_WALLET_ENCRYPTION_KEY=${encryptionKey}`);
console.log(`JWT_SECRET=${jwtSecret}`);
console.log('-----------------------------------\n');
console.log('Keep these keys secure and never commit them to version control.');
console.log('Each key is 64 hexadecimal characters (32 bytes).\n');
