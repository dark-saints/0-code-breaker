import { registerCommand } from "../commands.js";
import { reply, getSender, isGroup } from "../lib/functions.js";

export function registerUtilityCommands() {

  registerCommand("jid", async ({ sock, jid, message }) => {
    await reply(sock, jid, `Chat JID:\n${jid}`, message);
  }, { description: "Show this chat's JID." });

  registerCommand("id", async ({ sock, jid, message }) => {
    await reply(sock, jid, `Chat ID:\n${jid}`, message);
  }, { description: "Display the current chat ID." });

  registerCommand("myjid", async ({ sock, jid, message }) => {
    await reply(
      sock,
      jid,
      `Your JID:\n${getSender(message)}`,
      message
    );
  }, { description: "Show your WhatsApp JID." });

  registerCommand("getchanneljid", async ({ sock, jid, message, args }) => {
    const link = args[0];

    if (!link) {
      return reply(
        sock,
        jid,
        "Usage: .getchanneljid CHANNEL_LINK",
        message
      );
    }

    const match = link.match(/(?:whatsapp\.com\/channel\/)([A-Za-z0-9]+)/i);

    if (!match) {
      return reply(sock, jid, "Invalid WhatsApp channel link.", message);
    }

    try {
      const metadata = await sock.newsletterMetadata("invite", match[1]);

      await reply(
        sock,
        jid,
        `CHANNEL INFORMATION\n\nName: ${metadata.name || "Unknown"}\nJID: ${metadata.id || "Unavailable"}`,
        message
      );
    } catch {
      await reply(sock, jid, "Could not retrieve channel information.", message);
    }
  }, { description: "Get a WhatsApp channel JID from its invite link." });

  registerCommand("getgroupjid", async ({ sock, jid, message, args }) => {
    const link = args[0];

    if (!link) {
      return reply(sock, jid, "Usage: .getgroupjid GROUP_INVITE_LINK", message);
    }

    const match = link.match(/(?:chat\.whatsapp\.com\/)([A-Za-z0-9]+)/i);

    if (!match) {
      return reply(sock, jid, "Invalid WhatsApp group invite link.", message);
    }

    try {
      const metadata = await sock.groupGetInviteInfo(match[1]);

      await reply(
        sock,
        jid,
        `GROUP INFORMATION\n\nName: ${metadata.subject || "Unknown"}\nJID: ${metadata.id || "Unavailable"}`,
        message
      );
    } catch {
      await reply(sock, jid, "Could not retrieve group information. The invite may be invalid or expired.", message);
    }
  }, { description: "Get a group JID from its invite link." });

  registerCommand("quoted", async ({ sock, jid, message }) => {
    const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;

    if (!quoted) {
      return reply(sock, jid, "Reply to a message first.", message);
    }

    const type = Object.keys(quoted)[0] || "unknown";

    await reply(sock, jid, `Quoted message type: ${type}`, message);
  }, { description: "Identify the type of a quoted message." });

  registerCommand("chat", async ({ sock, jid, message }) => {
    await reply(
      sock,
      jid,
      `Chat type: ${isGroup(jid) ? "Group" : "Private chat"}`,
      message
    );
  }, { description: "Identify the current chat type." });

}
