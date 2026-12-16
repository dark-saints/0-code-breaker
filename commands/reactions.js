
import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";

export function registerReactionCommands() {

  registerCommand("react", async ({ sock, jid, message, args }) => {
    const emoji = args[0];

    if (!emoji) {
      return reply(sock, jid, "Usage: .react ❤️", message);
    }

    const context = message.message?.extendedTextMessage?.contextInfo;
    const targetId = context?.stanzaId;
    const participant = context?.participant;

    if (!targetId) {
      return reply(sock, jid, "Reply to a message with .react ❤️", message);
    }

    try {
      await sock.sendMessage(jid, {
        react: {
          text: emoji,
          key: {
            remoteJid: jid,
            id: targetId,
            participant
          }
        }
      });
    } catch (error) {
      console.error("Reaction error:", error);
      await reply(sock, jid, "Could not react to that message.", message);
    }
  }, { description: "React to a replied-to message with an emoji." });

  registerCommand("like", async ({ sock, jid, message }) => {
    const context = message.message?.extendedTextMessage?.contextInfo;

    if (!context?.stanzaId) {
      return reply(sock, jid, "Reply to a message with .like", message);
    }

    await sock.sendMessage(jid, {
      react: {
        text: "❤️",
        key: {
          remoteJid: jid,
          id: context.stanzaId,
          participant: context.participant
        }
      }
    });
  }, { description: "React to a replied-to message with a heart." });

  registerCommand("unreact", async ({ sock, jid, message }) => {
    const context = message.message?.extendedTextMessage?.contextInfo;

    if (!context?.stanzaId) {
      return reply(sock, jid, "Reply to a message with .unreact", message);
    }

    await sock.sendMessage(jid, {
      react: {
        text: "",
        key: {
          remoteJid: jid,
          id: context.stanzaId,
          participant: context.participant
        }
      }
    });
  }, { description: "Remove your reaction from a replied-to message." });

}
