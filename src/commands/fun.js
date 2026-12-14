const { info } = require('../utils/reply');
const jokes = [
  'Why did the hacker go broke? He used up all his cache.',
  'Why do programmers prefer dark mode? Because light attracts bugs.',
  'I told my computer I needed a break, now it wont stop sending me KitKat ads.',
  'Why did the phone go to therapy? It had too many unresolved calls.',
];
const quotes = [
  'Hustle in silence. Let your success make the noise.',
  'Discipline beats motivation every single time.',
  'You dont need permission to become who you are.',
  'Code breaker mindset: If its locked, find the key.',
];
const facts = [
  'Honey never expires. Archaeologists found 3000-year-old honey still edible.',
  'Your brain uses about 20% of your body energy.',
  'WhatsApp was founded in 2009.',
  'The first computer bug was a real moth found in 1947.',
];
const truths = ['What is your biggest secret?', 'Who is your crush right now?', 'What is the last lie you told?'];
const dares = ['Send a voice note singing your favourite song.', 'Change your profile pic for 1 hour.', 'Text your crush hi right now.'];

const pick = (a) => a[Math.floor(Math.random() * a.length)];

module.exports = [
  { name: 'joke', execute: async (ctx) => ctx.reply(info(pick(jokes))) },
  { name: 'quote', execute: async (ctx) => ctx.reply(info(pick(quotes))) },
  { name: 'fact', execute: async (ctx) => ctx.reply(info(pick(facts))) },
  { name: 'truth', execute: async (ctx) => ctx.reply(info('TRUTH: ' + pick(truths))) },
  { name: 'dare', execute: async (ctx) => ctx.reply(info('DARE: ' + pick(dares))) },
  { name: 'compliment', execute: async (ctx) => ctx.reply(info('You have main character energy. Keep breaking codes. 🔥')) },
  { name: '8ball', aliases: ['eightball'], execute: async (ctx) => {
    const ans = ['Yes.', 'No.', 'Definitely.', 'Ask again later.', '100% yes.', 'My code says no.', 'Signs point to yes.'];
    const q = ctx.args.join(' ');
    if (!q) return ctx.reply(info('Usage: .8ball Will I pass?'));
    await ctx.reply(info(`Q: ${q}\nA: ${pick(ans)}`));
  }},
  { name: 'emojimix', execute: async (ctx) => ctx.reply(info('Emojimix coming in media upgrade - use .sticker for now')) },
];
