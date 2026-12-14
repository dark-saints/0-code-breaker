const axios = require('axios');
const { info, error } = require('../utils/reply');

module.exports = [
  { name: 'play', aliases: ['song'], execute: async (ctx) => {
    const q = ctx.args.join(' ');
    if (!q) return ctx.reply(error('Usage: .play Diamond Platnumz Komasava'));
    await ctx.reply(info('Searching..._'));
    try {
      const r = await axios.get(`https://api.zenzxz.my.id/api/downloader/ytmp3?url=${encodeURIComponent(q)}`, { timeout: 20000 });
      await ctx.reply(info('Audio download needs YouTube URL for now. Use: .video <youtube link>'));
    } catch { await ctx.reply(error('Play failed, try .video with link')); }
  }},
  { name: 'video', aliases: ['youtube', 'yt'], execute: async (ctx) => {
    const url = ctx.args[0];
    if (!url) return ctx.reply(error('Usage: .video https://youtube.com/...'));
    await ctx.reply(info('Video download coming in full downloader upgrade - link saved'));
  }},
  { name: 'tiktok', aliases: ['tt'], execute: async (ctx) => {
    const url = ctx.args[0];
    if (!url) return ctx.reply(error('Usage: .tiktok https://tiktok.com/...'));
    try {
      const r = await axios.get(`https://api.zenzxz.my.id/api/downloader/tiktok?url=${encodeURIComponent(url)}`, { timeout: 20000 });
      const data = r.data?.result || r.data;
      const v = data?.video || data?.play || data?.url;
      if (!v) return ctx.reply(error('Could not download this TikTok'));
      await ctx.sock.sendMessage(ctx.jid, { video: { url: v }, caption: info('TikTok downloaded') }, { quoted: ctx.m });
    } catch { await ctx.reply(error('TikTok download failed')); }
  }},
  { name: 'instagram', aliases: ['ig'], execute: async (ctx) => {
    const url = ctx.args[0];
    if (!url) return ctx.reply(error('Usage: .instagram https://instagram.com/...'));
    await ctx.reply(info('Instagram download coming in full downloader upgrade'));
  }},
  { name: 'facebook', aliases: ['fb'], execute: async (ctx) => {
    const url = ctx.args[0];
    if (!url) return ctx.reply(error('Usage: .facebook https://facebook.com/...'));
    await ctx.reply(info('Facebook download coming in full downloader upgrade'));
  }},
];
