
import { registerCommand } from "../commands.js";
import { reply, isGroup } from "../lib/functions.js";

export function registerGroupInfoCommands() {

  registerCommand("groupstats", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    const metadata = await sock.groupMetadata(jid);
    const participants = metadata.participants || [];

    const admins = participants.filter(user => user.admin);
    const members = participants.length - admins.length;

    await reply(
      sock,
      jid,
      `📊 GROUP STATISTICS

👥 Total members: ${participants.length}
🛡️ Admins: ${admins.length}
👤 Members: ${members}
🔒 Restricted: ${metadata.restrict ? "Yes" : "No"}
📢 Announcements: ${metadata.announce ? "Yes" : "No"}`,
      message
    );
  }, { description: "View group statistics." });

  registerCommand("groupowner", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    const metadata = await sock.groupMetadata(jid);
    const owner = metadata.owner;

    if (!owner) {
      return reply(sock, jid, "Group owner information is unavailable.", message);
    }

    await sock.sendMessage(
      jid,
      {
        text: `👑 Group owner: @${owner.split("@")[0]}`,
        mentions: [owner]
      },
      { quoted: message }
    );
  }, { description: "Show the group owner." });

  registerCommand("groupcreated", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    const metadata = await sock.groupMetadata(jid);

    await reply(
      sock,
      jid,
      `📅 Group information

Name: ${metadata.subject || "Unknown"}
Group ID: ${jid}
Created: ${
        metadata.creation
          ? new Date(metadata.creation * 1000).toLocaleString()
          : "Unavailable"
      }`,
      message
    );
  }, { description: "View group creation information." });

}
