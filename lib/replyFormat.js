const MENU_HEADER = 'COMMAND CENTER · SYSTEM ONLINE';

function formatReplyText(text) {
    if (text.includes(MENU_HEADER)) return text;

    const frameLine = /^(?:[╭╮╰╯╔╗╚╝╠╣╦╩╬┌┐└┘├┤┬┴┼┏┓┗┛┣┫┳┻╋].*[╭╮╰╯╔╗╚╝╠╣╦╩╬┌┐└┘├┤┬┴┼┏┓┗┛┣┫┳┻╋]|\+[-=+]+\+)$/u;
    const dividerLine = /^[\s┄┅┈┉─━═╍╏╌╴╶╸╺_·•-]+$/u;

    return text
        .split(/\r?\n/)
        .filter(line => {
            const trimmed = line.trim();
            return !frameLine.test(trimmed) && !dividerLine.test(trimmed);
        })
        .map(line => line.replace(/^\s*[┃│║|]\s?/, '').replace(/\s*[┃│║|]\s*$/, ''))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function formatReplyContent(content) {
    if (!content || typeof content !== 'object' || Array.isArray(content)) return content;

    const formatted = { ...content };
    for (const key of ['text', 'caption']) {
        if (typeof formatted[key] === 'string') {
            formatted[key] = formatReplyText(formatted[key]);
        }
    }
    return formatted;
}

module.exports = { formatReplyText, formatReplyContent };
