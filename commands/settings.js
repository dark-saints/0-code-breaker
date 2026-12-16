
import { registerCommand } from "../commands.js";
import { reply, getSender } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

const CHANNEL_LINK = "https://whatsapp.com/channel/0029Vb8qRbtIt5s5QgWtC23j";

export function registerSettingsCommands() {

  function isOwner(message, config) {
    const owner = (config.OWNER_NUMBER || "").replace(/\D/g, "");
    const sender = getSender(message).split("@")[0].split(":")[0];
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

  async function toggleSetting({ sock, jid, message, args }, key, title) {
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
┃ Get updates, new features,
┃ announcements and bot news.
┃
┃ Join our official channel:
┃ ${CHANNEL_LINK}
┃
╰━━━━━━━━━━━━━━━━━━━━╯`,
      message
    );
  }, { description: "Get the official CODE BREAKER channel link." });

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
  }, { description: "Show this chat's bot settings." });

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
  }, { ownerOnly: true, description: "Change public or private bot mode." });

  registerCommand("autoread", async (ctx) => {
    await toggleSetting(ctx, "autoread", "Auto Read");
  }, { description: "Turn automatic message reading on or off." });

  registerCommand("autotyping", async (ctx) => {
    await toggleSetting(ctx, "autotyping", "Auto Typing");
  }, { description: "Turn automatic typing indicator on or off." });

  registerCommand("autoreact", async (ctx) => {
    await toggleSetting(ctx, "autoreact", "Auto React");
  }, { description: "Turn automatic reactions on or off." });

  registerCommand("autostatus", async (ctx) => {
    await toggleSetting(ctx, "autostatus", "Auto Status");
  }, { description: "Turn automatic status viewing on or off." });

  registerCommand("statusreact", async (ctx) => {
    await toggleSetting(ctx, "statusreact", "Status React");
  }, { description: "Turn automatic status reactions on or off." });

  registerCommand("welcome", async (ctx) => {
    await toggleSetting(ctx, "welcome", "Welcome Messages");
  }, { description: "Enable or disable group welcome messages." });

  registerCommand("goodbye", async (ctx) => {
    await toggleSetting(ctx, "goodbye", "Goodbye Messages");
  }, { description: "Enable or disable group goodbye messages." });

}
