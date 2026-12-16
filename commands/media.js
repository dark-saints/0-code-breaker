
import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";
import { downloadMediaMessage } from "baileys";
import sharp from "sharp";

const PACK_NAME = "𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ\n\n\n\n\n\n\n\n\n𓀗𓁇𓁋";

function getQuotedMessage(message) {
  const context = message.message?.extendedTextMessage?.contextInfo;

  if (context?.quotedMessage) {
    return {
      key: {
        remoteJid: message.key.remoteJid,
        id: context.stanzaId,
        participant: context.participant
      },
      message: context.quotedMessage
    };
  }

  return null;
}

function getMediaMessage(message) {
  const quoted = getQuotedMessage(message);
  return quoted || message;
}

function getMediaType(message) {
  const msg = message?.message || {};
  return (
    msg.imageMessage ? "image" :
    msg.videoMessage ? "video" :
    msg.stickerMessage ? "sticker" :
    null
  );
}

export function registerMediaCommands() {

  registerCommand("sticker", async ({ sock, jid, message }) => {
    const target = getMediaMessage(message);
    const type = getMediaType(target);

    if (type !== "image" && type !== "video") {
      return reply(
        sock,
        jid,
        "Send an image with .sticker or reply to an image with .sticker.",
        message
      );
    }

    if (type === "video") {
      return reply(
        sock,
        jid,
        "Video stickers will be added after animated-sticker support is configured.",
        message
      );
    }

    try {
      const buffer = await downloadMediaMessage(
        target,
        "buffer",
        {},
        { logger: sock.logger }
      );

      const webp = await sharp(buffer)
        .resize(512, 512, {
          fit: "contain",
          background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .webp({ quality: 85 })
        .toBuffer();

      const author = sock.user?.name || "CODE BREAKER User";

      await sock.sendMessage(
        jid,
        { sticker: webp },
        {
          packname: PACK_NAME,
          author
        }
      );
    } catch (error) {
      console.error("Sticker error:", error);
      await reply(sock, jid, "Could not create the sticker. Try another image.", message);
    }
  }, { description: "Create a branded sticker from an image." });

  registerCommand("toimage", async ({ sock, jid, message }) => {
    const target = getMediaMessage(message);

    if (getMediaType(target) !== "sticker") {
      return reply(sock, jid, "Reply to a sticker with .toimage.", message);
    }

    try {
      const buffer = await downloadMediaMessage(
        target,
        "buffer",
        {},
        { logger: sock.logger }
      );

      const image = await sharp(buffer)
        .png()
        .toBuffer();

      await sock.sendMessage(
        jid,
        {
          image,
          caption: "Converted by CODE BREAKER."
        },
        { quoted: message }
      );
    } catch (error) {
      console.error("Sticker conversion error:", error);
      await reply(sock, jid, "Could not convert that sticker.", message);
    }
  }, { description: "Convert a sticker into a PNG image." });

  registerCommand("take", async ({ sock, jid, message, args }) => {
    const target = getMediaMessage(message);

    if (getMediaType(target) !== "sticker") {
      return reply(sock, jid, "Reply to a sticker with .take Your Name.", message);
    }

    try {
      const buffer = await downloadMediaMessage(
        target,
        "buffer",
        {},
        { logger: sock.logger }
      );

      const webp = await sharp(buffer)
        .webp({ quality: 85 })
        .toBuffer();

      const author = args.join(" ").trim() || "CODE BREAKER User";

      await sock.sendMessage(
        jid,
        { sticker: webp },
        {
          packname: PACK_NAME,
          author
        }
      );
    } catch (error) {
      console.error("Take sticker error:", error);
      await reply(sock, jid, "Could not update the sticker details.", message);
    }
  }, { description: "Rebrand a sticker with your chosen author name." });

}
