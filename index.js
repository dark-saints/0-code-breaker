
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

const pendingAttempts = new Map();
const activeSessions = new Map();

fs.mkdirSync(SESSION_DIR, { recursive: true });

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

async function cancelAttempt(number) {
  const attempt = pendingAttempts.get(number);
  if (!attempt) return;

  attempt.cancelled = true;
  clearTimeout(attempt.startTimer);
  clearTimeout(attempt.expiryTimer);

  pendingAttempts.delete(number);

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

async function createPairing(number) {
  if (activeSessions.has(number)) {
    throw new Error("This number is already connected.");
  }

  await cancelAttempt(number);

  const folder = path.join(SESSION_DIR, number);

  const attempt = {
    folder,
    sock: null,
    cancelled: false,
    startTimer: null,
    expiryTimer: null,
    connected: false
  };

  pendingAttempts.set(number, attempt);

  try {
    const { state, saveCreds } =
      await useMultiFileAuthState(folder);

    if (attempt.cancelled) {
      throw new Error("Pairing request replaced.");
    }

    if (state.creds.registered) {
      throw new Error("This number is already paired.");
    }

    const sock = makeWASocket({
      auth: state,
      logger: pino({ level: "silent" }),
      browser: ["CODE BREAKER", "Chrome", "1.0.0"]
    });

    attempt.sock = sock;
    sock.ev.on("creds.update", saveCreds);

    return await new Promise((resolve, reject) => {
      let codeSent = false;
      let settled = false;

      const fail = (message) => {
        if (settled) return;
        settled = true;
        clearTimeout(attempt.startTimer);
        clearTimeout(attempt.expiryTimer);

        if (pendingAttempts.get(number) === attempt) {
          pendingAttempts.delete(number);
        }

        reject(new Error(message));
      };

      attempt.startTimer = setTimeout(() => {
        if (!codeSent) {
          fail("Pairing code request timed out.");
          sock.end(undefined);
        }
      }, 60000);

      sock.ev.on(
        "connection.update",
        async ({ qr, connection, lastDisconnect }) => {
          if (attempt.cancelled) return;

          if (qr && !codeSent) {
            try {
              const code = await sock.requestPairingCode(number);

              if (attempt.cancelled) return;

              codeSent = true;
              settled = true;
              clearTimeout(attempt.startTimer);

              attempt.expiryTimer = setTimeout(async () => {
                if (!attempt.connected) {
                  await cancelAttempt(number);
                  console.log("Pairing code expired for a pending attempt.");
                }
              }, 30000);

              resolve(code);
            } catch (error) {
              fail(error.message);
              sock.end(undefined);
            }
          }

          if (connection === "open") {
            attempt.connected = true;
            clearTimeout(attempt.startTimer);
            clearTimeout(attempt.expiryTimer);

            if (pendingAttempts.get(number) === attempt) {
              pendingAttempts.delete(number);
            }

            activeSessions.set(number, sock);
            console.log("A CODE BREAKER user connected.");
          }

          if (connection === "close") {
            const status =
              lastDisconnect?.error?.output?.statusCode;

            clearTimeout(attempt.startTimer);
            clearTimeout(attempt.expiryTimer);

            if (pendingAttempts.get(number) === attempt) {
              pendingAttempts.delete(number);
            }

            if (activeSessions.get(number) === sock) {
              activeSessions.delete(number);
            }

            if (!codeSent) {
              fail("WhatsApp connection closed.");
            }

            if (status === DisconnectReason.loggedOut) {
              await fs.promises.rm(folder, {
                recursive: true,
                force: true
              });
            }
          }
        }
      );
    });
  } catch (error) {
    if (pendingAttempts.get(number) === attempt) {
      pendingAttempts.delete(number);
    }

    if (!attempt.connected) {
      await fs.promises.rm(folder, {
        recursive: true,
        force: true
      });
    }

    throw error;
  }
}

app.post("/pair", async (req, res) => {
  const number = String(req.body.number || "").replace(/\D/g, "");

  if (!/^[1-9]\d{7,14}$/.test(number)) {
    return res.status(400).json({
      error: "Enter a valid number with country code."
    });
  }

  if (activeSessions.has(number)) {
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
      error: error.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CODE BREAKER running on port ${PORT}`);
});
