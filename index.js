const express = require("express");
const pino = require("pino");
const fs = require("fs");
const path = require("path");

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const sessions = new Map();
const cooldowns = new Map();

const SESSION_DIR = path.join(__dirname, "sessions");
fs.mkdirSync(SESSION_DIR, { recursive: true });

async function connectUser(number) {
  if (sessions.has(number)) {
    return sessions.get(number);
  }

  const folder = path.join(SESSION_DIR, number);
  const { state, saveCreds } =
    await useMultiFileAuthState(folder);

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["CODE BREAKER", "Chrome", "1.0.0"]
  });

  sessions.set(number, sock);

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log(`User ${number} connected.`);
    }

    if (connection === "close") {
      sessions.delete(number);

      const status = lastDisconnect?.error?.output?.statusCode;

      if (status !== DisconnectReason.loggedOut) {
        setTimeout(() => connectUser(number).catch(console.error), 5000);
      } else {
        fs.rmSync(folder, { recursive: true, force: true });
      }
    }
  });

  return sock;
}

app.get("/", (req, res) => {
  res.send("CODE BREAKER Multi-User WhatsApp Service Online");
});

app.post("/pair", async (req, res) => {
  const number = String(req.body.number || "").replace(/\D/g, "");
  const ip = req.ip;

  if (!/^[1-9]\d{7,14}$/.test(number)) {
    return res.status(400).json({
      error: "Enter a valid phone number with country code."
    });
  }

  const lastRequest = cooldowns.get(ip) || 0;

  if (Date.now() - lastRequest < 30000) {
    return res.status(429).json({
      error: "Wait 30 seconds before requesting again."
    });
  }

  cooldowns.set(ip, Date.now());

  try {
    const folder = path.join(SESSION_DIR, number);
    const { state } = await useMultiFileAuthState(folder);

    if (state.creds.registered) {
      return res.json({ message: "This number is already connected." });
    }

    const sock = await connectUser(number);

    await new Promise(resolve => setTimeout(resolve, 3000));

    const code = await sock.requestPairingCode(number);

    res.json({
      success: true,
      pairingCode: code
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Could not generate pairing code. Try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CODE BREAKER running on port ${PORT}`);
});
