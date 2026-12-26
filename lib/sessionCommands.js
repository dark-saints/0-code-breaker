const fs = require('fs');
const path = require('path');

const SETTINGS_FILE = 'bot-settings.json';
const ALWAYS_ENABLED = new Set(['help', 'menu', 'sessioncmd']);
const COMMAND_ALIASES = { remove: 'kick' };

function readSessionCommands(sessionDir) {
    if (!sessionDir) return { disabledCommands: [] };
    const settingsPath = path.join(sessionDir, SETTINGS_FILE);
    if (!fs.existsSync(settingsPath)) return { disabledCommands: [] };

    const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    return {
        disabledCommands: Array.isArray(settings.disabledCommands)
            ? settings.disabledCommands.filter(command => typeof command === 'string')
            : []
    };
}

function getDisabledCommands(sessionDir) {
    return readSessionCommands(sessionDir).disabledCommands;
}

function isSessionCommandEnabled(sessionDir, command) {
    const commandName = String(command || '').toLowerCase().replace(/^[./!#]+/, '');
    if (!commandName || ALWAYS_ENABLED.has(commandName)) return true;
    const canonicalName = COMMAND_ALIASES[commandName] || commandName;
    const disabledCommands = new Set(getDisabledCommands(sessionDir));
    return !disabledCommands.has(commandName) && !disabledCommands.has(canonicalName);
}

function updateSessionCommands(sessionDir, action, commands, commandNames) {
    if (!sessionDir) throw new Error('This socket does not have a persistent session directory.');
    if (!['enable', 'disable'].includes(action)) throw new Error('Action must be enable or disable.');

    const knownCommands = new Set([...commandNames, 'remove', 'sessioncmd']);
    const normalizedCommands = [...new Set(commands.map(command =>
        String(command).toLowerCase().replace(/^[./!#]+/, '')
    ))];
    const invalidCommands = normalizedCommands.filter(command =>
        !knownCommands.has(command) || ALWAYS_ENABLED.has(command)
    );
    if (invalidCommands.length) {
        throw new Error(`Unknown or protected command(s): ${invalidCommands.join(', ')}`);
    }
    if (!normalizedCommands.length) throw new Error('Provide at least one command.');

    const disabledCommands = new Set(getDisabledCommands(sessionDir));
    for (const command of normalizedCommands) {
        const canonicalName = COMMAND_ALIASES[command] || command;
        if (action === 'disable') {
            disabledCommands.add(canonicalName);
        } else {
            disabledCommands.delete(command);
            disabledCommands.delete(canonicalName);
        }
    }

    fs.mkdirSync(sessionDir, { recursive: true });
    fs.writeFileSync(path.join(sessionDir, SETTINGS_FILE), JSON.stringify({
        disabledCommands: [...disabledCommands].sort()
    }, null, 2) + '\n');
    return [...disabledCommands].sort();
}

function getMessageCommandName(message, prefix) {
    const text = (
        message?.message?.conversation ||
        message?.message?.extendedTextMessage?.text ||
        message?.message?.imageMessage?.caption ||
        message?.message?.videoMessage?.caption ||
        ''
    ).trim();
    if (!text) return '';

    const configuredPrefix = String(prefix || '');
    const withoutPrefix = configuredPrefix && text.startsWith(configuredPrefix)
        ? text.slice(configuredPrefix.length)
        : text.replace(/^[./!#]/, '');
    return withoutPrefix.split(/\s+/, 1)[0].toLowerCase();
}

module.exports = {
    getDisabledCommands,
    getMessageCommandName,
    isSessionCommandEnabled,
    updateSessionCommands
};
