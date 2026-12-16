import { registerCommand } from "../commands.js";
import {
  reply,
  getSender,
  isGroup,
  isAdmin,
  isBotAdmin
} from "../lib/functions.js";

export function registerGroupCommands() {

  registerCommand("groupinfo", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    try {
      const metadata = await sock.groupMetadata(jid);

      await reply(
        sock,
        jid,
        `╭━━〔 GROUP INFORMATION 〕━━╮
┃ Name: ${metadata.subject}
┃ Members: ${metadata.participants.length}
┃ Created: ${metadata.creation || "Unknown"}
┃ JID: ${jid}
╰━━━━━━━━━━━━━━━━━━━━╯`,
        message
      );
    } catch {
      await reply(sock, jid, "Could not retrieve group information.", message);
    }
  }, { description: "Show group information." });

  registerCommand("members", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    try {
      const metadata = await sock.groupMetadata(jid);
      await reply(
        sock,
        jid,
        `👥 Total members: ${metadata.participants.length}`,
        message
      );
    } catch {
      await reply(sock, jid, "Could not retrieve group members.", message);
    }
  }, { description: "Show the group member count." });

  registerCommand("admins", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    try {
      const metadata = await sock.groupMetadata(jid);
      const admins = metadata.participants.filter(user => user.admin);

      const list = admins.map((user, index) =>
        `${index + 1}. @${user.id.split("@")[0].split(":")[0]}`
      ).join("\n");

      await sock.sendMessage(
        jid,
        {
          text: `👑 GROUP ADMINS\n\n${list || "No admins found."}`,
          mentions: admins.map(user => user.id)
        },
        { quoted: message }
      );
    } catch {
      await reply(sock, jid, "Could not retrieve group admins.", message);
    }
  }, { description: "List group administrators." });

  registerCommand("tagall", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      return reply(sock, jid, "Only group admins can use this command.", message);
    }

    const metadata = await sock.groupMetadata(jid);
    const mentions = metadata.participants.map(user => user.id);
    const text = mentions.map(user =>
      `@${user.split("@")[0].split(":")[0]}`
    ).join(" ");

    await sock.sendMessage(
      jid,
      { text: `📢 GROUP ANNOUNCEMENT\n\n${text}`, mentions },
      { quoted: message }
    );
  }, { description: "Mention all group members (admin only)." });

  registerCommand("groupopen", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      return reply(sock, jid, "Only group admins can use this command.", message);
    }

    if (!(await isBotAdmin(sock, jid))) {
      return reply(sock, jid, "The bot must be a group admin.", message);
    }

    await sock.groupSettingUpdate(jid, "not_announcement");
    await reply(sock, jid, "✅ Group is now open to all members.", message);
  }, { description: "Allow all members to send messages." });

  registerCommand("groupclose", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      return reply(sock, jid, "Only group admins can use this command.", message);
    }

    if (!(await isBotAdmin(sock, jid))) {
      return reply(sock, jid, "The bot must be a group admin.", message);
    }

    await sock.groupSettingUpdate(jid, "announcement");
    await reply(sock, jid, "🔒 Only admins can now send messages.", message);
  }, { description: "Restrict messages to group admins." });

}
