/**
 * 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ · .channel / .newsletter / .support
 */
const settings = require('../settings');
const { channelInfo, BRAND } = require('../lib/ui');

async function channelCommand(sock, chatId, message) {
    const link = settings.channelLink
        ? `\n🔗 Follow: ${settings.channelLink}`
        : `\n🆔 Newsletter JID: ${BRAND.newsletterJid}\nSet CHANNEL_LINK in .env to show a public invite URL.`;
    const text = `📢 Official WhatsApp Channel · ${BRAND.name}${link}\nStay in the know, wherever you go.`;

    await sock.sendMessage(chatId, { text, ...channelInfo }, { quoted: message });
}

async function supportCommand(sock, chatId, message) {
    const text = settings.supportGroup
        ? `🛟 Support Group\n🔗 ${settings.supportGroup}\nNeed help? Join and ask — our team will assist you.`
        : `🛟 Support\nOwner: ${settings.botOwner}\nUse .owner for the contact card or .menu for commands.`;

    await sock.sendMessage(chatId, { text, ...channelInfo }, { quoted: message });
}

module.exports = { channelCommand, supportCommand };
