import { registerCommand } from "../commands.js";
import {
  reply,
  getSender,
  isGroup,
  isAdmin,
  isBotAdmin
} from "../lib/functions.js";

export function registerAdminCommands() {

  async function checkPermissions(sock, jid, message) {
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
    const mentioned = context?.mentionedJid || [];

    let target = mentioned[0] || context?.participant;

    if (!target && args[0]) {
      const number = args[0].replace(/\D/g, "");
      if (number) target = `${number}@s.whatsapp.net`;
    }

    if (!target) {
      await reply(
        sock,
        jid,
        "Tag a member, reply to their message, or provide their number.",
        message
      );
      return null;
    }

    return target;
  }

  registerCommand("promote", async ({ sock, jid, message, args }) => {
    if (!(await checkPermissions(sock, jid, message))) return;

    const target = await getTarget(sock, jid, message, args);
    if (!target) return;

    await sock.groupParticipantsUpdate(jid, [target], "promote");
    await reply(sock, jid, "✅ Member promoted to admin.", message);
  }, { description: "Promote a group member to admin." });

  registerCommand("demote", async ({ sock, jid, message, args }) => {
    if (!(await checkPermissions(sock, jid, message))) return;

    const target = await getTarget(sock, jid, message, args);
    if (!target) return;

    await sock.groupParticipantsUpdate(jid, [target], "demote");
    await reply(sock, jid, "✅ Admin demoted to member.", message);
  }, { description: "Remove a member's admin role." });

  registerCommand("kick", async ({ sock, jid, message, args }) => {
    if (!(await checkPermissions(sock, jid, message))) return;

    const target = await getTarget(sock, jid, message, args);
    if (!target) return;

    await sock.groupParticipantsUpdate(jid, [target], "remove");
    await reply(sock, jid, "✅ Member removed.", message);
  }, { description: "Remove a member from the group." });

  registerCommand("add", async ({ sock, jid, message, args }) => {
    if (!(await checkPermissions(sock, jid, message))) return;

    const number = (args[0] || "").replace(/\D/g, "");

    if (!number) {
      return reply(sock, jid, "Usage: .add 2547XXXXXXXX", message);
    }

    const result = await sock.groupParticipantsUpdate(
      jid,
      [`${number}@s.whatsapp.net`],
      "add"
    );

    await reply(
      sock,
      jid,
      `Add request processed.\n${JSON.stringify(result)}`,
      message
    );
  }, { description: "Add a member using their phone number." });

  registerCommand("setsubject", async ({ sock, jid, message, args }) => {
    if (!(await checkPermissions(sock, jid, message))) return;

    const subject = args.join(" ").trim();

    if (!subject) {
      return reply(sock, jid, "Usage: .setsubject New Group Name", message);
    }

    await sock.groupUpdateSubject(jid, subject);
    await reply(sock, jid, "✅ Group name updated.", message);
  }, { description: "Change the group name." });

  registerCommand("setdesc", async ({ sock, jid, message, args }) => {
    if (!(await checkPermissions(sock, jid, message))) return;

    const description = args.join(" ").trim();

    if (!description) {
      return reply(sock, jid, "Usage: .setdesc New group description", message);
    }

    await sock.groupUpdateDescription(jid, description);
    await reply(sock, jid, "✅ Group description updated.", message);
  }, { description: "Change the group description." });

}
