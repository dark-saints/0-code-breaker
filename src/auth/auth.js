// CODE BREAKER - Clean Auth Module
// Based on Baileys official API, NOT Knightbot copy
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  makeCacheableSignalKeyStore,
  fetchLatestBaileysVersion,
  DisconnectReason
} = require('@whiskeysockets/baileys');

// 1. PHONE VALIDATION - digits only, no +, no spaces
function validatePhone(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/[^0-9]/g, '');
  // Must be international: 10-15 digits, must start with country code
  // e.g 2547xxxxxxx, 23480xxxxxxx, 91xxxxxxxxxx
  if (cleaned.length < 10 || cleaned.length > 15) return null;
  return cleaned;
}

// 2. ENSURE SESSION DIR EXISTS + WRITABLE
function ensureSessionDir(sessionPath) {
  if (!fs.existsSync(sessionPath)) {
    fs.mkdirSync(sessionPath, { recursive: true });
    console.log(`[AUTH] Created session dir: ${sessionPath}`);
  }
  // Test writable
  try {
    fs.accessSync(sessionPath, fs.constants.W_OK);
  } catch (e) {
    console.error(`[AUTH] ❌ Session dir NOT writable: ${sessionPath}`, e.message);
    throw e;
  }
  return sessionPath;
}

// 3. CREATE ONE SOCKET ONLY
async function createSocket({ sessionPath, onCredsUpdate, onConnectionUpdate, onMessage }) {
  ensureSessionDir(sessionPath);

  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
  const { version, isLatest } = await fetchLatestBaileysVersion();
  console.log(`[AUTH] Baileys WA version: ${version.join('.')} | Latest: ${isLatest}`);
  console.log(`[AUTH] Registered? ${state.creds.registered ? 'YES - will restore session' : 'NO - needs pairing'}`);

  // CRITICAL FIX: Cacheable Key Store - Knightbot does this, old CODE BREAKER didn't
  const sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      // This is the missing piece that made codes invalid
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
    },
    logger: pino({ level: 'info' }), // NOT silent - we need real errors
    printQRInTerminal: false,
    browser: ['CODE BREAKER', 'Chrome', '1.0.0'],
    markOnlineOnConnect: true,
    syncFullHistory: false,
    generateHighQualityLinkPreview: true,
    // Prevent Baileys from closing on idle
    keepAliveIntervalMs: 30000
  });

  sock.ev.on('creds.update', async () => {
    await saveCreds();
    if (onCredsUpdate) onCredsUpdate();
  });

  if (onConnectionUpdate) sock.ev.on('connection.update', onConnectionUpdate);
  if (onMessage) sock.ev.on('messages.upsert', onMessage);

  return { sock, state, saveCreds };
}

// 4. PAIRING - ONE REQUEST, ONE SOCKET, WITH REAL ERROR LOG
let pairingInProgress = false;
async function requestPairingCode(sock, phone) {
  if (pairingInProgress) {
    console.log('[PAIR] Already requesting, wait...');
    return null;
  }
  const validPhone = validatePhone(phone);
  if (!validPhone) {
    console.log(`[PAIR] ❌ INVALID PHONE: "${phone}"`);
    console.log('[PAIR] Set in Katabump Env: BOT_NUMBER=254782944849 (digits only, no +)');
    return null;
  }

  pairingInProgress = true;
  console.log(`[PAIR] Requesting code for ${validPhone} on THIS socket only...`);
  try {
    // Baileys requires socket to be alive. Small delay lets socket connect to WA servers.
    await new Promise(r => setTimeout(r, 5000));
    const code = await sock.requestPairingCode(validPhone);
    console.log('╔════════════════════════════════════╗');
    console.log(`║  YOUR PAIRING CODE: ${code}  ║`);
    console.log('║  DO NOT RESTART - ENTER NOW        ║');
    console.log('╚════════════════════════════════════╝');
    return code;
  } catch (e) {
    // REAL ERROR, NOT HIDDEN
    console.log('[PAIR] ❌ FAILED:', e.message);
    console.log('[PAIR] Full error:', e);
    console.log('[PAIR] Fix: Delete session/ folder, check BOT_NUMBER, restart ONCE');
    return null;
  } finally {
    // Allow retry after 30s, but NOT spam
    setTimeout(() => { pairingInProgress = false; }, 30000);
  }
}

module.exports = {
  validatePhone,
  ensureSessionDir,
  createSocket,
  requestPairingCode,
  DisconnectReason
};
