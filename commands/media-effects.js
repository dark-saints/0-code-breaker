
import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";
import { downloadMediaMessage } from "baileys";
import sharp from "sharp";

function getQuoted(message) {
  const context = message.message?.extendedTextMessage?.contextInfo;

  if (!context?.quotedMessage) return null;

  return {
    key: {
      remoteJid: message.key.remoteJid,
      id: context.stanzaId,
      participant: context.participant
    },
    message: context.quotedMessage
  };
}

function getImage(message) {
  const quoted = getQuoted(message);
  const target = quoted || message;

  return target.message?.imageMessage ? target : null;
}

export function registerMediaEffectsCommands() {

  registerCommand("blur", async ({ sock, jid, message }) => {
    const target = getImage(message);

    if (!target) {
      return reply(sock, jid, "Send or reply to an image with .blur.", message);
    }

    try {
      const buffer = await downloadMediaMessage(
        target,
        "buffer",
        {},
        { logger: sock.logger }
      );

      const result = await sharp(buffer)
        .blur(12)
        .jpeg({ quality: 85 })
        .toBuffer();

      await sock.sendMessage(
        jid,
        { image: result, caption: "✨ Image blur effect." },
        { quoted: message }
      );
    } catch (error) {
      console.error("Blur error:", error);
      await reply(sock, jid, "Could not process that image.", message);
    }
  }, { description: "Apply a blur effect to an image." });

  registerCommand("greyscale", async ({ sock, jid, message }) => {
    const target = getImage(message);

    if (!target) {
      return reply(sock, jid, "Send or reply to an image with .greyscale.", message);
    }

    try {
      const buffer = await downloadMediaMessage(
        target,
        "buffer",
        {},
        { logger: sock.logger }
      );

      const result = await sharp(buffer)
        .greyscale()
        .jpeg({ quality: 90 })
        .toBuffer();

      await sock.sendMessage(
        jid,
        { image: result, caption: "🖤 Greyscale effect." },
        { quoted: message }
      );
    } catch (error) {
      console.error("Greyscale error:", error);
      await reply(sock, jid, "Could not process that image.", message);
    }
  }, { description: "Convert an image to black and white." });

  registerCommand("flipimage", async ({ sock, jid, message }) => {
    const target = getImage(message);

    if (!target) {
      return reply(sock, jid, "Send or reply to an image with .flipimage.", message);
    }

    try {
      const buffer = await downloadMediaMessage(
        target,
        "buffer",
        {},
        { logger: sock.logger }
      );

      const result = await sharp(buffer)
        .flop()
        .jpeg({ quality: 90 })
        .toBuffer();

      await sock.sendMessage(
        jid,
        { image: result, caption: "↔️ Image flipped." },
        { quoted: message }
      );
    } catch (error) {
      console.error("Flip image error:", error);
      await reply(sock, jid, "Could not process that image.", message);
    }
  }, { description: "Flip an image horizontally." });

  registerCommand("rotate", async ({ sock, jid, message, args }) => {
    const target = getImage(message);

    if (!target) {
      return reply(sock, jid, "Send or reply to an image with .rotate 90.", message);
    }

    const angle = Number(args[0] || 90);

    if (![90, 180, 270].includes(angle)) {
      return reply(sock, jid, "Choose 90, 180 or 270 degrees.", message);
    }

    try {
      const buffer = await downloadMediaMessage(
        target,
        "buffer",
        {},
        { logger: sock.logger }
      );

      const result = await sharp(buffer)
        .rotate(angle)
        .jpeg({ quality: 90 })
        .toBuffer();

      await sock.sendMessage(
        jid,
        { image: result, caption: `🔄 Rotated ${angle}°.` },
        { quoted: message }
      );
    } catch (error) {
      console.error("Rotate error:", error);
      await reply(sock, jid, "Could not rotate that image.", message);
    }
  }, { description: "Rotate an image by 90, 180 or 270 degrees." });

}
