const axios = require('axios');
const { info, error } = require('../utils/reply');

async function askAI(prompt) {
  const r = await axios.get(`https://api.zenzxz.my.id/api/ai/gpt4?text=${encodeURIComponent(prompt)}`, { timeout: 20000 });
  return r.data?.result || r.data?.answer || r.data?.response || JSON.stringify(r.data).slice(0, 1000);
}

module.exports = [
  { name: 'ai', aliases: ['gpt', 'ask', 'chatbot'], execute: async (ctx) => {
    const q = ctx.args.join(' ');
    if (!q) return ctx.reply(error('Usage: .ai What is love?'));
    await ctx.reply(info('Thinking..._'));
    try { await ctx.reply(info(await askAI(q))); }
    catch { await ctx.reply(error('AI busy, try again')); }
  }},
  { name: 'translate', execute: async (ctx) => {
    const parts = ctx.args.join(' ').split('|');
    if (parts.length < 2) return ctx.reply(error('Usage: .translate Hello | sw'));
    try {
      const r = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(parts[0].trim())}&langpair=en|${parts[1].trim()}`, { timeout: 10000 });
      await ctx.reply(info(r.data.responseData.translatedText));
    } catch { await ctx.reply(error('Translate failed')); }
  }},
  { name: 'summarize', execute: async (ctx) => {
    const t = ctx.args.join(' ');
    if (!t) return ctx.reply(error('Usage: .summarize long text here'));
    try { await ctx.reply(info(await askAI('Summarize this in simple short points: ' + t))); }
    catch { await ctx.reply(error('Summarize failed')); }
  }},
  { name: 'imagine', execute: async (ctx) => {
    const p = ctx.args.join(' ');
    if (!p) return ctx.reply(error('Usage: .imagine a red cyber cat'));
    await ctx.reply(info('Image generation coming in media upgrade - use .ai to describe it for now'));
  }},
];
