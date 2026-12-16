
import { registerCommand } from "../commands.js";
import {
  reply,
  getSender,
  isGroup,
  isAdmin,
  isBotAdmin
} from "../lib/functions.js";

export function registerExtraGroupCommands() {

  async function checkAdmin(sock, jid, message) {
    if (!isGroup(jid)) {
      await reply(sock, jid, "This command only works in groups.", message);
      return false;
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      await reply(sock, jid, "Only group admins can use this command.", message);
      return false;
    }

    if (!(await isBotAdmin(sock, jid))) {
      await reply(sock, jid, "The bot must be a group admin.", message);
      return false;
    }

    return true;
  }

  async function getTarget(sock, jid, message, args) {
    const context = message.message?.extendedTextMessage?.contextInfo;
    const target = context?.mentionedJid?.[0] || context?.participant;

    if (target) return target;

    const number = (args[0] || "").replace(/\D/g, "");

    if (number.length >= 7) return `${number}@s.whatsapp.net`;

    await reply(sock, jid, "Tag a member or reply to their message.", message);
    return null;
  }

  registerCommand("mute", async ({ sock, jid, message, args }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    await sock.groupSettingUpdate(jid, "announcement");
    await reply(sock, jid, "🔇 Group muted. Only admins can send messages.", message);
  }, { description: "Mute the group by restricting messages to admins." });

  registerCommand("unmute", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    await sock.groupSettingUpdate(jid, "not_announcement");
    await reply(sock, jid, "🔊 Group unmuted. All members can send messages.", message);
  }, { description: "Allow all group members to send messages." });

  registerCommand("resetlink", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    try {
      const code = await sock.groupRevokeInvite(jid);

      await reply(
        sock,
        jid,
        `🔗 Group invite link reset successfully.\n\nhttps://chat.whatsapp.com/${code}`,
        message
      );
    } catch {
      await reply(sock, jid, "Could not reset the group invite link.", message);
    }
  }, { description: "Reset the group's invitation link." });

  registerCommand("hidetag", async ({ sock, jid, message, args }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      return reply(sock, jid, "Only group admins can use this command.", message);
    }

    const text = args.join(" ").trim();

    if (!text) {
      return reply(sock, jid, "Usage: .hidetag Your announcement", message);
    }

    const metadata = await sock.groupMetadata(jid);
    const mentions = metadata.participants.map(user => user.id);

    await sock.sendMessage(
      jid,
      { text, mentions },
      { quoted: message }
    );
  }, { description: "Send an admin announcement mentioning all members." });

  registerCommand("groupdesc", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    try {
      const metadata = await sock.groupMetadata(jid);

      await reply(
        sock,
        jid,
        `📝 GROUP DESCRIPTION\n\n${metadata.desc || "No description set."}`,
        message
      );
    } catch {
      await reply(sock, jid, "Could not retrieve the group description.", message);
    }
  }, { description: "Display the current group description." });

  registerCommand("remove", async ({ sock, jid, message, args }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const target = await getTarget(sock, jid, message, args);
    if (!target) return;

    await sock.groupParticipantsUpdate(jid, [target], "remove");
    await reply(sock, jid, "✅ Removal request processed.", message);
  }, { description: "Remove a tagged or replied-to member." });

}
