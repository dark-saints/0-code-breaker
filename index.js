require('dotenv').config();
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const config = require('./config');
const { initDB } = require('./src/database/db');
const { loadCommands } = require('./src/core/loader');
const { handleMessage } = require('./src/handlers/message');
const { handleEvents } = require('./src/handlers/events');

let commands = loadCommands();

async function startBot() {
  await initDB();
  const { state, saveCreds } = await useMultiFileAuthState(`session/${config.sessionName}`);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: ['𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ', 'Chrome', '1.0.0'],
    markOnlineOnConnect: true
  });

  sock.ev.on('creds.update', saveCreds);
  handleEvents(sock);

  if (!sock.authState.creds.registered) {
    console.log('\n╔════════════════════════════════════╗');
    console.log('║  𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ - LINK WHATSAPP  ║');
    console.log('╚════════════════════════════════════╝\n');
    let phone = (process.env.PHONE_NUMBER || process.env.OWNER_NUMBER || '').replace(/[^0-9]/g, '');
    if (!phone) {
      console.log('[PAIR] Add in Katabump Env: PHONE_NUMBER=254794648028 then Restart');
      return;
    }
    console.log(`[PAIR] Generating code for ${phone}...`);
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(phone);
        console.log('╔════════════════════════════════════╗');
        console.log(`║  YOUR PAIRING CODE: ${code}  ║`);
        console.log('║  WhatsApp > Linked Devices >       ║');
        console.log('║  Link with phone number > Enter code║');
        console.log('╚════════════════════════════════════╝\n');
      } catch (e) { console.log('[PAIR] Failed, restart bot:', e.message); }
    }, 3000);
  }

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const reason = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = reason !== DisconnectReason.loggedOut;
      console.log('[CONN] Closed, reconnecting:', shouldReconnect);
      if (shouldReconnect) startBot();
      else console.log('[CONN] Logged out. Delete session/ folder and restart.');
    }
    if (connection === 'open') {
      console.log(`\n✅ ${config.botName} ONLINE`);
      console.log(`👑 Owner: ${config.ownerNumber || 'Not set'}`);
      console.log(`🔑 Prefix: ${config.prefix}\n`);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const m of messages) {
      try { await handleMessage(sock, m, commands); }
      catch (e) { console.log('[HANDLER]', e.message); }
    }
  });
}

startBot();
