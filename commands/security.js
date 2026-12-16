
import { registerCommand } from "../commands.js";
import { reply, isGroup, getSender } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

export function registerSecurityCommands() {

  function getTarget(message) {
    const context = message.message?.extendedTextMessage?.contextInfo;
    return context?.mentionedJid?.[0] || context?.participant || null;
  }

  async function checkAdmin(sock, jid, message) {
    if (!isGroup(jid)) {
      await reply(sock, jid, "Group command only.", message);
      return false;
    }

    const { isAdmin } = await import("../lib/functions.js");

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      await reply(sock, jid, "Group admins only.", message);
      return false;
    }

    return true;
  }

  registerCommand("warn", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const target = getTarget(message);
    if (!target) return reply(sock, jid, "Tag or reply to a member.", message);

    const warnings = getData("warnings", {});
    warnings[jid] ||= {};
    warnings[jid][target] = (warnings[jid][target] || 0) + 1;
    setData("warnings", warnings);

    await reply(sock, jid, `⚠️ Warning issued.\nMember: @${target.split("@")[0]}\nWarnings: ${warnings[jid][target]}`, message);
  }, { description: "Warn a group member." });

  registerCommand("warnings", async ({ sock, jid, message }) => {
    const target = getTarget(message) || getSender(message);
    const warnings = getData("warnings", {});
    await reply(sock, jid, `⚠️ Warnings: ${warnings[jid]?.[target] || 0}`, message);
  }, { description: "Check warning count." });

  registerCommand("unwarn", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const target = getTarget(message);
    if (!target) return reply(sock, jid, "Tag or reply to a member.", message);

    const warnings = getData("warnings", {});
    if (warnings[jid]?.[target]) warnings[jid][target]--;
    setData("warnings", warnings);

    await reply(sock, jid, "✅ Warning removed.", message);
  }, { description: "Remove a warning." });

  registerCommand("resetwarn", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const target = getTarget(message);
    if (!target) return reply(sock, jid, "Tag or reply to a member.", message);

    const warnings = getData("warnings", {});
    if (warnings[jid]) delete warnings[jid][target];
    setData("warnings", warnings);

    await reply(sock, jid, "✅ Warning record cleared.", message);
  }, { description: "Clear warning records." });

}
