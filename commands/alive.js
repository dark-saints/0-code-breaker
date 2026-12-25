/**
 * 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ · .alive — system status card
 */
const os = require('os');
const fs = require('fs');
const path = require('path');
const settings = require('../settings');
const { channelInfo, DIVIDER, uptime, memoryUsage, botMode, now, BRAND, terminalHeader } = require('../lib/ui');

async function aliveCommand(sock, chatId, message) {
    try {
        const botNumber = String(sock?.user?.id || '').split(':')[0].split('@')[0].replace(/\D/g, '');
        const card = `${terminalHeader('SYSTEM STATUS · ONLINE', [
            `🟢 VERSION  v${settings.version}`,
            `🟢 OWNER    ${sock?.user?.name || settings.botOwner}`,
            `🟢 NUMBER   ${botNumber ? '+' + botNumber : 'connected'}`,
            `🟢 MODE     ${botMode()}`,
            `🟢 UPTIME   ${uptime()}`,
            `🟢 RUNTIME  ${os.platform()} ${os.arch()} · ${process.version}`,
            `🟢 MEMORY   ${memoryUsage()}`,
            `🟢 TIME     ${now()}`
        ])}

${DIVIDER}
🟢 *FEATURES*
${DIVIDER}
${[
    '🛡️ Group management & anti-spam',
    '📥 Music, video & social downloads',
    '🤖 AI chat & image generation',
    '🎨 Stickers, logos & photo effects',
    '🎮 Games, fun & social tools'
].map((feature, index, features) => `  ${index === features.length - 1 ? '└' : '├'} ${feature}`).join('\n')}

> Type *.menu* to browse the vertical command list`;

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
