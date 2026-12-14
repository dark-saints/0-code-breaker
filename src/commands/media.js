const axios = require('axios');
const { info, error } = require('../utils/reply');

module.exports = [
  { name: 'sticker', aliases: ['s'], execute: async (ctx) => {
    const quoted = ctx.m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const img = quoted?.imageMessage || ctx.m.message?.imageMessage;
    const vid = quoted?.videoMessage || ctx.m.message?.videoMessage;
    if (!img && !vid) return ctx.reply(error('Reply to an image/video or send with image. Usage: .sticker'));
    try {
      const dl = await ctx.sock.downloadMediaMessage({ message: img ? { imageMessage: img } : { videoMessage: vid }, key: ctx.m.key });
      await ctx.sock.sendMessage(ctx.jid, { sticker: dl }, { quoted: ctx.m });
    } catch { await ctx.reply(error('Sticker failed')); }
  }},
  { name: 'toimg', execute: async (ctx) => {
    const quoted = ctx.m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const st = quoted?.stickerMessage;
    if (!st) return ctx.reply(error('Reply to a sticker. Usage: .toimg'));
    try {
      const dl = await ctx.sock.downloadMediaMessage({ message: { stickerMessage: st }, key: ctx.m.key });
      await ctx.sock.sendMessage(ctx.jid, { image: dl, caption: info('Converted to image') }, { quoted: ctx.m });
    } catch { await ctx.reply(error('Convert failed')); }
  }},
  { name: 'tourl', execute: async (ctx) => {
    const quoted = ctx.m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const img = quoted?.imageMessage || ctx.m.message?.imageMessage;
    if (!img) return ctx.reply(error('Reply to an image. Usage: .tourl'));
    await ctx.reply(info('Upload to URL coming in next upgrade - use .sticker for now'));
  }},
  { name: 'tts', execute: async (ctx) => {
    const t = ctx.args.join(' ');
    if (!t) return ctx.reply(error('Usage: .tts Hello world'));
    try {
      const r = await axios.get(`https://api.voicerss.org/?key=demo&hl=en-us&src=${encodeURIComponent(t)}`, { responseType: 'arraybuffer', timeout: 15000 });
      await ctx.sock.sendMessage(ctx.jid, { audio: Buffer.from(r.data), mimetype: 'audio/mp4', ptt: true }, { quoted: ctx.m });
    } catch { await ctx.reply(error('TTS failed, try shorter text')); }
  }},
  { name: 'take', execute: async (ctx) => {
    await ctx.reply(info('Usage: .take packname | author - reply to sticker (coming in media upgrade)'));
  }},
];
