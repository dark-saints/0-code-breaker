
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["CODE BREAKER", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  if (!state.creds.registered) {
    const number = process.env.PHONE_NUMBER;

    if (!number) {
      console.log("ERROR: Set PHONE_NUMBER in Katabump variables.");
      process.exit(1);
    }

    try {
      const code = await sock.requestPairingCode(
        number.replace(/\D/g, "")
      );
      console.log("CODE BREAKER PAIRING CODE:", code);
    } catch (err) {
      console.error("PAIRING ERROR:", err.message);
    }
  }

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log("CODE BREAKER IS ONLINE ⚡");
    }

    if (connection === "close") {
      const status = lastDisconnect?.error?.output?.statusCode;

      if (status === DisconnectReason.loggedOut) {
        console.log("Session logged out. New pairing required.");
        return;
      }

      console.log("Connection closed. Restart the bot to reconnect.");
    }
  });
}

startBot().catch(console.error);
