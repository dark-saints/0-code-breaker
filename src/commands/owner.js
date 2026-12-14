const config = require('../../config');
const { info, error } = require('../utils/reply');
const { isOwner, isSudo, getUser } = require('../middleware/permission');

async function needOwner(ctx) {
  if (!isOwner(ctx.sender) && !await isSudo(ctx.sender)) {
    await ctx.reply(error('Owner only'));
    return false;
  }
  return true;
}

module.exports = [
  { name: 'mode', execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    const m = (ctx.args[0] || '').toLowerCase();
    if (!['public','private','self'].includes(m)) return ctx.reply(error('Usage: .mode public / private'));
    config.mode = m;
    await ctx.reply(info(`Mode set to: ${m}`));
  }},
  { name: 'restart', execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    await ctx.reply(info('Restarting..._'));
    process.exit(0);
  }},
  { name: 'shutdown', execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    await ctx.reply(info('Shutting down..._'));
    process.exit(0);
  }},
  { name: 'broadcast', aliases: ['bc'], execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    const msg = ctx.args.join(' ');
    if (!msg) return ctx.reply(error('Usage: .broadcast Your message'));
    await ctx.reply(info('Broadcast sent to this chat (full broadcast needs group list - next upgrade)'));
    await ctx.sock.sendMessage(ctx.jid, { text: `┌─── 𓈆 BROADCAST ───┐\n│ > ${msg}\n└──────────────────┘` });
  }},
  { name: 'addsudo', execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '');
    if (!num) return ctx.reply(error('Usage: .addsudo 2547xxxxxxx'));
    const u = await getUser(num + '@s.whatsapp.net');
    u.isSudo = true; await u.save();
    await ctx.reply(info(`Added sudo: ${num}`));
  }},
  { name: 'delsudo', execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '');
    if (!num) return ctx.reply(error('Usage: .delsudo 2547xxxxxxx'));
    const u = await getUser(num + '@s.whatsapp.net');
    u.isSudo = false; await u.save();
    await ctx.reply(info(`Removed sudo: ${num}`));
  }},
  { name: 'listsudo', execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    const { User } = require('../database/db');
    const list = await User.findAll({ where: { isSudo: true } });
    await ctx.reply(info(list.length ? 'Sudos:\n' + list.map(u => u.jid).join('\n') : 'No sudos yet'));
  }},
  { name: 'block', execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '');
    if (!num) return ctx.reply(error('Usage: .block 2547xxxxxxx'));
    await ctx.sock.updateBlockStatus(num + '@s.whatsapp.net', 'block');
    await ctx.reply(info(`Blocked ${num}`));
  }},
  { name: 'unblock', execute: async (ctx) => {
    if (!await needOwner(ctx)) return;
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '');
    if (!num) return ctx.reply(error('Usage: .unblock 2547xxxxxxx'));
    await ctx.sock.updateBlockStatus(num + '@s.whatsapp.net', 'unblock');
    await ctx.reply(info(`Unblocked ${num}`));
  }},
];
