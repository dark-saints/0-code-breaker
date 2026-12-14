require('dotenv').config();
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const readline = require('readline');
const config = require('./config');
const { initDB } = require('./src/database/db');
const { loadCommands } = require('./src/core/loader');
const { handleMessage } = require('./src/handlers/message');
const { handleEvents } = require('./src/handlers/events');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (q) => new Promise((res) => rl.question(q, res));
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

  // PAIRING CODE FLOW - Works for you and anyone else who deploys this bot
  if (!sock.authState.creds.registered) {
    console.log('\n╔════════════════════════════════════╗');
    console.log('║  𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ - LINK WHATSAPP  ║');
    console.log('╚════════════════════════════════════╝\n');
    const useQR = (await question('Use QR instead of Pairing Code? (y/N): ')).toLowerCase() === 'y';
    if (!useQR) {
      let phone = process.env.PHONE_NUMBER || process.env.OWNER_NUMBER || '';
      if (!phone) phone = await question('Enter your WhatsApp number with country code (e.g 254794648028): ');
      phone = phone.replace(/[^0-9]/g, '');
      console.log('\n> Generating your pairing code... Wait 5 seconds...\n');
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
    } else {
      const QR = require('qrcode-terminal');
      sock.ev.on('connection.update', ({ qr }) => { if (qr) QR.generate(qr, { small: true }); });
    }
  }

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const reason = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = reason !== DisconnectReason.loggedOut;
      console.log('[CONN] Closed, reconnecting:', shouldReconnect);
      if (shouldReconnect) startBot();
      else console.log('[CONN] Logged out. Delete session/ folder and restart to get new pairing code.');
    }
    if (connection === 'open') {
      console.log(`\n✅ ${config.botName} ONLINE`);
      console.log(`👑 Owner: ${config.ownerNumber || 'Not set in .env'}`);
      console.log(`🔑 Prefix: ${config.prefix}`);
      console.log(`💬 Send .menu to bot to test\n`);
      try { rl.close(); } catch {}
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
