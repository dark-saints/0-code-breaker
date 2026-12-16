
import { registerCommand } from "../commands.js";
import { reply, getSender } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

export function registerOwnerToolsCommands() {

  function isOwner(message, config) {
    const owner = (config.OWNER_NUMBER || "").replace(/\D/g, "");
    const sender = getSender(message).split("@")[0].split(":")[0];

    return Boolean(owner && sender === owner);
  }

  registerCommand("setbotname", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    const name = args.join(" ").trim();

    if (!name || name.length > 40) {
      return reply(sock, jid, "Usage: .setbotname New Bot Name", message);
    }

    config.BOT_NAME = name;
    setData("botName", name);

    await reply(sock, jid, `✅ Bot name updated to:\n${name}`, message);
  }, { ownerOnly: true, description: "Change the bot display name." });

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

    await reply(sock, jid, `✅ Version changed to ${version}.`, message);
  }, { ownerOnly: true, description: "Update the bot version label." });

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

    await reply(sock, jid, "✅ Official channel link updated.", message);
  }, { ownerOnly: true, description: "Update the official WhatsApp channel link." });

  registerCommand("ownerdata", async ({ sock, jid, message, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    await reply(
      sock,
      jid,
      `👑 OWNER CONTROL PANEL

Bot: ${config.BOT_NAME}
Version: ${config.VERSION}
Mode: ${config.MODE}
Prefix: ${config.PREFIX}
Owner configured: ${config.OWNER_NUMBER ? "YES" : "NO"}
Channel: ${config.CHANNEL.LINK || "Not configured"}`,
      message
    );
  }, { ownerOnly: true, description: "Show owner configuration information." });

}
