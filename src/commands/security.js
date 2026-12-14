const { info, error } = require('../utils/reply');
const { getUser } = require('../middleware/permission');
const { Group } = require('../database/db');

async function getGroup(jid) {
  const [g] = await Group.findOrCreate({ where: { jid }, defaults: { jid } });
  return g;
}

module.exports = [
  { name: 'antilink', execute: async (ctx) => {
    if (!ctx.isGroup) return ctx.reply(error('Groups only'));
    const on = (ctx.args[0] || '').toLowerCase() === 'on';
    const g = await getGroup(ctx.jid);
    g.antilink = on; await g.save();
    await ctx.reply(info(`Antilink: ${on ? 'ON' : 'OFF'}`));
  }},
  { name: 'welcome', execute: async (ctx) => {
    if (!ctx.isGroup) return ctx.reply(error('Groups only'));
    const on = (ctx.args[0] || '').toLowerCase() === 'on';
    const g = await getGroup(ctx.jid);
    g.welcome = on; await g.save();
    await ctx.reply(info(`Welcome: ${on ? 'ON' : 'OFF'}`));
  }},
  { name: 'goodbye', execute: async (ctx) => {
    if (!ctx.isGroup) return ctx.reply(error('Groups only'));
    const on = (ctx.args[0] || '').toLowerCase() === 'on';
    const g = await getGroup(ctx.jid);
    g.goodbye = on; await g.save();
    await ctx.reply(info(`Goodbye: ${on ? 'ON' : 'OFF'}`));
  }},
  { name: 'warn', execute: async (ctx) => {
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '');
    if (!num) return ctx.reply(error('Usage: .warn 2547xxxxxxx reason'));
    const u = await getUser(num + '@s.whatsapp.net');
    u.warnings += 1; await u.save();
    await ctx.reply(info(`Warned @${num} - Warnings: ${u.warnings}/3`));
    if (u.warnings >= 3 && ctx.isGroup) {
      await ctx.sock.groupParticipantsUpdate(ctx.jid, [num + '@s.whatsapp.net'], 'remove');
      u.warnings = 0; await u.save();
      await ctx.reply(info(`Kicked @${num} for 3 warnings`));
    }
  }},
  { name: 'warnings', aliases: ['warns'], execute: async (ctx) => {
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '') || ctx.sender.split('@')[0];
    const u = await getUser(num + '@s.whatsapp.net');
    await ctx.reply(info(`@${num} warnings: ${u.warnings}/3`));
  }},
  { name: 'resetwarn', execute: async (ctx) => {
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '');
    if (!num) return ctx.reply(error('Usage: .resetwarn 2547xxxxxxx'));
    const u = await getUser(num + '@s.whatsapp.net');
    u.warnings = 0; await u.save();
    await ctx.reply(info(`Warnings reset for @${num}`));
  }},
  { name: 'ban', execute: async (ctx) => {
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '');
    if (!num) return ctx.reply(error('Usage: .ban 2547xxxxxxx'));
    const u = await getUser(num + '@s.whatsapp.net');
    u.banned = true; await u.save();
    await ctx.reply(info(`Banned @${num} from bot`));
  }},
  { name: 'unban', execute: async (ctx) => {
    const num = (ctx.args[0] || '').replace(/[^0-9]/g, '');
    if (!num) return ctx.reply(error('Usage: .unban 2547xxxxxxx'));
    const u = await getUser(num + '@s.whatsapp.net');
    u.banned = false; await u.save();
    await ctx.reply(info(`Unbanned @${num}`));
  }},
];
