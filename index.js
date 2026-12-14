
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");

const PHONE_NUMBER = process.env.PHONE_NUMBER;

let reconnecting = false;

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["CODE BREAKER", "Chrome", "1.0.0"],
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  let pairingRequested = false;

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "connecting") {
      console.log("CODE BREAKER: Connecting...");
    }

    if (connection === "open") {
      console.log("CODE BREAKER: ONLINE ⚡");
      reconnecting = false;
    }

    if (connection === "close") {
      const status =
        lastDisconnect?.error?.output?.statusCode;

      console.log("Connection closed:", status);

      if (
        status === DisconnectReason.loggedOut
      ) {
        console.log("Session logged out. New pairing required.");
        return;
      }

      if (!reconnecting) {
        reconnecting = true;
        setTimeout(() => {
          reconnecting = false;
          startBot().catch(console.error);
        }, 10000);
      }
    }

    if (
      connection === "connecting" &&
      !state.creds.registered &&
      !pairingRequested
    ) {
      pairingRequested = true;

      if (!PHONE_NUMBER) {
        console.log("PHONE_NUMBER variable is missing.");
        return;
      }

      try {
        const code = await sock.requestPairingCode(
          PHONE_NUMBER.replace(/[^0-9]/g, "")
        );

        console.log("================================");
        console.log("CODE BREAKER PAIRING CODE:", code);
        console.log("================================");
      } catch (error) {
        console.log("PAIRING ERROR:", error.message);
        pairingRequested = false;
      }
    }
  });
}

startBot().catch(console.error);
