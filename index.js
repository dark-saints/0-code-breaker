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
      console.log("Set PHONE_NUMBER in Katabump variables.");
    } else {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(number);
          console.log("CODE BREAKER PAIRING CODE:", code);
        } catch (error) {
          console.log("PAIRING ERROR:", error.message);
        }
      }, 3000);
    }
  }

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log("CODE BREAKER CONNECTED SUCCESSFULLY!");
    }

    if (connection === "close") {
      const status =
        lastDisconnect?.error?.output?.statusCode;

      console.log("Connection closed:", status);

      if (status !== DisconnectReason.loggedOut) {
        setTimeout(startBot, 5000);
      }
    }
  });
}

startBot().catch(console.error);
