const fs = require('fs');
const path = require('path');

function listNumberSessionDirs(sessionsRoot, number) {
    const accountDir = path.join(sessionsRoot, number);
    if (!fs.existsSync(accountDir)) return [];

    const sessions = [];
    if (fs.existsSync(path.join(accountDir, 'creds.json'))) sessions.push(accountDir);

    for (const entry of fs.readdirSync(accountDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const sessionDir = path.join(accountDir, entry.name);
        if (fs.existsSync(path.join(sessionDir, 'creds.json'))) sessions.push(sessionDir);
    }
    return sessions;
}

function listExpiredPairingSessionDirs(sessionsRoot, number, now = Date.now(), maxAgeMs = 15 * 60 * 1000) {
    return listNumberSessionDirs(sessionsRoot, number).filter(sessionDir => {
        try {
            const credsPath = path.join(sessionDir, 'creds.json');
            const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
            const registered = creds.registered === true;
            const expired = now - fs.statSync(credsPath).mtimeMs >= maxAgeMs;
            return !registered && expired;
        } catch (error) {
            console.error(`[sessions] Could not inspect pairing session ${sessionDir}:`, error.message);
            return false;
        }
    });
}

function listPersistedSessionDirs(sessionsRoot) {
    const sessions = [];
    for (const entry of fs.readdirSync(sessionsRoot, { withFileTypes: true })) {
        if (!entry.isDirectory() || !/^\d{8,15}$/.test(entry.name)) continue;
        sessions.push(...listNumberSessionDirs(sessionsRoot, entry.name));
    }
    return sessions;
}

function removeSessionDirectory(sessionsRoot, sessionDir) {
    const root = path.resolve(sessionsRoot);
    const resolvedDir = path.resolve(sessionDir);
    const relative = path.relative(root, resolvedDir);
    if (!relative) throw new Error('Refusing to remove the sessions root directory.');
    const isWithinSessionsRoot = relative && !relative.startsWith(`..${path.sep}`) && relative !== '..';
    if (!isWithinSessionsRoot) {
        fs.rmSync(resolvedDir, { recursive: true, force: true });
        return;
    }

    const isLegacyNumberSession = path.dirname(resolvedDir) === root && /^\d{8,15}$/.test(path.basename(resolvedDir));
    if (isLegacyNumberSession) {
        for (const entry of fs.readdirSync(resolvedDir, { withFileTypes: true })) {
            if (entry.isDirectory() && !entry.isSymbolicLink()) continue;
            fs.rmSync(path.join(resolvedDir, entry.name), { recursive: true, force: true });
        }
        return;
    }

    fs.rmSync(resolvedDir, { recursive: true, force: true });
}

function createPairingRateLimiter({ limit = 5, windowMs = 15 * 60 * 1000, maxNumbers = 5_000 } = {}) {
    const attemptsByNumber = new Map();

    return (number, now = Date.now()) => {
        const recentAttempts = (attemptsByNumber.get(number) || [])
            .filter(timestamp => now - timestamp < windowMs);
        if (recentAttempts.length >= limit) {
            attemptsByNumber.set(number, recentAttempts);
            return false;
        }

        recentAttempts.push(now);
        attemptsByNumber.delete(number);
        attemptsByNumber.set(number, recentAttempts);
        while (attemptsByNumber.size > maxNumbers) {
            attemptsByNumber.delete(attemptsByNumber.keys().next().value);
        }
        return true;
    };
}

module.exports = {
    listNumberSessionDirs,
    listExpiredPairingSessionDirs,
    listPersistedSessionDirs,
    removeSessionDirectory,
    createPairingRateLimiter
};
