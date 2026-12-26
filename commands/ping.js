const { channelInfo, uptime } = require('../lib/ui');

async function pingCommand(sock, chatId, message) {
    try {
        const start = Date.now();
        await sock.sendMessage(chatId, { react: { text: '⚡', key: message.key } }).catch(() => {});
        const ping = Date.now() - start;

        await sock.sendMessage(
            chatId,
            { text: `⚡ Pong: ${ping} ms · ${uptime()}\n🚀 Quick and slick, running smooth.`, ...channelInfo },
            { quoted: message }
        );
    } catch (error) {
        console.error('[ping]', error);
        await sock.sendMessage(chatId, { text: '❌ Could not check the connection. Please try again.', ...channelInfo });
    }
}

module.exports = pingCommand;
