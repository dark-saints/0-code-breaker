import { registerCommand } from "../commands.js";
import { reply, isGroup, getSender, isAdmin } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

export function registerModerationCommands() {

  registerCommand("antilink", async ({ sock, jid, message, args }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      return reply(sock, jid, "Only group admins can change this setting.", message);
    }

    const setting = args[0]?.toLowerCase();

    if (!["on", "off"].includes(setting)) {
      return reply(sock, jid, "Usage: .antilink on/off", message);
    }

    const settings = getData("moderation", {});
    settings[jid] = settings[jid] || {};
    settings[jid].antilink = setting === "on";
    setData("moderation", settings);

    await reply(sock, jid, `✅ Anti-link ${setting.toUpperCase()}.`, message);
  }, { description: "Enable or disable group anti-link." });

  registerCommand("antispam", async ({ sock, jid, message, args }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      return reply(sock, jid, "Only group admins can change this setting.", message);
    }

    const setting = args[0]?.toLowerCase();

    if (!["on", "off"].includes(setting)) {
      return reply(sock, jid, "Usage: .antispam on/off", message);
    }

    const settings = getData("moderation", {});
    settings[jid] = settings[jid] || {};
    settings[jid].antispam = setting === "on";
    setData("moderation", settings);

    await reply(sock, jid, `✅ Anti-spam ${setting.toUpperCase()}.`, message);
  }, { description: "Enable or disable group anti-spam." });

  registerCommand("modstatus", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    const settings = getData("moderation", {});
    const group = settings[jid] || {};

    await reply(
      sock,
      jid,
      `🛡️ MODERATION STATUS\n\nAnti-link: ${group.antilink ? "ON" : "OFF"}\nAnti-spam: ${group.antispam ? "ON" : "OFF"}`,
      message
    );
  }, { description: "Show this group's moderation settings." });

}
