function createMessageDeduper({ ttlMs = 120_000, maxEntries = 5_000 } = {}) {
    const recentMessages = new Map();

    return (accountId, chatId, messageId, now = Date.now()) => {
        if (!accountId || !chatId || !messageId) return true;

        const key = `${accountId}:${chatId}:${messageId}`;
        const previous = recentMessages.get(key);
        if (previous && now - previous < ttlMs) return false;

        recentMessages.delete(key);
        recentMessages.set(key, now);
        while (recentMessages.size > maxEntries) {
            recentMessages.delete(recentMessages.keys().next().value);
        }
        return true;
    };
}

module.exports = { createMessageDeduper };
