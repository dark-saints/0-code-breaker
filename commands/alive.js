const settings = require('../settings');
const { channelInfo, uptime, botMode } = require('../lib/ui');

async function aliveCommand(sock, chatId, message) {
    try {
        const text = `✅ Online and ready to go ⚡\n⏱️ Uptime: ${uptime()}\n🤖 Mode: ${botMode()} · v${settings.version}\n🚀 Fast replies, smooth flow.`;
        await sock.sendMessage(chatId, { text, ...channelInfo }, { quoted: message });
    } catch (error) {
        console.error('[alive]', error);
        await sock.sendMessage(
            chatId,
            { text: '✅ Online and ready to go ⚡' , ...channelInfo },
            { quoted: message }
        );
    }
}

module.exports = aliveCommand;
