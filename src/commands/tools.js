const axios = require('axios');
const { info, error } = require('../utils/reply');

module.exports = [
  { name: 'calculator', aliases: ['calc'], execute: async (ctx) => {
    const expr = ctx.args.join(' ');
    if (!expr) return ctx.reply(error('Usage: .calc 2+2*5'));
    if (!/^[0-9+\-*/().\s]+$/.test(expr)) return ctx.reply(error('Only numbers and + - * / ( ) allowed'));
    try { await ctx.reply(info(`${expr} = ${eval(expr)}`)); } catch { await ctx.reply(error('Invalid math')); }
  }},
  { name: 'time', execute: async (ctx) => ctx.reply(info(new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'full', timeStyle: 'medium' }))) },
  { name: 'date', execute: async (ctx) => ctx.reply(info(new Date().toLocaleDateString('en-KE', { timeZone: 'Africa/Nairobi', dateStyle: 'full' }))) },
  { name: 'qr', execute: async (ctx) => {
    const t = ctx.args.join(' ');
    if (!t) return ctx.reply(error('Usage: .qr Hello'));
    await ctx.sock.sendMessage(ctx.jid, { image: { url: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(t)}` }, caption: info(`QR for: ${t}`) }, { quoted: ctx.m });
  }},
  { name: 'weather', execute: async (ctx) => {
    const city = ctx.args.join(' ') || 'Nairobi';
    try {
      const r = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, { timeout: 8000 });
      const c = r.data.current_condition[0];
      await ctx.reply(info(`${city}\nTemp: ${c.temp_C}°C\nFeels: ${c.FeelsLikeC}°C\n${c.weatherDesc[0].value}\nHumidity: ${c.humidity}%`));
    } catch { await ctx.reply(error('Weather failed, try again')); }
  }},
  { name: 'define', execute: async (ctx) => {
    const w = ctx.args[0];
    if (!w) return ctx.reply(error('Usage: .define love'));
    try {
      const r = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${w}`, { timeout: 8000 });
      const d = r.data[0].meanings[0].definitions[0];
      await ctx.reply(info(`${w}\n${d.definition}\nExample: ${d.example || 'None'}`));
    } catch { await ctx.reply(error('Word not found')); }
  }},
  { name: 'shorturl', aliases: ['short'], execute: async (ctx) => {
    const url = ctx.args[0];
    if (!url) return ctx.reply(error('Usage: .shorturl https://example.com'));
    try {
      const r = await axios.get(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}`, { timeout: 8000 });
      await ctx.reply(info(`Short: ${r.data}`));
    } catch { await ctx.reply(error('Shorten failed')); }
  }},
  { name: 'fetch', execute: async (ctx) => {
    const url = ctx.args[0];
    if (!url) return ctx.reply(error('Usage: .fetch https://example.com'));
    try {
      const r = await axios.get(url, { timeout: 8000 });
      await ctx.reply(info(`Status: ${r.status}\nLength: ${String(r.data).slice(0, 500)}`));
    } catch { await ctx.reply(error('Fetch failed')); }
  }},
];
