/**
 * 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ · .alive — system status card
 */
const os = require('os');
const fs = require('fs');
const path = require('path');
const settings = require('../settings');
const { channelInfo, DIVIDER, uptime, memoryUsage, botMode, now, BRAND } = require('../lib/ui');

async function aliveCommand(sock, chatId, message) {
    try {
        const card = `╭─────────────────────────╮
│   ⚡ *${BRAND.name}*
│   _Next-Generation WhatsApp Bot_
╰─────────────────────────╯

${DIVIDER}
🟢 *STATUS* · _Online & Operational_
${DIVIDER}

  ◆ Version  : *${settings.version}*
  ◆ Mode     : *${botMode()}*
  ◆ Uptime   : *${uptime()}*
  ◆ Platform : *${os.platform()} ${os.arch()}*
  ◆ Node.js  : *${process.version}*
  ◆ Memory   : *${memoryUsage()}*
  ◆ Time     : *${now()}*

${DIVIDER}
✨ *WHAT I CAN DO*
${DIVIDER}
  › 🛡️  Group management & anti-spam
  › 📥  Music, video & social downloader
  › 🤖  AI chat & image generation
  › 🎨  Stickers, logos & photo effects
  › 🎮  Games, fun & social tools

> Type *.menu* to see every command`;

        const imagePath = path.join(__dirname, '../assets/bot_image.jpg');
        const payload = fs.existsSync(imagePath)
            ? { image: fs.readFileSync(imagePath), caption: card }
            : { text: card };

        await sock.sendMessage(chatId, { ...payload, ...channelInfo }, { quoted: message });
    } catch (error) {
        console.error('[alive]', error);
        await sock.sendMessage(
            chatId,
            { text: `✅ *${BRAND.name}* is alive and running!`, ...channelInfo },
            { quoted: message }
        );
    }
}

module.exports = aliveCommand;
