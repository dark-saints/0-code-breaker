const config = require('../../config');
const { error } = require('../utils/reply');
const { isBanned } = require('../middleware/permission');

async function handleMessage(sock, m, commands) {
  if (!m?.message || m.key.fromMe) return;
  const jid = m.key.remoteJid;
  const text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '';
  if (!text.startsWith(config.prefix)) return;

  const sender = m.key.participant || m.key.remoteJid;
  if (await isBanned(sender)) return;

  const args = text.slice(config.prefix.length).trim().split(/\s+/);
  const cmdName = args.shift().toLowerCase();
  const cmd = commands.get(cmdName);
  if (!cmd) return;

  const reply = (t) => sock.sendMessage(jid, { text: t }, { quoted: m });
  const ctx = { sock, m, jid, sender, args, text, reply, isGroup: jid.endsWith('@g.us') };

  try { await cmd.execute(ctx); }
  catch (e) {
    console.log('[CMD ERROR]', cmdName, e.message);
    await reply(error(e.message || 'Command failed'));
  }
}

module.exports = { handleMessage };
