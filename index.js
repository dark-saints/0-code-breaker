
import express from "express";
import pino from "pino";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from "baileys";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || process.env.SERVER_PORT || 20367);
const SESSION_DIR = path.join(__dirname, "sessions");

const sessions = new Map();
const cooldowns = new Map();

fs.mkdirSync(SESSION_DIR, { recursive: true });

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

async function createPairing(number) {
  const folder = path.join(SESSION_DIR, number);

  const { state, saveCreds } =
    await useMultiFileAuthState(folder);

  if (state.creds.registered) {
    throw new Error("This number is already paired.");
  }

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["CODE BREAKER", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  return new Promise((resolve, reject) => {
    let finished = false;

    const timer = setTimeout(() => {
      if (!finished) {
        finished = true;
        sock.end(undefined);
        sessions.delete(number);
        reject(new Error("Pairing request timed out."));
      }
    }, 60000);

    sock.ev.on("connection.update", async ({ qr, connection, lastDisconnect }) => {
      if (qr && !finished) {
        try {
          const code = await sock.requestPairingCode(number);

          if (finished) return;

          finished = true;
          clearTimeout(timer);
          sessions.set(number, sock);
          resolve(code);
        } catch (error) {
          if (!finished) {
            finished = true;
            clearTimeout(timer);
            sessions.delete(number);
            reject(error);
          }
        }
      }

      if (connection === "close") {
        const status =
          lastDisconnect?.error?.output?.statusCode;

        sessions.delete(number);

        if (!finished) {
          finished = true;
          clearTimeout(timer);
          reject(new Error("WhatsApp connection closed."));
        }

        if (status === DisconnectReason.loggedOut) {
          fs.rmSync(folder, { recursive: true, force: true });
        }
      }

      if (connection === "open") {
        console.log("A CODE BREAKER user connected.");
      }
    });
  });
}

app.post("/pair", async (req, res) => {
  const number = String(req.body.number || "").replace(/\D/g, "");
  const ip = req.ip;

  if (!/^[1-9]\d{7,14}$/.test(number)) {
    return res.status(400).json({
      error: "Enter a valid number with country code."
    });
  }

  if (cooldowns.has(ip) && Date.now() - cooldowns.get(ip) < 30000) {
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
    const code = await createPairing(number);

    return res.json({
      success: true,
      pairingCode: code
    });
  } catch (error) {
    console.error("Pairing error:", error.message);

    return res.status(500).json({
      error: "Pairing failed. Please try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CODE BREAKER running on port ${PORT}`);
});
