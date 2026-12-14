const { info, error } = require('../utils/reply');

async function isAdmin(sock, jid, user) {
  try {
    const meta = await sock.groupMetadata(jid);
    const p = meta.participants.find(x => x.id === user);
    return p && (p.admin === 'admin' || p.admin === 'superadmin');
  } catch { return false; }
}
function getTarget(ctx) {
  const mentioned = ctx.m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
  if (mentioned) return mentioned;
  if (ctx.args[0]) return ctx.args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
  const quoted = ctx.m.message?.extendedTextMessage?.contextInfo?.participant;
  return quoted || null;
}
async function needGroup(ctx) {
  if (!ctx.isGroup) { await ctx.reply(error('This command works only in groups')); return false; }
  return true;
}

module.exports = [
  { name: 'kick', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    const t = getTarget(ctx);
    if (!t) return ctx.reply(error('Tag / reply / give number. Usage: .kick @user'));
    if (!await isAdmin(ctx.jid, ctx.sender)) return ctx.reply(error('You must be admin'));
    await ctx.sock.groupParticipantsUpdate(ctx.jid, [t], 'remove');
    await ctx.reply(`┌─── 𓈆 DONE_ ───┐\n│ > Kicked @${t.split('@')[0]}\n└──────────────────┘`,);
  }},
  { name: 'add', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    if (!ctx.args[0]) return ctx.reply(error('Usage: .add 2547xxxxxxx'));
    await ctx.sock.groupParticipantsUpdate(ctx.jid, [ctx.args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net'], 'add');
    await ctx.reply(info('Add request sent'));
  }},
  { name: 'promote', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    const t = getTarget(ctx); if (!t) return ctx.reply(error('Tag user'));
    await ctx.sock.groupParticipantsUpdate(ctx.jid, [t], 'promote');
    await ctx.reply(info(`Promoted @${t.split('@')[0]}`));
  }},
  { name: 'demote', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    const t = getTarget(ctx); if (!t) return ctx.reply(error('Tag user'));
    await ctx.sock.groupParticipantsUpdate(ctx.jid, [t], 'demote');
    await ctx.reply(info(`Demoted @${t.split('@')[0]}`));
  }},
  { name: 'tagall', aliases: ['hidetag'], execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    const meta = await ctx.sock.groupMetadata(ctx.jid);
    const ids = meta.participants.map(p => p.id);
    const msg = ctx.args.join(' ') || 'Attention everyone';
    await ctx.sock.sendMessage(ctx.jid, { text: `┌─── 𓈆 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ ───┐\n│ > ${msg}\n└──────────────────┘`, mentions: ids }, { quoted: ctx.m });
  }},
  { name: 'groupinfo', aliases: ['ginfo'], execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    const meta = await ctx.sock.groupMetadata(ctx.jid);
    await ctx.reply(info(`Group: ${meta.subject}\nMembers: ${meta.participants.length}\nID: ${meta.id}\nDesc: ${meta.desc || 'No desc'}`));
  }},
  { name: 'mute', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    await ctx.sock.groupSettingUpdate(ctx.jid, 'announcement');
    await ctx.reply(info('Group muted - only admins can send'));
  }},
  { name: 'unmute', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    await ctx.sock.groupSettingUpdate(ctx.jid, 'not_announcement');
    await ctx.reply(info('Group unmuted'));
  }},
  { name: 'open', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    await ctx.sock.groupSettingUpdate(ctx.jid, 'not_announcement');
    await ctx.reply(info('Group opened'));
  }},
  { name: 'close', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    await ctx.sock.groupSettingUpdate(ctx.jid, 'announcement');
    await ctx.reply(info('Group closed'));
  }},
  { name: 'grouplink', aliases: ['link'], execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    const code = await ctx.sock.groupInviteCode(ctx.jid);
    await ctx.reply(info(`Link: https://chat.whatsapp.com/${code}`));
  }},
  { name: 'revoke', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    await ctx.sock.groupRevokeInvite(ctx.jid);
    await ctx.reply(info('Group link revoked'));
  }},
  { name: 'setname', aliases: ['setgroupname'], execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    const name = ctx.args.join(' '); if (!name) return ctx.reply(error('Usage: .setname New Name'));
    await ctx.sock.groupUpdateSubject(ctx.jid, name);
    await ctx.reply(info('Group name updated'));
  }},
  { name: 'setdesc', execute: async (ctx) => {
    if (!await needGroup(ctx)) return;
    const desc = ctx.args.join(' '); if (!desc) return ctx.reply(error('Usage: .setdesc New description'));
    await ctx.sock.groupUpdateDescription(ctx.jid, desc);
    await ctx.reply(info('Group description updated'));
  }},
];
