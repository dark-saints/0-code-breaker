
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

// Katabump port
const PORT = Number(
  process.env.SERVER_PORT ||
  process.env.PORT ||
  20367
);

const SESSION_DIR = path.join(__dirname, "sessions");
const sessions = new Map();
const cooldowns = new Map();

fs.mkdirSync(SESSION_DIR, { recursive: true });

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

async function connectUser(number) {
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

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log("A CODE BREAKER user connected.");
    }

    if (connection === "close") {
      sessions.delete(number);

      const status =
        lastDisconnect?.error?.output?.statusCode;

      if (status === DisconnectReason.loggedOut) {
        fs.rmSync(folder, { recursive: true, force: true });
        console.log("User session logged out.");
        return;
      }

      setTimeout(() => {
        connectUser(number).catch(console.error);
      }, 5000);
    }
  });

  return { sock, state };
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/pair", async (req, res) => {
  const number = String(req.body.number || "").replace(/\D/g, "");
  const ip = req.ip;

  if (!/^[1-9]\d{7,14}$/.test(number)) {
    return res.status(400).json({
      error: "Enter a valid number with country code."
    });
  }

  if (
    cooldowns.has(ip) &&
    Date.now() - cooldowns.get(ip) < 30000
  ) {
    return res.status(429).json({
      error: "Wait 30 seconds before trying again."
    });
  }

  if (sessions.has(number)) {
    return res.status(409).json({
      error: "This number already has an active connection."
    });
  }

  cooldowns.set(ip, Date.now());

  try {
    const folder = path.join(SESSION_DIR, number);
    const { state } = await useMultiFileAuthState(folder);

    if (state.creds.registered) {
      return res.status(409).json({
        error: "This number is already paired."
      });
    }

    const { sock } = await connectUser(number);

    await new Promise(resolve => setTimeout(resolve, 3000));

    const code = await sock.requestPairingCode(number);

    return res.json({
      success: true,
      pairingCode: code
    });

  } catch (error) {
    console.error("Pairing error:", error.message);
    sessions.delete(number);

    return res.status(500).json({
      error: "Pairing failed. Please try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("CODE BREAKER server running on port " + PORT);
});
