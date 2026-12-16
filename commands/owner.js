import { registerCommand } from "../commands.js";
import { reply, getSender } from "../lib/functions.js";

export function registerOwnerCommands() {

  function isOwner(message, config) {
    const ownerNumber = (config.OWNER_NUMBER || "").replace(/\D/g, "");
    const sender = getSender(message).split("@")[0].split(":")[0];

    return Boolean(ownerNumber && sender === ownerNumber);
  }

  registerCommand("ownerhelp", async ({ sock, jid, message, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "This command is for the bot owner only.", message);
    }

    await reply(
      sock,
      jid,
      `👑 OWNER COMMANDS

.setprefix <symbol>
.broadcast <message>
.ownerstatus

Only the configured owner can use these commands.`,
      message
    );
  }, { ownerOnly: true, description: "Show owner commands." });

  registerCommand("ownerstatus", async ({ sock, jid, message, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "This command is for the bot owner only.", message);
    }

    await reply(
      sock,
      jid,
      `👑 OWNER STATUS

Bot: ${config.BOT_NAME}
Version: ${config.VERSION}
Prefix: ${config.PREFIX}
Mode: ${config.MODE}
Owner configured: ${config.OWNER_NUMBER ? "YES" : "NO"}`,
      message
    );
  }, { ownerOnly: true, description: "Show private owner status." });

  registerCommand("setprefix", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "This command is for the bot owner only.", message);
    }

    const prefix = args[0];

    if (!prefix || prefix.length > 3 || /\s/.test(prefix)) {
      return reply(sock, jid, "Usage: .setprefix !", message);
    }

    config.PREFIX = prefix;

    await reply(sock, jid, `✅ Prefix changed to: ${prefix}`, message);
  }, { ownerOnly: true, description: "Change the bot command prefix." });

  registerCommand("broadcast", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "This command is for the bot owner only.", message);
    }

    const announcement = args.join(" ").trim();

    if (!announcement) {
      return reply(sock, jid, "Usage: .broadcast Your announcement", message);
    }

    await reply(
      sock,
      jid,
      "Broadcasting to every chat is not enabled in this build. Use an approved announcement channel instead.",
      message
    );
  }, { ownerOnly: true, description: "Owner announcement command (broadcast disabled)." });

}
