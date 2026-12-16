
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

import config from "./config.js";
import { getCommand } from "./commands.js";
import { getData } from "./lib/database.js";
import { getMessageText, getSender } from "./lib/functions.js";

import { registerAdminCommands } from "./commands/admin.js";
import { registerAutomationCommands } from "./commands/automation.js";
import { registerDownloadCommands } from "./commands/download.js";
import { registerExtraCommands } from "./commands/extra.js";
import { registerFunCommands } from "./commands/fun.js";
import { registerGamesCommands } from "./commands/games.js";
import { registerGeneralCommands } from "./commands/general.js";
import { registerExtraGroupCommands } from "./commands/group-extra.js";
import { registerGroupInfoCommands } from "./commands/group-info.js";
import { registerGroupCommands } from "./commands/group.js";
import { registerMediaEffectsCommands } from "./commands/media-effects.js";
import { registerMediaCommands } from "./commands/media.js";
import { registerModerationCommands } from "./commands/moderation.js";
import { registerOwnerToolsCommands } from "./commands/owner-tools.js";
import { registerOwnerCommands } from "./commands/owner.js";
import { registerReactionCommands } from "./commands/reactions.js";
import { registerSecurityCommands } from "./commands/security.js";
import { registerSettingsCommands } from "./commands/settings.js";
import { registerStatusCommands } from "./commands/status.js";
import { registerToolsCommands } from "./commands/tools.js";
import { registerUtilityCommands } from "./commands/utility.js";
import { registerWelcomeCommands } from "./commands/welcome.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || process.env.SERVER_PORT || 20367);
const SESSION_DIR = path.join(__dirname, "sessions");

const pending = new Map();
const active = new Map();
const messageRates = new Map();

fs.mkdirSync(SESSION_DIR, { recursive: true });

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Register commands
registerAdminCommands();
registerAutomationCommands();
registerDownloadCommands();
registerExtraCommands();
registerFunCommands();
registerGamesCommands();
registerGeneralCommands();
registerExtraGroupCommands();
registerGroupInfoCommands();
registerGroupCommands();
registerMediaEffectsCommands();
registerMediaCommands();
registerModerationCommands();
registerOwnerToolsCommands();
registerOwnerCommands();
registerReactionCommands();
registerSecurityCommands();
registerSettingsCommands();
registerStatusCommands();
registerToolsCommands();
registerUtilityCommands();
registerWelcomeCommands();

function isOwner(message) {
  const owner = String(config.OWNER_NUMBER || "").replace(/\D/g, "");
  const sender = getSender(message)
    .split("@")[0]
    .split(":")[0]
    .replace(/\D/g, "");

  return Boolean(owner && sender === owner);
}

function getChatSettings(jid) {
  const all = getData("chatSettings", {});
  return all[jid] || {};
}

function getModerationSettings(jid) {
  const all = getData("moderation", {});
  return all[jid] || {};
}

function cleanJid(jid) {
  return String(jid || "").replace(/:\d+@/, "@");
}

async function isGroupAdmin(sock, jid, sender) {
  try {
    const metadata = await sock.groupMetadata(jid);
    const target = cleanJid(sender);

    return metadata.participants.some(
      user => cleanJid(user.id) === target && user.admin
    );
  } catch {
    return false;
  }
}

async function isBotAdmin(sock, jid) {
  try {
    const metadata = await sock.groupMetadata(jid);
    const bot = cleanJid(sock.user?.id);

    return metadata.participants.some(
      user => cleanJid(user.id) === bot && user.admin
    );
  } catch {
    return false;
  }
}

function containsLink(text) {
  return /(https?:\/\/|www\.|chat\.whatsapp\.com\/|whatsapp\.com\/channel\/)/i.test(text);
}

function isSpam(jid, sender) {
  const key = `${jid}:${sender}`;
  const now = Date.now();

  const recent = (messageRates.get(key) || [])
    .filter(time => now - time < 8000);

  recent.push(now);
  messageRates.set(key, recent);

  return recent.length > 5;
}

async function handleModeration(sock, msg, text) {
  const jid = msg.key.remoteJid;

  if (!jid.endsWith("@g.us")) return false;

  const sender = getSender(msg);

  if (await isGroupAdmin(sock, jid, sender)) return false;

  const settings = getModerationSettings(jid);
  const botAdmin = await isBotAdmin(sock, jid);

  if (!botAdmin) return false;

  if (settings.antilink && containsLink(text)) {
    try {
      await sock.sendMessage(jid, {
        delete: msg.key
      });
    } catch (error) {
      console.error("Anti-link error:", error.message);
    }

    return true;
  }

  if (settings.antispam && isSpam(jid, sender)) {
    try {
      await sock.sendMessage(jid, {
        delete: msg.key
      });
    } catch (error) {
      console.error("Anti-spam error:", error.message);
    }

    return true;
  }

  return false;
}

async function handleWelcome(sock, update) {
  const { id, participants, action } = update;

  if (!id || !id.endsWith("@g.us")) return;
  if (!["add", "remove"].includes(action)) return;

  const settings = getChatSettings(id);
  const enabled = action === "add" ? settings.welcome : settings.goodbye;

  if (!enabled) return;

  try {
    const metadata = await sock.groupMetadata(id);
    const users = participants || [];

    for (const user of users) {
      const mention = `@${user.split("@")[0].split(":")[0]}`;

      const template = action === "add"
        ? settings.welcomeMessage || "👋 Welcome {user} to {group}!"
        : settings.goodbyeMessage || "👋 Goodbye {user}!";

      const output = template
        .replace(/\{user\}/gi, mention)
        .replace(/\{group\}/gi, metadata.subject || "the group");

      await sock.sendMessage(id, {
        text: output,
        mentions: [user]
      });
    }
  } catch (error) {
    console.error("Welcome event error:", error.message);
  }
}

async function handleMessages(sock, messages) {
  for (const msg of messages) {
    if (!msg.message || msg.key?.fromMe) continue;

    const jid = msg.key?.remoteJid;

    if (!jid || jid === "status@broadcast") continue;

    const text = getMessageText(msg);
    const settings = getChatSettings(jid);

    // Automatic read
    if (settings.autoread) {
      try {
        await sock.readMessages([msg.key]);
      } catch {}
    }

    // Automatic typing
    if (settings.autotyping) {
      try {
        await sock.sendPresenceUpdate("composing", jid);
      } catch {}
    }

    // Group moderation
    if (text && await handleModeration(sock, msg, text)) {
      continue;
    }

    const prefix = config.PREFIX || ".";
    if (!text.startsWith(prefix)) continue;

    const args = text.slice(prefix.length).trim().split(/\s+/);
    const name = (args.shift() || "").toLowerCase();

    if (!name) continue;

    const command = getCommand(name);
    if (!command) continue;

    const owner = isOwner(msg);
    const mode = getData("botMode", config.MODE);

    if (mode === "private" && !owner) continue;

    if (command.ownerOnly && !owner) {
      await sock.sendMessage(jid, {
        text: "⛔ This command is restricted to the bot owner."
      }, { quoted: msg });
      continue;
    }

    if (command.groupOnly && !jid.endsWith("@g.us")) {
      await sock.sendMessage(jid, {
        text: "This command only works in groups."
      }, { quoted: msg });
      continue;
    }

    try {
      await command.handler({
        sock,
        message: msg,
        jid,
        args,
        config
      });
    } catch (error) {
      console.error(`Command ${name} error:`, error);

      await sock.sendMessage(jid, {
        text: "❌ Something went wrong while running that command."
      }, { quoted: msg }).catch(() => {});
    } finally {
      if (settings.autotyping) {
        try {
          await sock.sendPresenceUpdate("paused", jid);
        } catch {}
      }
    }
  }
}

async function cancelPending(number) {
  const attempt = pending.get(number);
  if (!attempt) return;

  attempt.cancelled = true;
  pending.delete(number);

  if (attempt.timer) clearTimeout(attempt.timer);

  try {
    attempt.sock?.end(undefined);
  } catch {}

  await fs.promises.rm(attempt.folder, {
    recursive: true,
    force: true
  });
}

async function startSocket(number, attempt, state, saveCreds) {
  if (attempt.cancelled) return;

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: [config.BOT_NAME, "Chrome", config.VERSION]
  });

  attempt.sock = sock;

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    try {
      await handleMessages(sock, messages);
    } catch (error) {
      console.error("Message event error:", error);
    }
  });

  sock.ev.on("group-participants.update", async update => {
    await handleWelcome(sock, update);
  });

  sock.ev.on("connection.update", async update => {
    if (attempt.cancelled) return;

    const { qr, connection, lastDisconnect } = update;

    if (qr && !attempt.codeSent) {
      attempt.codeSent = true;

      try {
        const code = await sock.requestPairingCode(number);
        if (attempt.cancelled) return;

        clearTimeout(attempt.timer);
        attempt.resolve(code);
      } catch (error) {
        attempt.reject(error);
      }
    }

    if (connection === "open") {
      clearTimeout(attempt.timer);
      attempt.connected = true;

      if (pending.get(number) === attempt) {
        pending.delete(number);
      }

      active.set(number, sock);
      console.log(`${config.BOT_NAME} connected.`);
    }

    if (connection === "close") {
      const status = lastDisconnect?.error?.output?.statusCode;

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

      if (attempt.connected) {
        console.log("Connection closed. Manual relinking required.");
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

  const folder = path.join(SESSION_DIR, `${number}-${randomUUID()}`);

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

    try {
      const { state, saveCreds } = await useMultiFileAuthState(folder);

      if (state.creds.registered) {
        throw new Error("This number already has a saved session.");
      }

      attempt.timer = setTimeout(async () => {
        if (attempt.cancelled || attempt.connected) return;

        attempt.cancelled = true;

        if (pending.get(number) === attempt) {
          pending.delete(number);
        }

        try {
          attempt.sock?.end(undefined);
        } catch {}

        await fs.promises.rm(folder, {
          recursive: true,
          force: true
        });

        reject(new Error("Pairing timed out. Request a new code."));
      }, 60000);

      await startSocket(number, attempt, state, saveCreds);
    } catch (error) {
      clearTimeout(attempt.timer);
      attempt.cancelled = true;

      if (pending.get(number) === attempt) {
        pending.delete(number);
      }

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
    res.json({ success: true, pairingCode: code });
  } catch (error) {
    console.error("Pairing error:", error.message);

    res.status(500).json({
      error: "Pairing failed. Please try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`${config.BOT_NAME} running on port ${PORT}`);
});
