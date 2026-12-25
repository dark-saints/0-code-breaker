const { setAntilink, getAntilink, removeAntilink } = require('../lib/index');
const isAdmin = require('../lib/isAdmin');
const { getAntilinkSetting } = require('../lib/antilinkHelper');
const { channelInfo, terminalHeader } = require('../lib/ui');
const { getPrefix } = require('../lib/prefix');

function card(title, lines) {
    return `${terminalHeader('LINK GUARD · CONFIGURATION', [`🟢 ${title}`])}\n\n${lines.join('\n')}`;
}

async function reply(sock, chatId, message, title, lines) {
    await sock.sendMessage(
        chatId,
        { text: card(title, lines), ...channelInfo },
        { quoted: message }
    );
}

async function handleAntilinkCommand(sock, chatId, userMessage, senderId, isSenderAdmin, message) {
    try {
        if (!isSenderAdmin) {
            await reply(sock, chatId, message, 'ADMIN ACCESS REQUIRED', ['Only group admins can configure link protection.']);
            return;
        }

        const prefix = getPrefix() || '.';
        const args = userMessage.trim().split(/\s+/).slice(1).map(arg => arg.toLowerCase());
        const action = args[0];

        if (!action) {
            await reply(sock, chatId, message, 'SETUP', [
                `› ${prefix}antilink on`,
                `› ${prefix}antilink set delete | kick | warn`,
                `› ${prefix}antilink get`,
                `› ${prefix}antilink off`
            ]);
            return;
        }

        switch (action) {
            case 'on':
                const existingConfig = await getAntilink(chatId, 'on');
                if (existingConfig?.enabled) {
                    await reply(sock, chatId, message, 'ALREADY ACTIVE', ['Link protection is already on.']);
                    return;
                }
                const result = await setAntilink(chatId, 'on', 'delete');
                await reply(sock, chatId, message, result ? 'PROTECTION ACTIVE' : 'UPDATE FAILED', [
                    result ? 'Links will be deleted.' : 'Could not enable link protection.'
                ]);
                break;

            case 'off':
                const removed = await removeAntilink(chatId, 'on');
                await reply(sock, chatId, message, removed ? 'PROTECTION OFF' : 'UPDATE FAILED', [
                    removed ? 'Link protection has been turned off.' : 'Could not disable link protection.'
                ]);
                break;

            case 'set':
                if (args.length < 2) {
                    await reply(sock, chatId, message, 'CHOOSE AN ACTION', [
                        `› ${prefix}antilink set delete`,
                        `› ${prefix}antilink set kick`,
                        `› ${prefix}antilink set warn`
                    ]);
                    return;
                }
                const setAction = args[1];
                if (!['delete', 'kick', 'warn'].includes(setAction)) {
                    await reply(sock, chatId, message, 'INVALID ACTION', ['Choose delete, kick, or warn.']);
                    return;
                }
                const setResult = await setAntilink(chatId, 'on', setAction);
                await reply(sock, chatId, message, setResult ? 'ACTION UPDATED' : 'UPDATE FAILED', [
                    setResult ? `Detected links will ${setAction === 'kick' ? 'remove the sender' : setAction}.` : 'Could not update link protection.'
                ]);
                break;

            case 'get':
                const status = await getAntilink(chatId, 'on');
                await reply(sock, chatId, message, 'CURRENT SETTINGS', [
                    `🟢 STATUS  ${status?.enabled ? 'ON' : 'OFF'}`,
                    `🟢 ACTION  ${status?.action || 'Not set'}`
                ]);
                break;

            default:
                await reply(sock, chatId, message, 'UNKNOWN OPTION', [`Use ${prefix}antilink to view setup.`]);
        }
    } catch (error) {
        console.error('Error in antilink command:', error);
        await reply(sock, chatId, message, 'COMMAND FAILED', ['Could not update link protection. Please try again.']);
    }
}

async function handleLinkDetection(sock, chatId, message, userMessage, senderId) {
    const antilinkSetting = getAntilinkSetting(chatId);
    if (antilinkSetting === 'off') return;
    if (!senderId || !userMessage || typeof userMessage !== 'string') return;
    const { isSenderAdmin, isBotAdmin } = await isAdmin(sock, chatId, senderId);
    if (isSenderAdmin || !isBotAdmin) return;

    let shouldDelete = false;

    const linkPatterns = {
        whatsappGroup: /chat\.whatsapp\.com\/[A-Za-z0-9]{20,}/i,
        whatsappChannel: /wa\.me\/channel\/[A-Za-z0-9]{20,}/i,
        telegram: /t\.me\/[A-Za-z0-9_]+/i,
        // Matches:
        // - Full URLs with protocol (http/https)
        // - URLs starting with www.
        // - Bare domains anywhere in the string, even when attached to text
        //   e.g., "helloinstagram.comworld" or "testhttps://x.com"
        allLinks: /https?:\/\/\S+|www\.\S+|(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/i,
    };

    // Detect WhatsApp Group links
    if (antilinkSetting === 'whatsappGroup') {
        console.log('WhatsApp group link protection is enabled.');
        if (linkPatterns.whatsappGroup.test(userMessage)) {
            console.log('Detected a WhatsApp group link!');
            shouldDelete = true;
        }
    } else if (antilinkSetting === 'whatsappChannel' && linkPatterns.whatsappChannel.test(userMessage)) {
        shouldDelete = true;
    } else if (antilinkSetting === 'telegram' && linkPatterns.telegram.test(userMessage)) {
        shouldDelete = true;
    } else if (antilinkSetting === 'allLinks' && linkPatterns.allLinks.test(userMessage)) {
        shouldDelete = true;
    }

    if (shouldDelete) {
        try {
            await sock.sendMessage(chatId, {
                delete: message.key,
            });
        } catch (error) {
            console.error('Failed to delete message:', error);
            return;
        }

        await sock.sendMessage(chatId, {
            text: `${terminalHeader('LINK GUARD · MODERATION', ['🟢 LINK REMOVED'])}\n\n@${senderId.split('@')[0]} links are not allowed here.`,
            mentions: [senderId],
            ...channelInfo
        });
    }
}

module.exports = {
    handleAntilinkCommand,
    handleLinkDetection,
};
