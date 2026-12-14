require('dotenv').config();
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const readline = require('readline');
const config = require('./config');
const { initDB } = require('./src/database/db');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (q) => new Promise((res) => rl.question(q, res));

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

  if (!sock.authState.creds.registered) {
    const useQR = (await question('Use QR instead of Pairing Code? (y/N): ')).toLowerCase() === 'y';
    if (!useQR) {
      let phone = process.env.OWNER_NUMBER || await question('Enter WhatsApp number with country code (e.g 254794648028): ');
      phone = phone.replace(/[^0-9]/g, '');
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(phone);
          console.log(`\n╔══════════════════════════╗\n║  PAIRING CODE: ${code}  ║\n╚══════════════════════════╝\n`);
        } catch (e) { console.log('[PAIR] Failed:', e.message); }
      }, 2000);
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
      else console.log('[CONN] Logged out. Delete session/ folder and restart.');
    }
    if (connection === 'open') {
      console.log(`\n✅ ${config.botName} ONLINE`);
      console.log(`👑 Owner: ${config.ownerNumber || 'Not set in .env'}`);
      console.log(`🔑 Prefix: ${config.prefix}\n`);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m?.message || m.key.fromMe) return;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
    if (!text) return;
    console.log(`[MSG] ${m.key.remoteJid}: ${text.slice(0, 80)}`);
    if (text.trim() === `${config.prefix}ping`) {
      await sock.sendMessage(m.key.remoteJid, { text: `┌─── 𓈆 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ ───┐\n│ > PONG_ ⚡\n└──────────────────┘` }, { quoted: m });
    }
  });
}

startBot();
