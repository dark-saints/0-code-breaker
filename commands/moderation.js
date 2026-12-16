
import { registerCommand } from "../commands.js";
import { reply, isGroup, getSender, isAdmin } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

export function registerModerationCommands() {

  registerCommand("antilink", async ({ sock, jid, message, args }) => {
    if (!isGroup(jid))
      return reply(sock, jid, "Group command only.", message);

    if (!(await isAdmin(sock, jid, getSender(message))))
      return reply(sock, jid, "Group admins only.", message);

    const mode = args[0]?.toLowerCase();

    if (!["on", "off", "kick", "delete", "remove"].includes(mode)) {
      return reply(sock, jid,
        "ANTI-LINK SETTINGS\n\n.antilink on\n.antilink off\n.antilink delete\n.antilink kick",
        message);
    }

    const settings = getData("moderation", {});
    settings[jid] ||= {};
    settings[jid].antilink = mode === "off" ? false : true;
    settings[jid].antilinkAction =
      mode === "kick" ? "kick" : mode === "off" ? "off" : "delete";

    setData("moderation", settings);

    await reply(sock, jid,
      `✅ ANTI-LINK UPDATED\nMode: ${mode.toUpperCase()}`,
      message);
  }, { description: "Configure anti-link protection." });

  registerCommand("antispam", async ({ sock, jid, message, args }) => {
    if (!isGroup(jid))
      return reply(sock, jid, "Group command only.", message);

    if (!(await isAdmin(sock, jid, getSender(message))))
      return reply(sock, jid, "Group admins only.", message);

    const mode = args[0]?.toLowerCase();

    if (!["on", "off"].includes(mode))
      return reply(sock, jid, "Usage: .antispam on/off", message);

    const settings = getData("moderation", {});
    settings[jid] ||= {};
    settings[jid].antispam = mode === "on";
    setData("moderation", settings);

    await reply(sock, jid, `✅ Anti-spam ${mode.toUpperCase()}.`, message);
  }, { description: "Enable or disable anti-spam." });

  registerCommand("modstatus", async ({ sock, jid, message }) => {
    if (!isGroup(jid))
      return reply(sock, jid, "Group command only.", message);

    const settings = getData("moderation", {});
    const group = settings[jid] || {};

    await reply(sock, jid,
`╭━━〔 MODERATION 〕━━╮
┃ Anti-link: ${group.antilink ? "ON" : "OFF"}
┃ Action: ${(group.antilinkAction || "delete").toUpperCase()}
┃ Anti-spam: ${group.antispam ? "ON" : "OFF"}
╰━━━━━━━━━━━━━━━━━━━━╯`, message);
  }, { description: "Show moderation settings." });

}
