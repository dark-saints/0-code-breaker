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
const { loadSessionFromEnv, startAutoBio, applyPresence } = require('./commands/system');
const BRAND_CFG = require('./lib/brand');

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
if (!fs.existsSync(SESSIONS_DIR)) fs.mkdirSync(SESSIONS_DIR, { recursive: true });

const pairingPage = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>0% Code Breaker • Pairing</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:22px;background:radial-gradient(circle at top,#251016,#080808 55%);font-family:Arial,sans-serif;color:#f5f5f5}
.card{width:min(100%,420px);padding:30px 24px;border:1px solid #64212d;border-radius:20px;background:#111;box-shadow:0 20px 70px #0009}
.logo{font-size:13px;letter-spacing:3px;color:#ff526b;text-align:center}.mark{text-align:center;font-size:30px;margin:12px 0}
h1{text-align:center;font-size:23px;margin:8px 0}.sub{text-align:center;color:#aaa;font-size:13px;line-height:1.6;margin-bottom:25px}
label{display:block;font-size:13px;color:#ddd;margin:0 0 9px}input{width:100%;padding:15px;border-radius:10px;border:1px solid #444;background:#080808;color:white;font-size:16px;outline:none}input:focus{border-color:#ff526b}
button{width:100%;padding:15px;margin-top:14px;border:0;border-radius:10px;background:linear-gradient(100deg,#b31332,#f0445d);color:white;font-weight:700;font-size:15px}
button:disabled{opacity:.55}.result{display:none;margin-top:18px;padding:16px;border:1px solid #393939;border-radius:12px;text-align:center;background:#090909}
.code{font-size:25px;letter-spacing:5px;font-weight:800;color:#ff647a;margin:9px 0}.hint{font-size:12px;color:#aaa;line-height:1.6}.status{min-height:20px;margin-top:12px;text-align:center;font-size:13px;color:#ff9aaa}
footer{text-align:center;color:#666;font-size:11px;margin-top:22px}
</style></head>
<body><main class="card"><div class="logo">0% CODE BREAKER</div><div class="mark">⚡</div>
<h1>Link WhatsApp</h1><p class="sub">Enter your WhatsApp number with country code to generate your device-linking code.</p>
<form id="pairForm"><label for="number">WhatsApp number</label><input id="number" name="number" type="tel" inputmode="numeric" autocomplete="tel" placeholder="2547XXXXXXXX" required minlength="8" maxlength="16"><button id="submit" type="submit">GENERATE PAIRING CODE</button></form>
<div class="status" id="status" role="status"></div><section class="result" id="result"><div class="hint">YOUR PAIRING CODE</div><div class="code" id="code"></div><div class="hint">WhatsApp → Settings → Linked devices → Link a device → Link with phone number instead. Enter the code above.</div><button type="button" id="copy">COPY CODE</button></section>
<footer>Secure pairing • 0% Code Breaker</footer></main>
<script>
const form=document.getElementById('pairForm'),btn=document.getElementById('submit'),statusBox=document.getElementById('status'),result=document.getElementById('result'),codeBox=document.getElementById('code');
form.addEventListener('submit',async e=>{e.preventDefault();const number=document.getElementById('number').value.replace(/[^0-9]/g,'');if(number.length<8||number.length>15){statusBox.textContent='Enter a valid number with country code.';return}
btn.disabled=true;btn.textContent='GENERATING…';statusBox.textContent='Connecting to WhatsApp…';result.style.display='none';
try{const r=await fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({number})});const text=await r.text();let data;try{data=JSON.parse(text)}catch(_){throw new Error('Pairing service returned an invalid response (HTTP '+r.status+'). Please try again.')}if(!r.ok)throw new Error(data.error||'Could not generate code');if(!data.code)throw new Error('Pairing service did not return a code.');codeBox.textContent=data.code;result.style.display='block';statusBox.textContent='Code generated. Complete linking in WhatsApp.'}
catch(err){statusBox.textContent=err.message}finally{btn.disabled=false;btn.textContent='GENERATE PAIRING CODE'}});
document.getElementById('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(codeBox.textContent);statusBox.textContent='Code copied.'}catch(e){statusBox.textContent='Select and copy the code manually.'}});
</script></body></html>`;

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
            const sessionDir = path.join(SESSIONS_DIR, number);
            const existing = sessionSockets.get(sessionDir);
            if (existing?.authState?.creds?.registered || existing?.user) {
                return send(409, JSON.stringify({error:'This number is already linked. Use another number or remove its session first.'}));
            }
            pairingRequests.set(number, Date.now());
            let socket = existing;
            try {
                if (!socket) socket = await startBot(sessionDir, true);
                if (socket.authState?.creds?.registered) throw new Error('This session is already linked.');
                const code = await socket.requestPairingCode(number);
                if (!code) throw new Error('WhatsApp did not return a pairing code.');
                return send(200, JSON.stringify({code:String(code).match(/.{1,4}/g)?.join('-') || code, session: number}));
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

        // Save credentials and register this isolated tenant socket.
        breaker.sessionDir = sessionDir;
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
                    rmSync(sessionDir, { recursive: true, force: true })
                    sessionSockets.delete(sessionDir)
                    console.log(chalk.yellow('Session folder deleted. Please re-authenticate.'))
                } catch (error) {
                    console.error('Error deleting session:', error)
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
        await delay(5000)
        startBot(sessionDir, isPairingSession)
    }
}


// Restore the default session and every persisted paired-number session after restart.
// Heroku/local disk may still be ephemeral, but any sessions present on disk are now resumed.
async function startPersistedSessions() {
    const dirs = [];
    const defaultCreds = path.join(process.cwd(), 'session', 'creds.json');
    if (fs.existsSync(defaultCreds)) dirs.push('./session');
    try {
        for (const entry of fs.readdirSync(SESSIONS_DIR, { withFileTypes: true })) {
            if (!entry.isDirectory() || !/^\d{8,15}$/.test(entry.name)) continue;
            if (fs.existsSync(path.join(SESSIONS_DIR, entry.name, 'creds.json'))) {
                dirs.push(path.join(SESSIONS_DIR, entry.name));
            }
        }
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
