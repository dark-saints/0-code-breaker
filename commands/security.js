
import { registerCommand } from "../commands.js";
import { reply, isGroup, getSender, isAdmin } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

export function registerSecurityCommands() {

  async function checkAdmin(sock, jid, message) {
    if (!isGroup(jid)) {
      await reply(sock, jid, "This command only works in groups.", message);
      return false;
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      await reply(sock, jid, "Only group admins can use this command.", message);
      return false;
    }

    return true;
  }

  function getTarget(message) {
    const context = message.message?.extendedTextMessage?.contextInfo;

    return context?.mentionedJid?.[0] || context?.participant || null;
  }

  function getWarnings() {
    return getData("warnings", {});
  }

  function saveWarnings(data) {
    setData("warnings", data);
  }

  registerCommand("warn", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const target = getTarget(message);

    if (!target) {
      return reply(sock, jid, "Tag a member or reply to their message.\nUsage: .warn @member", message);
    }

    const warnings = getWarnings();
    warnings[jid] = warnings[jid] || {};
    warnings[jid][target] = (warnings[jid][target] || 0) + 1;

    saveWarnings(warnings);

    await reply(
      sock,
      jid,
      `⚠️ MEMBER WARNING\n\nMember: @${target.split("@")[0]}\nWarnings: ${warnings[jid][target]}`,
      message
    );
  }, { description: "Give a group member a warning." });

  registerCommand("warnings", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    const target = getTarget(message) || getSender(message);
    const warnings = getWarnings();
    const count = warnings[jid]?.[target] || 0;

    await reply(
      sock,
      jid,
      `⚠️ WARNING RECORD\n\nMember: @${target.split("@")[0]}\nWarnings: ${count}`,
      message
    );
  }, { description: "Check a member's warning count." });

  registerCommand("unwarn", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const target = getTarget(message);

    if (!target) {
      return reply(sock, jid, "Tag a member or reply to their message.", message);
    }

    const warnings = getWarnings();

    if (warnings[jid]?.[target]) {
      warnings[jid][target] = Math.max(0, warnings[jid][target] - 1);
      saveWarnings(warnings);
    }

    await reply(sock, jid, `✅ One warning removed.\nRemaining: ${warnings[jid]?.[target] || 0}`, message);
  }, { description: "Remove one warning from a member." });

  registerCommand("resetwarn", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const target = getTarget(message);

    if (!target) {
      return reply(sock, jid, "Tag a member or reply to their message.", message);
    }

    const warnings = getWarnings();

    if (warnings[jid]) {
      delete warnings[jid][target];
      saveWarnings(warnings);
    }

    await reply(sock, jid, "✅ Member warning record cleared.", message);
  }, { description: "Clear a member's warning record." });

}
