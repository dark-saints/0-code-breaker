
import { registerCommand } from "../commands.js";
import { reply, getSender } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

export function registerSettingsCommands() {
  function isOwner(message, config) {
    const owner = String(config.OWNER_NUMBER || "").replace(/\D/g, "");
    const sender = getSender(message)
      .split("@")[0]
      .split(":")[0]
      .replace(/\D/g, "");

    return Boolean(owner && sender === owner);
  }

  function getChatSettings(jid) {
    const settings = getData("chatSettings", {});
    return settings[jid] || {};
  }

  function saveChatSetting(jid, key, value) {
    const settings = getData("chatSettings", {});
    settings[jid] = settings[jid] || {};
    settings[jid][key] = value;
    setData("chatSettings", settings);
  }

  async function toggleSetting(ctx, key, title) {
    const { sock, jid, message, args } = ctx;
    const value = args[0]?.toLowerCase();

    if (!["on", "off"].includes(value)) {
      return reply(sock, jid, `Usage: .${key} on/off`, message);
    }

    saveChatSetting(jid, key, value === "on");

    await reply(
      sock,
      jid,
      `⚙️ ${title}: ${value.toUpperCase()}`,
      message
    );
  }

  registerCommand("repo", async ({ sock, jid, message, config }) => {
    await reply(
      sock,
      jid,
      `╭━━〔 ${config.BOT_NAME} 〕━━╮
┃
┃ Official WhatsApp Channel
┃
┃ Updates, features and announcements.
┃
┃ ${config.CHANNEL.LINK}
┃
╰━━━━━━━━━━━━━━━━━━━━╯`,
      message
    );
  }, { description: "Get the official bot channel link." });

  registerCommand("settings", async ({ sock, jid, message, config }) => {
    const settings = getChatSettings(jid);

    await reply(
      sock,
      jid,
      `╭━━〔 BOT SETTINGS 〕━━╮
┃
┃ Auto Read: ${settings.autoread ? "ON" : "OFF"}
┃ Auto Typing: ${settings.autotyping ? "ON" : "OFF"}
┃ Auto React: ${settings.autoreact ? "ON" : "OFF"}
┃ Auto Status: ${settings.autostatus ? "ON" : "OFF"}
┃ Status React: ${settings.statusreact ? "ON" : "OFF"}
┃ Welcome: ${settings.welcome ? "ON" : "OFF"}
┃ Goodbye: ${settings.goodbye ? "ON" : "OFF"}
┃
┃ Prefix: ${config.PREFIX}
┃ Mode: ${config.MODE}
┃
╰━━━━━━━━━━━━━━━━━━━━╯`,
      message
    );
  }, { description: "Show bot settings." });

  registerCommand("mode", async ({ sock, jid, message, args, config }) => {
    if (!isOwner(message, config)) {
      return reply(sock, jid, "Owner only command.", message);
    }

    const mode = args[0]?.toLowerCase();

    if (!["public", "private"].includes(mode)) {
      return reply(sock, jid, "Usage: .mode public/private", message);
    }

    setData("botMode", mode);
    config.MODE = mode;

    await reply(sock, jid, `✅ Bot mode changed to ${mode.toUpperCase()}.`, message);
  }, {
    ownerOnly: true,
    description: "Change public or private bot mode."
  });

  registerCommand("autoread", ctx =>
    toggleSetting(ctx, "autoread", "Auto Read")
  );

  registerCommand("autotyping", ctx =>
    toggleSetting(ctx, "autotyping", "Auto Typing")
  );

  registerCommand("autoreact", ctx =>
    toggleSetting(ctx, "autoreact", "Auto React")
  );

  registerCommand("autostatus", ctx =>
    toggleSetting(ctx, "autostatus", "Auto Status")
  );

  registerCommand("statusreact", ctx =>
    toggleSetting(ctx, "statusreact", "Status React")
  );
}
