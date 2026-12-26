const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { formatReplyContent, formatReplyText } = require('../lib/replyFormat');
const {
    listNumberSessionDirs,
    listExpiredPairingSessionDirs,
    listPersistedSessionDirs,
    removeSessionDirectory,
    createPairingRateLimiter
} = require('../lib/pairingSessions');
const { createMessageDeduper } = require('../lib/messageDeduper');
const {
    getDisabledCommands,
    getMessageCommandName,
    isSessionCommandEnabled,
    updateSessionCommands
} = require('../lib/sessionCommands');

test('removes decorative frames and dividers from replies', () => {
    const text = '╭────────────╮\n│ ⚡ Status  │\n╰────────────╯\n\n\nOnline\n────────────';
    assert.equal(formatReplyText(text), '⚡ Status\n\nOnline');
    assert.equal(formatReplyText('+----------+\n| Ready    |\n+----------+'), 'Ready');
});

test('leaves the menu frame untouched and formats captions without mutating input', () => {
    const menu = '╭━━━╮\nCOMMAND CENTER · SYSTEM ONLINE\n╰━━━╯';
    assert.equal(formatReplyText(menu), menu);

    const content = { caption: '╭────╮\n│ Sticker │\n╰────╯', sticker: Buffer.from('sticker') };
    const formatted = formatReplyContent(content);
    assert.equal(formatted.caption, 'Sticker');
    assert.equal(content.caption, '╭────╮\n│ Sticker │\n╰────╯');
    assert.equal(formatted.sticker, content.sticker);
});

test('deduplicates within a session while allowing independent sessions to reply', () => {
    const shouldProcess = createMessageDeduper({ ttlMs: 1000, maxEntries: 3 });
    assert.equal(shouldProcess('device-1', 'group@g.us', 'message-1', 10), true);
    assert.equal(shouldProcess('device-1', 'group@g.us', 'message-1', 20), false);
    assert.equal(shouldProcess('device-2', 'group@g.us', 'message-1', 20), true);
    assert.equal(shouldProcess('device-2', 'other@g.us', 'message-1', 20), true);
    assert.equal(shouldProcess('device-1', 'group@g.us', 'message-1', 1020), true);
});

test('finds legacy and nested sessions, and identifies stale unregistered pairings', t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'code-breaker-sessions-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));

    const accountDir = path.join(root, '254794648028');
    const legacyDir = accountDir;
    const firstDevice = path.join(accountDir, 'device-one');
    const secondDevice = path.join(accountDir, 'device-two');
    const expiredDevice = path.join(accountDir, 'device-expired');
    for (const dir of [legacyDir, firstDevice, secondDevice]) {
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'creds.json'), JSON.stringify({ registered: true }));
    }
    fs.mkdirSync(expiredDevice, { recursive: true });
    const expiredCreds = path.join(expiredDevice, 'creds.json');
    fs.writeFileSync(expiredCreds, JSON.stringify({ registered: false }));
    fs.utimesSync(expiredCreds, new Date(0), new Date(0));
    fs.mkdirSync(path.join(root, 'unrelated-directory'));

    assert.deepEqual(listNumberSessionDirs(root, '254794648028'), [legacyDir, expiredDevice, firstDevice, secondDevice]);
    assert.deepEqual(listExpiredPairingSessionDirs(root, '254794648028', 60_000, 60_000), [expiredDevice]);
    assert.deepEqual(listPersistedSessionDirs(root), [legacyDir, expiredDevice, firstDevice, secondDevice]);
    assert.throws(() => removeSessionDirectory(root, root), /Refusing to remove the sessions root/);

    removeSessionDirectory(root, legacyDir);
    assert.equal(fs.existsSync(path.join(legacyDir, 'creds.json')), false);
    assert.equal(fs.existsSync(path.join(firstDevice, 'creds.json')), true);
});

test('limits repeated pairing attempts per number without blocking after the window', () => {
    const allowAttempt = createPairingRateLimiter({ limit: 2, windowMs: 1000 });
    assert.equal(allowAttempt('2547', 10), true);
    assert.equal(allowAttempt('2547', 20), true);
    assert.equal(allowAttempt('2547', 30), false);
    assert.equal(allowAttempt('2548', 30), true);
    assert.equal(allowAttempt('2547', 1010), true);
});

test('stores command access independently for each linked device session', t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'code-breaker-command-access-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const firstSession = path.join(root, 'device-1');
    const secondSession = path.join(root, 'device-2');
    const knownCommands = ['kick', 'ping', 'menu', 'help'];

    updateSessionCommands(firstSession, 'disable', ['kick', 'remove'], knownCommands);
    updateSessionCommands(secondSession, 'disable', ['ping'], knownCommands);

    assert.deepEqual(getDisabledCommands(firstSession), ['kick']);
    assert.deepEqual(getDisabledCommands(secondSession), ['ping']);
    assert.equal(isSessionCommandEnabled(firstSession, 'kick'), false);
    assert.equal(isSessionCommandEnabled(firstSession, 'remove'), false);
    assert.equal(isSessionCommandEnabled(firstSession, 'menu'), true);
    assert.equal(isSessionCommandEnabled(secondSession, 'kick'), true);
    assert.equal(isSessionCommandEnabled(secondSession, 'ping'), false);
    assert.throws(
        () => updateSessionCommands(firstSession, 'disable', ['menu'], knownCommands),
        /Unknown or protected command/
    );

    updateSessionCommands(firstSession, 'enable', ['remove'], knownCommands);
    assert.equal(isSessionCommandEnabled(firstSession, 'kick'), true);
});

test('recognizes per-session settings commands with configured prefixes', () => {
    const message = { message: { conversation: '!sessioncmd device-2 disable kick' } };
    assert.equal(getMessageCommandName(message, '!'), 'sessioncmd');
});
