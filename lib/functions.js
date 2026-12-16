
import config from "../config.js";

export function getMessageText(message) {
  const msg = message?.message || {};

  return (
    msg.conversation ||
    msg.extendedTextMessage?.text ||
    msg.imageMessage?.caption ||
    msg.videoMessage?.caption ||
    msg.documentMessage?.caption ||
    msg.buttonsResponseMessage?.selectedButtonId ||
    msg.listResponseMessage?.singleSelectReply?.selectedRowId ||
    msg.templateButtonReplyMessage?.selectedId ||
    ""
  ).trim();
}

export function getSender(message) {
  return (
    message?.key?.participant ||
    message?.key?.remoteJid ||
    ""
  );
}

export function isGroup(jid) {
  return Boolean(jid && jid.endsWith("@g.us"));
}

export async function reply(sock, jid, text, quoted) {
  const channelLink = config.CHANNEL?.LINK;

  const content = {
    text: String(text),
    ...(channelLink ? {
      templateButtons: [
        {
          index: 1,
          urlButton: {
            displayText: "📢 VIEW OFFICIAL CHANNEL",
            url: channelLink
          }
        }
      ]
    } : {})
  };

  return sock.sendMessage(
    jid,
    content,
    quoted ? { quoted } : {}
  );
}

export async function getGroupAdmins(sock, jid) {
  if (!isGroup(jid)) return [];

  const metadata = await sock.groupMetadata(jid);

  return metadata.participants
    .filter(user => user.admin)
    .map(user => user.id);
}

export async function isAdmin(sock, jid, sender) {
  if (!isGroup(jid)) return false;

  const admins = await getGroupAdmins(sock, jid);
  return admins.includes(sender);
}

export async function isBotAdmin(sock, jid) {
  if (!isGroup(jid)) return false;

  const metadata = await sock.groupMetadata(jid);
  const botJid = sock.user?.id?.split(":")[0] + "@s.whatsapp.net";

  return metadata.participants.some(
    user => user.id === botJid && user.admin
  );
}
