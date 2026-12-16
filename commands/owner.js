
import { registerCommand } from "../commands.js";
import { reply, getSender } from "../lib/functions.js";
import { getBotOwner } from "../lib/database.js";

export function registerOwnerCommands() {

  function isOwner(message, config) {
    const owner = getBotOwner();
    const number = owner?.number || (config.OWNER_NUMBER || "").replace(/\D/g, "");
    const sender = getSender(message).split("@")[0].split(":")[0];

    return Boolean(number && sender === number);
  }

  registerCommand("ownerhelp", async ({ sock, jid, message, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    await reply(sock, jid,
`╭━━〔 OWNER COMMANDS 〕━━╮
┃
┃ .setownername
┃ .setprefix
┃ .setversion
┃ .setchannel
┃ .ownerdata
┃ .ownerstatus
┃ .broadcast
┃
╰━━━━━━━━━━━━━━━━━━━━╯`, message);
  }, { ownerOnly: true, description: "Show owner commands." });

  registerCommand("ownerstatus", async ({ sock, jid, message, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    const owner = getBotOwner();

    await reply(sock, jid,
`╭━━〔 OWNER STATUS 〕━━╮
┃ Owner: ${owner?.name || "Not registered"}
┃ Number: ${owner?.number || "Not registered"}
┃ Bot: ${config.BOT_NAME}
┃ Version: ${config.VERSION}
┃ Prefix: ${config.PREFIX}
┃ Mode: ${config.MODE}
╰━━━━━━━━━━━━━━━━━━━━╯`, message);
  }, { ownerOnly: true, description: "Show owner status." });

  registerCommand("setprefix", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    const prefix = args[0];

    if (!prefix || prefix.length > 3 || /\s/.test(prefix)) {
      return reply(sock, jid, "Usage: .setprefix !", message);
    }

    config.PREFIX = prefix;
    await reply(sock, jid, `✅ Prefix changed to ${prefix}`, message);
  }, { ownerOnly: true, description: "Change command prefix." });

  registerCommand("broadcast", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    if (!args.join(" ").trim()) {
      return reply(sock, jid, "Usage: .broadcast Your announcement", message);
    }

    await reply(sock, jid,
      "Broadcasting is disabled. Use the official channel for announcements.",
      message);
  }, { ownerOnly: true, description: "Owner announcement command." });

}
