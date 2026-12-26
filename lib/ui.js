/**
 * 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ · Shared UI helpers
 */
const os = require('os');
const BRAND = require('./brand');
const settings = require('../settings');

/** Forwarded-newsletter context attached to bot messages */
const channelInfo = {
    contextInfo: {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: BRAND.newsletterJid,
            newsletterName: BRAND.newsletterName,
            serverMessageId: -1
        }
    }
};

const DIVIDER = '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄';
const THIN = '─'.repeat(18);

function uptime(seconds = process.uptime()) {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return [d ? `${d}d` : '', h ? `${h}h` : '', m ? `${m}m` : '', `${s}s`]
        .filter(Boolean)
        .join(' ');
}

function bytes(n) {
    if (n > 1024 ** 3) return (n / 1024 ** 3).toFixed(2) + ' GB';
    if (n > 1024 ** 2) return (n / 1024 ** 2).toFixed(1) + ' MB';
    return (n / 1024).toFixed(0) + ' KB';
}

function memoryUsage() {
    const m = process.memoryUsage();
    return `${bytes(m.rss)} / ${bytes(os.totalmem())}`;
}

function botMode() {
    try {
        const data = JSON.parse(require('fs').readFileSync('./data/messageCount.json', 'utf8'));
        return data.isPublic ? 'PUBLIC' : 'PRIVATE';
    } catch {
        return String(settings.commandMode || 'public').toUpperCase();
    }
}

function now() {
    return new Date().toLocaleString('en-GB', { timeZone: process.env.TZ || 'Africa/Nairobi', hour12: false });
}

/** Plain optional footer; no decorative card or divider. */
function footer(extra = '') {
    const link = settings.channelLink ? `📢 ${settings.channelLink}` : '';
    return [extra, link].filter(Boolean).join('\n');
}

/** Plain title for direct replies. */
function title(sub = 'Next-Generation WhatsApp Bot') {
    return `⚡ ${BRAND.name}${sub ? ` · ${sub}` : ''}`;
}

/** Boxed header is reserved for the command menu. */
function terminalHeader(subtitle, details = []) {
    const rows = [subtitle, ...details].filter(Boolean);
    return `╭━━━〔 🟢 ${BRAND.name} 〕━━━╮\n${rows.map(row => `┃ ${row}`).join('\n')}\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;
}

function section(name, emoji = '•') {
    return `\n${emoji} *${name}*`;
}

/** Render a list of commands as a neat tree */
function tree(items) {
    return items.map((it, i) => (i === items.length - 1 ? `  └ ` : `  ├ `) + it).join('\n');
}

module.exports = {
    BRAND,
    channelInfo,
    DIVIDER,
    THIN,
    uptime,
    bytes,
    memoryUsage,
    botMode,
    now,
    footer,
    title,
    terminalHeader,
    section,
    tree
};
