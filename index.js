
import express from "express";
import pino from "pino";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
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

const pending = new Map();
const active = new Map();

fs.mkdirSync(SESSION_DIR, { recursive: true });

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// CHANNEL JID COMMAND
async function handleMessages(sock, messages) {
  for (const msg of messages) {
    if (!msg.message || msg.key.fromMe) continue;

    const jid = msg.key.remoteJid;

    // Only accept commands in private chats
    if (!jid || jid.endsWith("@g.us") ||
        jid === "status@broadcast") continue;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    const match = text.trim().match(
      /^\.getchanneljid\s+(https?:\/\/)?(www\.)?whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i
    );

    if (!match) continue;

    const inviteCode = match[3];

    try {
      const metadata = await sock.newsletterMetadata(
        "invite",
        inviteCode
      );

      if (!metadata?.id) {
        await sock.sendMessage(jid, {
          text: "Channel JID could not be found."
        });
        continue;
      }

      await sock.sendMessage(jid, {
        text:
          "╭━━〔 CODE BREAKER 〕━━╮\n" +
          "┃ CHANNEL JID FOUND\n" +
          "┃\n" +
          `┃ ${metadata.id}\n` +
          "┃\n" +
          "╰━━━━━━━━━━━━━━━━━━╯"
      });

      console.log("Channel JID retrieved successfully.");

    } catch (error) {
      console.error("Channel lookup error:", error.message);

      await sock.sendMessage(jid, {
        text: "Channel lookup failed. Check the invite link and try again."
      });
    }
  }
}

async function cancelPending(number) {
  const attempt = pending.get(number);
  if (!attempt) return;

  attempt.cancelled = true;
  pending.delete(number);

  if (attempt.timer) clearTimeout(attempt.timer);

  if (attempt.sock) {
    try {
      attempt.sock.end(undefined);
    } catch {}
  }

  await fs.promises.rm(attempt.folder, {
    recursive: true,
    force: true
  });
}

async function startSocket(number, attempt) {
  if (attempt.cancelled) return;

  const { state, saveCreds } =
    await useMultiFileAuthState(attempt.folder);

  if (attempt.cancelled) return;

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["CODE BREAKER", "Chrome", "1.0.0"]
  });

  attempt.sock = sock;

  sock.ev.on("creds.update", saveCreds);

  // Listen for incoming WhatsApp messages
  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    try {
      await handleMessages(sock, messages);
    } catch (error) {
      console.error("Message handler error:", error.message);
    }
  });

  sock.ev.on("connection.update", async (update) => {
    if (attempt.cancelled) return;

    const { qr, connection, lastDisconnect } = update;

    if (qr && !attempt.codeSent) {
      attempt.codeSent = true;

      try {
        const code = await sock.requestPairingCode(number);

        if (attempt.cancelled) return;

        clearTimeout(attempt.timer);
        attempt.resolve(code);

        console.log("Pairing code generated.");
      } catch (error) {
        attempt.codeSent = false;
        attempt.reject(error);
      }
    }

    if (connection === "open") {
      attempt.connected = true;
      clearTimeout(attempt.timer);

      if (pending.get(number) === attempt) {
        pending.delete(number);
      }

      active.set(number, sock);

      console.log("A CODE BREAKER user connected.");
    }

    if (connection === "close") {
      const status =
        lastDisconnect?.error?.output?.statusCode;

      if (active.get(number) === sock) {
        active.delete(number);
      }

      if (attempt.cancelled) return;

      if (status === DisconnectReason.loggedOut) {
        pending.delete(number);

        await fs.promises.rm(attempt.folder, {
          recursive: true,
          force: true
        });

        console.log("WhatsApp session logged out.");
        return;
      }

      if (attempt.connected || attempt.codeSent) {
        console.log("Reconnecting WhatsApp session...");

        setTimeout(() => {
          if (!attempt.cancelled) {
            startSocket(number, attempt).catch(console.error);
          }
        }, status === DisconnectReason.restartRequired ? 1000 : 3000);

        return;
      }

      attempt.reject(new Error("WhatsApp connection closed."));
    }
  });
}

async function createPairing(number) {
  if (active.has(number)) {
    throw new Error("This number is already connected.");
  }

  await cancelPending(number);

  const folder = path.join(
    SESSION_DIR,
    `${number}-${randomUUID()}`
  );

  const attempt = {
    folder,
    sock: null,
    timer: null,
    cancelled: false,
    codeSent: false,
    connected: false,
    resolve: null,
    reject: null
  };

  pending.set(number, attempt);

  return new Promise(async (resolve, reject) => {
    attempt.resolve = resolve;
    attempt.reject = reject;

    attempt.timer = setTimeout(async () => {
      if (attempt.cancelled || attempt.codeSent) return;

      attempt.cancelled = true;

      if (pending.get(number) === attempt) {
        pending.delete(number);
      }

      if (attempt.sock) {
        try {
          attempt.sock.end(undefined);
        } catch {}
      }

      await fs.promises.rm(folder, {
        recursive: true,
        force: true
      });

      reject(new Error("Pairing request timed out. Try again."));
    }, 60000);

    try {
      const { state } = await useMultiFileAuthState(folder);

      if (attempt.cancelled) return;

      if (state.creds.registered) {
        throw new Error("This number already has a saved session.");
      }

      await startSocket(number, attempt);
    } catch (error) {
      clearTimeout(attempt.timer);

      if (pending.get(number) === attempt) {
        pending.delete(number);
      }

      attempt.cancelled = true;

      await fs.promises.rm(folder, {
        recursive: true,
        force: true
      });

      reject(error);
    }
  });
}

app.post("/pair", async (req, res) => {
  const number = String(req.body.number || "").replace(/\D/g, "");

  if (!/^[1-9]\d{7,14}$/.test(number)) {
    return res.status(400).json({
      error: "Enter a valid number with country code."
    });
  }

  if (active.has(number)) {
    return res.status(409).json({
      error: "This number is already connected."
    });
  }

  try {
    const code = await createPairing(number);

    return res.json({
      success: true,
      pairingCode: code
    });
  } catch (error) {
    console.error("Pairing error:", error.message);

    return res.status(500).json({
      error: error.message || "Pairing failed. Try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CODE BREAKER running on port ${PORT}`);
});
