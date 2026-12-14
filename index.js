require('dotenv').config();
const config = require('./config');
const { initDB } = require('./src/database/db');
const { loadCommands } = require('./src/core/loader');
const { handleMessage } = require('./src/handlers/message');
const { handleEvents } = require('./src/handlers/events');
const { createSocket, requestPairingCode, DisconnectReason } = require('./src/auth/auth');

let commands = loadCommands();
let sock = null;
let isStarting = false;
let pairingRequested = false;

async function startBot() {
  // GUARD: NEVER start 2 sockets at same time - this killed old codes
  if (isStarting) {
    console.log('[BOT] Already starting, ignoring duplicate start...');
    return;
  }
  isStarting = true;

  try {
    await initDB();
    console.log(`[BOT] Starting ${config.botName}...`);
    console.log(`[BOT] BOT_NUMBER: ${config.botNumber || 'NOT SET'}`);

    const result = await createSocket({
      sessionPath: config.sessionPath,
      onConnectionUpdate: async (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === 'close') {
          const code = lastDisconnect?.error?.output?.statusCode;
          console.log(`[CONN] Closed. Code: ${code}`);

          // If NOT paired yet, DO NOT restart - wait for user to enter code
          if (!sock?.authState?.creds?.registered) {
            console.log('[CONN] Not paired yet. NOT restarting. Enter pairing code.');
            isStarting = false;
            return;
          }

          // If logged out, need fresh pairing - do NOT auto-loop
          if (code === DisconnectReason.loggedOut) {
            console.log('[CONN] ❌ Logged out. Delete session/ folder in Katabump File Manager, then restart ONCE to get new code.');
            isStarting = false;
            return;
          }

          // Temporary disconnect AFTER paired - safe reconnect ONCE
          console.log('[CONN] Temporary disconnect, reconnecting in 5s...');
          isStarting = false;
          setTimeout(() => { sock = null; startBot(); }, 5000);
        }

        if (connection === 'open') {
          // ONLY SUCCESS MESSAGE THAT MATTERS - reached authenticated open state
          console.log('\n╔════════════════════════════════════╗');
          console.log(`║  ✅ ${config.botName} ONLINE  ║`);
          console.log(`║  Paired: ${config.botNumber}  ║`);
          console.log('║  Session saved - restart will restore ║');
          console.log('╚════════════════════════════════════╝\n');
          isStarting = false;
        }

        if (connection === 'connecting') {
          console.log('[CONN] Connecting to WhatsApp...');
        }
      }
    });

    sock = result.sock;
    handleEvents(sock);

    // PAIRING: Only if NOT registered, only ONCE
    if (!sock.authState.creds.registered) {
      if (!pairingRequested) {
        pairingRequested = true;
        console.log('[PAIR] Not registered. Will request pairing code...');
        await requestPairingCode(sock, config.botNumber);
      } else {
        console.log('[PAIR] Pairing already requested, waiting for you to enter code. Do NOT restart.');
      }
    } else {
      console.log('[AUTH] Session restored - no pairing needed.');
    }

    sock.ev.on('messages.upsert', async ({ messages }) => {
      for (const m of messages) {
        try { await handleMessage(sock, m, commands); }
        catch (e) { console.log('[HANDLER]', e.message); }
      }
    });

  } catch (e) {
    console.log('[BOT] ❌ Start failed:', e.message);
    console.log(e);
    isStarting = false;
  }
}

startBot();
