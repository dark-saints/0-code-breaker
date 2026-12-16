
import { registerCommand } from "../commands.js";
import { reply, getSender } from "../lib/functions.js";
import {
  getBotOwner,
  updateBotOwnerName,
  getData,
  setData
} from "../lib/database.js";

export function registerOwnerToolsCommands() {

  function isOwner(message, config) {
    const owner = getBotOwner();
    const number = owner?.number || (config.OWNER_NUMBER || "").replace(/\D/g, "");
    const sender = getSender(message).split("@")[0].split(":")[0];

    return Boolean(number && sender === number);
  }

  registerCommand("setownername", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    const name = args.join(" ").trim();

    if (!name || name.length > 40) {
      return reply(sock, jid, "Usage: .setownername Your Name", message);
    }

    try {
      updateBotOwnerName(name);
      await reply(sock, jid, `✅ Owner name updated to: ${name}`, message);
    } catch (error) {
      await reply(sock, jid, `❌ ${error.message}`, message);
    }
  }, { ownerOnly: true, description: "Set the bot owner's display name." });

  registerCommand("setversion", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    const version = args[0];

    if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
      return reply(sock, jid, "Usage: .setversion 1.1.0", message);
    }

    config.VERSION = version;
    setData("botVersion", version);

    await reply(sock, jid, `✅ Version updated to ${version}.`, message);
  }, { ownerOnly: true, description: "Update bot version." });

  registerCommand("setchannel", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    const link = args[0];

    if (!link || !/^https:\/\/whatsapp\.com\/channel\/[A-Za-z0-9]+$/i.test(link)) {
      return reply(sock, jid, "Enter a valid WhatsApp channel invite link.", message);
    }

    config.CHANNEL.LINK = link;
    setData("channelLink", link);

    await reply(sock, jid, "✅ Official channel updated.", message);
  }, { ownerOnly: true, description: "Update official channel." });

  registerCommand("ownerdata", async ({ sock, jid, message, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    const owner = getBotOwner();

    await reply(sock, jid,
      `╭━━〔 OWNER CONTROL 〕━━╮
┃
┃ Bot: ${config.BOT_NAME}
┃ Owner: ${owner?.name || "Not registered"}
┃ Number: ${owner?.number || "Not registered"}
┃ Version: ${config.VERSION}
┃ Mode: ${config.MODE}
┃ Prefix: ${config.PREFIX}
┃
╰━━━━━━━━━━━━━━━━━━━━╯`,
      message
    );
  }, { ownerOnly: true, description: "Show owner configuration." });

}
