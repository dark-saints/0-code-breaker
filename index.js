/**
 * 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ - A WhatsApp Bot
 * Based on Knightbot-MD — (c) 2024 Professor · MIT License
 * Rebranded & enhanced for 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ
 * 
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the MIT License.
 * 
 * Credits:
 * - Baileys Library by @adiwajshing
 * - Pair Code implementation inspired by TechGod143 & DGXEON
 */
require('./settings')
const { Boom } = require('@hapi/boom')
const fs = require('fs')
const chalk = require('chalk')
const FileType = require('file-type')
const path = require('path')
const axios = require('axios')
const { handleMessages, handleGroupParticipantUpdate, handleStatus } = require('./main');
const PhoneNumber = require('awesome-phonenumber')
const { imageToWebp, videoToWebp, writeExifImg, writeExifVid } = require('./lib/exif')
const { smsg, isUrl, generateMessageTag, getBuffer, getSizeMedia, fetch, await, sleep, reSize } = require('./lib/myfunc')
const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    generateForwardMessageContent,
    prepareWAMessageMedia,
    generateWAMessageFromContent,
    generateMessageID,
    downloadContentFromMessage,
    jidDecode,
    proto,
    jidNormalizedUser,
    makeCacheableSignalKeyStore,
    delay
} = require("@whiskeysockets/baileys")
const NodeCache = require("node-cache")
const qrcodeTerminal = require('qrcode-terminal')
// Using a lightweight persisted store instead of makeInMemoryStore (compat across versions)
const pino = require("pino")
const readline = require("readline")
const { parsePhoneNumber } = require("libphonenumber-js")
const { PHONENUMBER_MCC } = require('@whiskeysockets/baileys/lib/Utils/generics')
const { rmSync, existsSync } = require('fs')
const { join } = require('path')

// Import lightweight store
const store = require('./lib/lightweight_store')
const { loadSessionFromEnv, startAutoBio, stopAutoBio, applyPresence } = require('./commands/system');
const BRAND_CFG = require('./lib/brand');
const { formatReplyContent } = require('./lib/replyFormat');
const {
    listNumberSessionDirs,
    listExpiredPairingSessionDirs,
    listPersistedSessionDirs,
    removeSessionDirectory,
    createPairingRateLimiter
} = require('./lib/pairingSessions');
const { createMessageDeduper } = require('./lib/messageDeduper');
const {
    getMessageCommandName,
    isSessionCommandEnabled
} = require('./lib/sessionCommands');
const { getPrefix } = require('./lib/prefix');

// Initialize store
store.readFromFile()
const settings = require('./settings')
setInterval(() => store.writeToFile(), settings.storeWriteInterval || 10000)

// Memory optimization - Force garbage collection if available
setInterval(() => {
    if (global.gc) {
        global.gc()
        console.log('🧹 Garbage collection completed')
    }
}, 60_000) // every 1 minute

// Memory monitoring - Restart if RAM gets too high
setInterval(() => {
    const used = process.memoryUsage().rss / 1024 / 1024
    if (used > 400) {
        console.log('⚠️ RAM too high (>400MB), restarting bot...')
        process.exit(1) // Panel will auto-restart
    }
}, 30_000) // check every 30 seconds

let phoneNumber = process.env.PAIRING_NUMBER || process.env.OWNER_NUMBER || ""
let owner = JSON.parse(fs.readFileSync('./data/owner.json'))

global.botname = settings.botNamePlain
global.themeemoji = '•'
const pairingCode = process.argv.includes("--pairing-code")
const useMobile = process.argv.includes("--mobile")

// Only create readline interface if we're in an interactive environment
const rl = process.stdin.isTTY ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null
const question = (text) => {
    if (rl) {
        return new Promise((resolve) => rl.question(text, resolve))
    } else {
        // In non-interactive environment, use ownerNumber from settings
        return Promise.resolve(settings.ownerNumber || phoneNumber)
    }
}

// ── Built-in pairing website (uses the same WhatsApp socket as the bot) ──
const sessionSockets = new Map(); // session directory -> connected socket
const pairingRequests = new Map(); // number -> in-flight request
const reconnectingSessions = new Set();
const SESSIONS_DIR = path.resolve(process.env.SESSION_STORE_PATH || path.join(process.cwd(), 'sessions'));
const MAX_SESSIONS_PER_NUMBER = 3;
const allowPairingAttempt = createPairingRateLimiter();
const isFirstSessionMessage = createMessageDeduper();
const isFirstSessionGroupEvent = createMessageDeduper({ ttlMs: 10_000, maxEntries: 1_000 });
if (!fs.existsSync(SESSIONS_DIR)) fs.mkdirSync(SESSIONS_DIR, { recursive: true });

function getAccountId(sock) {
    const rawAccountId = sock.user?.id || sock.authState?.creds?.me?.id || '';
    return String(rawAccountId).split(':')[0].split('@')[0];
}

function isFirstSessionDelivery(sock, message) {
    const commandName = getMessageCommandName(message, getPrefix());
    if (commandName === 'sessioncmd') return true;
    if (commandName && !isSessionCommandEnabled(sock.sessionDir, commandName)) return false;

    const chatId = message.key?.remoteJid;
    const messageId = message.key?.id;
    return isFirstSessionMessage(sock.sessionDir || getAccountId(sock), chatId, messageId);
}

const pairingPage = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#090b12">
<meta name="description" content="Securely link your WhatsApp device with 0% Code Breaker.">
<title>Link WhatsApp · 0% Code Breaker</title>
<style>
:root{color-scheme:dark;--bg:#090b12;--panel:#111522;--muted:#9aa4b8;--text:#f6f7fb;--line:#252c3d;--accent:#8b7cff;--mint:#67e8c2}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;padding:32px 20px;display:grid;place-items:center;overflow-x:hidden;background:radial-gradient(ellipse at 12% 8%,#34236870,transparent 34%),radial-gradient(ellipse at 88% 90%,#0b80684a,transparent 32%),var(--bg);font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--text)}
body:before{content:"";position:fixed;inset:0;pointer-events:none;opacity:.17;background-image:linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px);background-size:54px 54px;mask-image:linear-gradient(to bottom,black,transparent 80%)}
.layout{position:relative;width:min(100%,960px);display:grid;grid-template-columns:1fr 420px;gap:64px;align-items:center}
.intro{padding:20px 0}
.brand{display:inline-flex;align-items:center;gap:10px;color:#d8d5ff;font-size:12px;font-weight:750;letter-spacing:.16em;text-transform:uppercase}
.brand-mark{width:34px;height:34px;display:grid;place-items:center;border:1px solid #8b7cff70;border-radius:11px;background:#8b7cff1c;font-size:17px}
.eyebrow{margin:44px 0 14px;color:var(--mint);font-size:12px;font-weight:750;letter-spacing:.14em;text-transform:uppercase}
h1{max-width:520px;margin:0;font-size:clamp(36px,5vw,58px);line-height:1.04;letter-spacing:-.055em}
.gradient{background:linear-gradient(100deg,#a99fff 10%,#72ead0 92%);-webkit-background-clip:text;background-clip:text;color:transparent}
.lead{max-width:440px;margin:20px 0 0;color:var(--muted);font-size:16px;line-height:1.75}
.trust{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.trust span{padding:9px 12px;border:1px solid #ffffff12;border-radius:999px;background:#ffffff08;color:#c3cad8;font-size:12px}
.card{padding:30px;border:1px solid #ffffff18;border-radius:24px;background:linear-gradient(145deg,#171b2aee,#10131dee);box-shadow:0 28px 90px #0008,0 0 60px #7968ff14;backdrop-filter:blur(16px);animation:rise .65s cubic-bezier(.2,.75,.25,1) both}
.card-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:25px}
.card-head h2{margin:0;font-size:19px;letter-spacing:-.02em}
.secure{display:inline-flex;align-items:center;gap:6px;padding:7px 9px;border:1px solid #67e8c22b;border-radius:999px;background:#67e8c20e;color:#8af0d2;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.secure:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--mint);box-shadow:0 0 12px var(--mint)}
label{display:block;margin-bottom:9px;color:#e2e5ed;font-size:13px;font-weight:650}
.field{position:relative}
.field-icon{position:absolute;top:50%;left:15px;transform:translateY(-50%);font-size:16px}
input{width:100%;height:54px;padding:0 14px 0 44px;border:1px solid var(--line);border-radius:13px;outline:none;background:#090c14;color:var(--text);font:inherit;font-size:16px;transition:border-color .2s,box-shadow .2s}
input::placeholder{color:#667087}
input:focus{border-color:var(--accent);box-shadow:0 0 0 4px #8b7cff20}
.field-note{margin:9px 0 0;color:#8993a8;font-size:11px;line-height:1.5}
button{width:100%;min-height:52px;margin-top:18px;padding:0 16px;border:0;border-radius:13px;background:linear-gradient(105deg,#7968ff,#6555e8 55%,#5747d1);box-shadow:0 10px 26px #6958eb38;color:#fff;font:inherit;font-size:13px;font-weight:800;letter-spacing:.045em;cursor:pointer;transition:transform .18s,filter .18s,box-shadow .18s}
button:hover:not(:disabled){transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 14px 30px #6958eb54}
button:focus-visible{outline:3px solid #b4adff;outline-offset:3px}
button:disabled{opacity:.65;cursor:wait}
.status{min-height:22px;margin:14px 0 0;color:#c4c9d6;font-size:12px;line-height:1.6}
.result{margin-top:14px;padding:18px;border:1px solid #67e8c238;border-radius:16px;background:linear-gradient(145deg,#67e8c20d,#8b7cff12);text-align:center}
.result[hidden]{display:none}
.result-label{color:#a5b2c2;font-size:10px;font-weight:750;letter-spacing:.16em;text-transform:uppercase}
.code{margin:12px 0 10px;color:#9af3d9;font-size:clamp(28px,8vw,36px);font-weight:850;letter-spacing:.22em}
.steps{margin:22px 0 0;padding:18px 0 0;border-top:1px solid #ffffff12;list-style:none}
.steps li{display:flex;gap:11px;align-items:flex-start;margin:0 0 14px;color:#b4bdce;font-size:12px;line-height:1.55}
.steps li:last-child{margin-bottom:0}
.step-number{flex:0 0 22px;height:22px;display:grid;place-items:center;border:1px solid #8b7cff45;border-radius:50%;background:#8b7cff16;color:#c0b9ff;font-size:10px;font-weight:800}
.footer{margin-top:24px;color:#778196;text-align:center;font-size:10px;letter-spacing:.025em}
.footer strong{color:#adb6c8;font-weight:650}
@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:760px){body{padding:24px 16px}.layout{width:min(100%,440px);grid-template-columns:1fr;gap:28px}.intro{padding:4px 4px 0}.eyebrow{margin-top:26px}.lead{margin-top:14px;font-size:14px}.trust{margin-top:18px}.card{padding:24px;border-radius:20px}}
@media(max-width:380px){.card{padding:20px}.card-head{align-items:flex-start;gap:10px;flex-direction:column}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
</style>
</head>
<body>
<main class="layout">
  <section class="intro" aria-labelledby="page-title">
    <div class="brand"><span class="brand-mark" aria-hidden="true">⚡</span> 0% Code Breaker</div>
    <p class="eyebrow">Your account, connected</p>
    <h1 id="page-title">Link your WhatsApp.<br><span class="gradient">Keep things moving.</span></h1>
    <p class="lead">Link up to three independent device sessions, each with its own command set and replies.</p>
    <div class="trust" aria-label="Pairing benefits"><span>✦ Quick setup</span><span>⌁ No QR scanner needed</span><span>↗ Up to 3 device sessions</span></div>
  </section>
  <section class="card" aria-labelledby="form-title">
    <div class="card-head"><h2 id="form-title">Connect a device</h2><span class="secure">Secure pairing</span></div>
    <form id="pairForm">
      <label for="number">WhatsApp number</label>
      <div class="field"><span class="field-icon" aria-hidden="true">＋</span><input id="number" name="number" type="tel" inputmode="numeric" autocomplete="tel" placeholder="254 7XX XXX XXX" required minlength="8" maxlength="16" aria-describedby="number-note"></div>
      <p class="field-note" id="number-note">Include your country code. Numbers only; spaces and symbols are fine.</p>
      <button id="submit" type="submit">GET MY PAIRING CODE <span aria-hidden="true">→</span></button>
    </form>
    <div class="status" id="status" role="status" aria-live="polite"></div>
    <section class="result" id="result" aria-label="Your pairing code" hidden>
      <div class="result-label" id="codeLabel">Your pairing code</div>
      <div class="code" id="code" tabindex="-1"></div>
      <div class="field-note">Enter this code in WhatsApp to finish linking.</div>
      <button type="button" id="copy">COPY CODE</button>
    </section>
    <ol class="steps" aria-label="How to link your device">
      <li><span class="step-number">1</span><span>Enter your WhatsApp number with its country code.</span></li>
      <li><span class="step-number">2</span><span>In WhatsApp, open <strong>Linked devices</strong> in Settings.</span></li>
      <li><span class="step-number">3</span><span>Choose <strong>Link with phone number</strong> and enter your code.</span></li>
    </ol>
    <footer class="footer">Built for a smooth setup · <strong>0% Code Breaker</strong></footer>
  </section>
</main>
<script>
const form=document.getElementById('pairForm');
const btn=document.getElementById('submit');
const statusBox=document.getElementById('status');
const result=document.getElementById('result');
const codeBox=document.getElementById('code');
const codeLabel=document.getElementById('codeLabel');
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const number=document.getElementById('number').value.replace(/[^0-9]/g,'');
  if(number.length<8||number.length>15){statusBox.textContent='Enter a valid number with country code.';return}
  btn.disabled=true;
  btn.textContent='CONNECTING…';
  statusBox.textContent='Connecting securely to WhatsApp…';
  result.hidden=true;
  try{
    const response=await fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({number})});
    const responseText=await response.text();
    let data;
    try{data=JSON.parse(responseText)}catch(_){throw new Error('Pairing service returned an invalid response (HTTP '+response.status+'). Please try again.')}
    if(!response.ok)throw new Error(data.error||'Could not generate code.');
    if(!data.code)throw new Error('Pairing service did not return a code.');
    codeBox.textContent=data.code;
    codeLabel.textContent='Device session '+data.deviceNumber+' of '+data.maxDevices;
    result.hidden=false;
    statusBox.textContent='Code ready. Finish linking in WhatsApp.';
    codeBox.focus();
  }catch(error){
    statusBox.textContent=error.message||'Could not connect. Please try again.';
  }finally{
    btn.disabled=false;
    btn.innerHTML='GET MY PAIRING CODE <span aria-hidden="true">→</span>';
  }
});
document.getElementById('copy').addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText(codeBox.textContent);
    statusBox.textContent='Code copied. Open WhatsApp to finish linking.';
  }catch(error){
    statusBox.textContent='Copy unavailable. Select the code and copy it manually.';
  }
});
</script>
</body>
</html>`;

const pairingServer = require('http').createServer(async (req, res) => {
    const send = (status, body, type='application/json; charset=utf-8') => {
        res.writeHead(status, {'Content-Type': type, 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'});
        res.end(body);
    };
    const requestPath = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;
    if (req.method === 'GET' && (requestPath === '/' || requestPath === '/pair')) {
        return send(200, pairingPage, 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && requestPath === '/health') return send(200, JSON.stringify({status:'ok'}));
    if (req.method !== 'POST' || (requestPath !== '/pair' && requestPath !== '/api/pair')) return send(404, JSON.stringify({error:'Not found'}));
    let raw = '';
    req.on('data', chunk => { raw += chunk; if (raw.length > 2048) req.destroy(); });
    req.on('end', async () => {
        try {
            const body = JSON.parse(raw || '{}');
            const number = String(body.number || '').replace(/[^0-9]/g, '');
            const Phone = require('awesome-phonenumber');
            if (number.length < 8 || number.length > 15 || !Phone('+' + number).isValid()) {
                return send(400, JSON.stringify({error:'Enter a valid WhatsApp number with country code.'}));
            }
            if (pairingRequests.has(number)) {
                return send(429, JSON.stringify({error:'A pairing code is already being prepared for this number.'}));
            }
            if (!allowPairingAttempt(number)) {
                return send(429, JSON.stringify({error:'Too many pairing attempts for this number. Please wait 15 minutes and try again.'}));
            }
            for (const expiredDir of listExpiredPairingSessionDirs(SESSIONS_DIR, number)) {
                const expiredSocket = sessionSockets.get(expiredDir);
                if (expiredSocket) {
                    expiredSocket.pairingAborted = true;
                    sessionSockets.delete(expiredDir);
                    try { expiredSocket.end(new Error('Pairing code expired.')); }
                    catch (error) { console.error('[pairing cleanup] expired socket close failed:', error.message); }
                }
                try { removeSessionDirectory(SESSIONS_DIR, expiredDir); }
                catch (error) { console.error('[pairing cleanup] expired session removal failed:', error.message); }
            }
            const existingSessions = listNumberSessionDirs(SESSIONS_DIR, number);
            if (existingSessions.length >= MAX_SESSIONS_PER_NUMBER) {
                return send(409, JSON.stringify({error:`This number already has ${MAX_SESSIONS_PER_NUMBER} linked device sessions.`}));
            }
            const usedDeviceNumbers = new Set(existingSessions
                .map(dir => path.basename(dir).match(/^device-(\d+)$/)?.[1])
                .filter(Boolean)
                .map(Number));
            const deviceNumber = [1, 2, 3].find(slot => !usedDeviceNumbers.has(slot));
            if (!deviceNumber) {
                return send(409, JSON.stringify({error:`This number already has ${MAX_SESSIONS_PER_NUMBER} linked device sessions.`}));
            }
            const sessionDir = path.join(SESSIONS_DIR, number, `device-${deviceNumber}`);
            pairingRequests.set(number, Date.now());
            let socket;
            try {
                socket = await startBot(sessionDir, true);
                if (socket.authState?.creds?.registered) throw new Error('This session is already linked.');
                const code = await socket.requestPairingCode(number);
                if (!code) throw new Error('WhatsApp did not return a pairing code.');
                return send(200, JSON.stringify({
                    code: String(code).match(/.{1,4}/g)?.join('-') || code,
                    session: path.basename(sessionDir),
                    deviceNumber,
                    maxDevices: MAX_SESSIONS_PER_NUMBER
                }));
            } catch (error) {
                socket = socket || sessionSockets.get(sessionDir);
                if (socket) {
                    socket.pairingAborted = true;
                    sessionSockets.delete(sessionDir);
                    try { socket.end(new Error('Pairing request failed.')); }
                    catch (closeError) { console.error('[pairing cleanup] socket close failed:', closeError.message); }
                }
                try { removeSessionDirectory(SESSIONS_DIR, sessionDir); }
                catch (cleanupError) { console.error('[pairing cleanup] session removal failed:', cleanupError.message); }
                throw error;
            } finally {
                pairingRequests.delete(number);
            }
        } catch (error) {
            console.error('[pairing website]', error?.message || error);
            return send(500, JSON.stringify({error:'Pairing code could not be generated. Please try again shortly.'}));
        }
    });
});
const PAIRING_PORT = Number(process.env.PORT || process.env.SERVER_PORT) || 20367;
pairingServer.listen(PAIRING_PORT, '0.0.0.0', () => {
    console.log(chalk.cyan('⚡ Pairing website listening on port ' + PAIRING_PORT));
});


async function startBot(sessionDir = './session', isPairingSession = false) {
    try {
        // Bot expiry check (BOT_EXPIRATION_DATE, format dd/mm/yyyy)
        {
            const [d, m, y] = String(BRAND_CFG.expiration).split('/').map(Number);
            if (d && m && y) {
                const exp = new Date(y, m - 1, d, 23, 59, 59);
                if (Date.now() > exp.getTime()) {
                    console.log(chalk.red(`❌ ${settings.botNamePlain} expired on ${BRAND_CFG.expiration}. Update BOT_EXPIRATION_DATE to continue.`));
                    process.exit(1);
                }
            }
        }
        let { version, isLatest } = await fetchLatestBaileysVersion()
        // SESSION_ID is only for the legacy/default bot session. Web pairing uses an isolated folder per number.
        if (sessionDir === './session') loadSessionFromEnv();
        const { state, saveCreds } = await useMultiFileAuthState(sessionDir)
        const msgRetryCounterCache = new NodeCache()

        const breaker = makeWASocket({
            version,
            logger: pino({ level: 'silent' }),
            printQRInTerminal: false,
            browser: ["Ubuntu", "Chrome", "20.0.04"],
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })),
            },
            markOnlineOnConnect: true,
            generateHighQualityLinkPreview: true,
            syncFullHistory: false,
            getMessage: async (key) => {
                let jid = jidNormalizedUser(key.remoteJid)
                let msg = await store.loadMessage(jid, key.id)
                return msg?.message || ""
            },
            msgRetryCounterCache,
            defaultQueryTimeoutMs: 60000,
            connectTimeoutMs: 60000,
            keepAliveIntervalMs: 10000,
        })

        const originalSendMessage = breaker.sendMessage.bind(breaker);
        breaker.sendMessage = (chatId, content, options) =>
            originalSendMessage(chatId, formatReplyContent(content), options);

        // Save credentials and register this isolated tenant socket.
        breaker.sessionDir = sessionDir;
        breaker.sessionLabel = path.basename(sessionDir) === 'session' ? 'main' : path.basename(sessionDir);
        breaker.isPairingSession = isPairingSession;
        breaker.authState = { creds: state.creds };
        sessionSockets.set(sessionDir, breaker);
        breaker.ev.on('creds.update', saveCreds)

    store.bind(breaker.ev)

    // Message handling
    breaker.ev.on('messages.upsert', async chatUpdate => {
        try {
            const mek = chatUpdate.messages[0]
            if (!mek.message) return
            mek.message = (Object.keys(mek.message)[0] === 'ephemeralMessage') ? mek.message.ephemeralMessage.message : mek.message
            if (chatUpdate.type === 'notify' && !isFirstSessionDelivery(breaker, mek)) return;
            if (mek.key && mek.key.remoteJid === 'status@broadcast') {
                await handleStatus(breaker, chatUpdate);
                return;
            }
            // In private mode, only block non-group messages (allow groups for moderation)
            // Note: breaker.public is not synced, so we check mode in main.js instead
            // This check is kept for backward compatibility but mainly blocks DMs
            if (!breaker.public && !mek.key.fromMe && chatUpdate.type === 'notify') {
                const isGroup = mek.key?.remoteJid?.endsWith('@g.us')
                if (!isGroup) return // Block DMs in private mode, but allow group messages
            }
            // Clear message retry cache to prevent memory bloat
            if (breaker?.msgRetryCounterCache) {
                breaker.msgRetryCounterCache.clear()
            }

            try {
                await handleMessages(breaker, chatUpdate, true)
            } catch (err) {
                console.error("Error in handleMessages:", err)
                // Only try to send error message if we have a valid chatId
                if (mek.key && mek.key.remoteJid) {
                    await breaker.sendMessage(mek.key.remoteJid, {
                        text: '❌ An error occurred while processing your message.',
                        contextInfo: {
                            forwardingScore: 1,
                            isForwarded: true,
                            forwardedNewsletterMessageInfo: {
                                newsletterJid: '120363433928485564@newsletter',
                                newsletterName: '𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ',
                                serverMessageId: -1
                            }
                        }
                    }).catch(console.error);
                }
            }
        } catch (err) {
            console.error("Error in messages.upsert:", err)
        }
    })

    // Add these event handlers for better functionality
    breaker.decodeJid = (jid) => {
        if (!jid) return jid
        if (/:\d+@/gi.test(jid)) {
            let decode = jidDecode(jid) || {}
            return decode.user && decode.server && decode.user + '@' + decode.server || jid
        } else return jid
    }

    breaker.ev.on('contacts.update', update => {
        for (let contact of update) {
            let id = breaker.decodeJid(contact.id)
            if (store && store.contacts) store.contacts[id] = { id, name: contact.notify }
        }
    })

    breaker.getName = (jid, withoutContact = false) => {
        id = breaker.decodeJid(jid)
        withoutContact = breaker.withoutContact || withoutContact
        let v
        if (id.endsWith("@g.us")) return new Promise(async (resolve) => {
            v = store.contacts[id] || {}
            if (!(v.name || v.subject)) v = breaker.groupMetadata(id) || {}
            resolve(v.name || v.subject || PhoneNumber('+' + id.replace('@s.whatsapp.net', '')).getNumber('international'))
        })
        else v = id === '0@s.whatsapp.net' ? {
            id,
            name: 'WhatsApp'
        } : id === breaker.decodeJid(breaker.user.id) ?
            breaker.user :
            (store.contacts[id] || {})
        return (withoutContact ? '' : v.name) || v.subject || v.verifiedName || PhoneNumber('+' + jid.replace('@s.whatsapp.net', '')).getNumber('international')
    }

    breaker.public = true

    breaker.serializeM = (m) => smsg(breaker, m, store)

    // Pairing codes are generated on demand by the built-in pairing website.
    // `npm run pair` remains supported; open the hosted website and enter the number there.

    // Connection handling
    breaker.ev.on('connection.update', async (s) => {
        const { connection, lastDisconnect } = s
        
        if (connection === 'connecting') {
            console.log(chalk.yellow('🔄 Connecting to WhatsApp...'))
        }
        
        if (connection == "open") {
            console.log(chalk.magenta(` `))
            console.log(chalk.yellow(`🌿Connected to => ` + JSON.stringify(breaker.user, null, 2)))

            try {
                const botNumber = breaker.user.id.split(':')[0] + '@s.whatsapp.net';
                const link = settings.channelLink ? `\n\n📢 Join our channel:\n${settings.channelLink}` : '';
                await breaker.sendMessage(botNumber, {
                    text: `╭─────────────────────────╮
│   ⚡ *${settings.botName}*
│   _Next-Generation WhatsApp Bot_
╰─────────────────────────╯

✅ *Connected successfully!*
🟢 Status   : *Online & Ready*
⏰ Time     : *${new Date().toLocaleString('en-GB', { hour12: false })}*
🔖 Version  : *v${settings.version}*
⚡ Engine   : *Baileys v7*

> Type *.menu* to explore all commands.${link}`,
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedNewsletterMessageInfo: {
                            newsletterJid: settings.newsletterJid,
                            newsletterName: settings.newsletterName,
                            serverMessageId: -1
                        }
                    }
                });
            } catch (error) {
                console.error('Error sending connection message:', error.message)
            }

            // Auto-bio scheduler + presence
            try { startAutoBio(breaker); applyPresence(breaker); } catch (e) { console.error('[startup]', e.message); }

            await delay(1500)
            const me = (breaker.user?.id || '').split(':')[0]
            const totalRam = (require('os').totalmem() / 1024 ** 3).toFixed(1)
            console.log(chalk.cyanBright(`
  ╔══════════════════════════════════════════════════════════╗
  ║                                                          ║
  ║        ⚡  𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ   ⚡                        ║
  ║          Next-Generation WhatsApp Bot                    ║
  ║                                                          ║
  ╚══════════════════════════════════════════════════════════╝`))
            console.log(chalk.green('  ✔  Connected to WhatsApp successfully'))
            console.log(chalk.white(`  › Bot number   : ${chalk.bold(me || 'unknown')}`))
            console.log(chalk.white(`  › Owner        : ${chalk.bold(settings.botOwner)}`))
            console.log(chalk.white(`  › Mode         : ${chalk.bold(require('./lib/ui').botMode())}`))
            console.log(chalk.white(`  › Version      : ${chalk.bold('v' + settings.version)}`))
            console.log(chalk.white(`  › Node.js      : ${chalk.bold(process.version)}   › RAM: ${chalk.bold(totalRam + ' GB')}`))
            console.log(chalk.white(`  › Newsletter   : ${chalk.bold(settings.newsletterJid)}`))
            console.log(chalk.white(`  › Engine       : Baileys v7 (based on Knightbot-MD)`))
            console.log(chalk.gray('  ──────────────────────────────────────────────────────────\n'))
        }
        
        if (connection === 'close') {
            if (breaker.pairingAborted) {
                sessionSockets.delete(sessionDir);
                try { removeSessionDirectory(SESSIONS_DIR, sessionDir); }
                catch (error) { console.error('[pairing cleanup] session removal failed:', error.message); }
                return;
            }
            const statusCode = lastDisconnect?.error?.output?.statusCode
            const errMsg = String(lastDisconnect?.error?.message || lastDisconnect?.error || '')
            const isLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 401
            const isConflict =
                statusCode === DisconnectReason.connectionReplaced ||
                statusCode === 440 ||
                /conflict|replaced/i.test(errMsg)
            const shouldReconnect = !isLoggedOut && !isConflict

            console.log(chalk.red(`Connection closed due to ${lastDisconnect?.error}, reconnecting ${shouldReconnect}`))

            if (isConflict) {
                // Another WhatsApp Web / bot instance took the session — do NOT wipe auth
                console.log(chalk.yellow('⚠️ Session conflict: another device/instance connected.'))
                console.log(chalk.yellow('   Stop other `node .` / WhatsApp Web linked sessions, then start the bot once.'))
                return
            }

            if (isLoggedOut) {
                try {
                    removeSessionDirectory(SESSIONS_DIR, sessionDir)
                    console.log(chalk.yellow('Session folder deleted. Please re-authenticate.'))
                } catch (error) {
                    console.error('Error deleting session:', error)
                } finally {
                    sessionSockets.delete(sessionDir)
                    const accountId = getAccountId(breaker);
                    const sibling = [...sessionSockets.values()].find(socket =>
                        socket !== breaker && getAccountId(socket) === accountId
                    );
                    if (sibling) startAutoBio(sibling);
                    else stopAutoBio(breaker);
                }
                console.log(chalk.red('Session logged out. Please re-authenticate.'))
                return
            }

            if (shouldReconnect && !reconnectingSessions.has(sessionDir)) {
                reconnectingSessions.add(sessionDir)
                console.log(chalk.yellow('Reconnecting...'))
                await delay(5000)
                try { await startBot(sessionDir, isPairingSession) }
                finally { reconnectingSessions.delete(sessionDir) }
            }
        }
    })

    // Track recently-notified callers to avoid spamming messages
    const antiCallNotified = new Set();

    // Anticall handler: block callers when enabled
    breaker.ev.on('call', async (calls) => {
        try {
            const { readState: readAnticallState } = require('./commands/anticall');
            const state = readAnticallState();
            if (!state.enabled) return;
            for (const call of calls) {
                const callerJid = call.from || call.peerJid || call.chatId;
                if (!callerJid) continue;
                try {
                    // First: attempt to reject the call if supported
                    try {
                        if (typeof breaker.rejectCall === 'function' && call.id) {
                            await breaker.rejectCall(call.id, callerJid);
                        } else if (typeof breaker.sendCallOfferAck === 'function' && call.id) {
                            await breaker.sendCallOfferAck(call.id, callerJid, 'reject');
                        }
                    } catch {}

                    // Notify the caller only once within a short window
                    if (!antiCallNotified.has(callerJid)) {
                        antiCallNotified.add(callerJid);
                        setTimeout(() => antiCallNotified.delete(callerJid), 60000);
                        await breaker.sendMessage(callerJid, { text: '📵 Anticall is enabled. Your call was rejected and you will be blocked.' });
                    }
                } catch {}
                // Then: block after a short delay to ensure rejection and message are processed
                setTimeout(async () => {
                    try { await breaker.updateBlockStatus(callerJid, 'block'); } catch {}
                }, 800);
            }
        } catch (e) {
            // ignore
        }
    });

    breaker.ev.on('group-participants.update', async (update) => {
        const eventId = JSON.stringify([
            update.id,
            update.action,
            [...(update.participants || [])].sort(),
            update.author || ''
        ]);
        if (!isFirstSessionGroupEvent(sessionDir, 'group-participants.update', eventId)) return;
        await handleGroupParticipantUpdate(breaker, update);
    });

    breaker.ev.on('messages.upsert', async (m) => {
        if (m.messages[0].key && m.messages[0].key.remoteJid === 'status@broadcast') {
            await handleStatus(breaker, m);
        }
    });

    breaker.ev.on('status.update', async (status) => {
        await handleStatus(breaker, status);
    });

    breaker.ev.on('messages.reaction', async (status) => {
        await handleStatus(breaker, status);
    });

    return breaker
    } catch (error) {
        console.error('Error in startBot:', error)
        if (isPairingSession) throw error;
        await delay(5000)
        return startBot(sessionDir, isPairingSession)
    }
}


// Restore the default session and every persisted paired-number session after restart.
// Heroku/local disk may still be ephemeral, but any sessions present on disk are now resumed.
async function startPersistedSessions() {
    const dirs = [];
    const defaultCreds = path.join(process.cwd(), 'session', 'creds.json');
    if (fs.existsSync(defaultCreds)) dirs.push('./session');
    try {
        dirs.push(...listPersistedSessionDirs(SESSIONS_DIR));
    } catch (error) { console.error('[sessions] scan failed:', error.message); }
    for (const dir of dirs) {
        try { await startBot(dir, false); }
        catch (error) { console.error('[sessions] failed to restore', dir, error.message); }
    }
    if (dirs.length) console.log(chalk.green(`✔ Restored ${dirs.length} persisted session${dirs.length === 1 ? '' : 's'}`));
}
startPersistedSessions().catch(error => console.error('[sessions] startup restore failed:', error));
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err)
})

process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err)
})

// Do not self-reload immutable production releases; Heroku/Render restarts the process on deploy.
