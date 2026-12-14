const config = require('../../config');
const { info, box } = require('../utils/reply');
const { runtime, nowDate } = require('../utils/time');

const menuText = `┌─── 𓈆 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ ───┐
│ > SYSTEM ONLINE_
│
│ ✦ GENERAL
│ .menu .ping .alive .owner
│ .info .runtime .about
│
│ ✦ GROUP
│ .kick .add .promote .demote
│ .tagall .mute .unmute .groupinfo
│
│ ✦ AI / MEDIA / FUN
│ .ai .sticker .joke .meme
│
│ ✦ OWNER
│ .mode .restart .broadcast
│
│ > Dev: wa.me/254794648028
└──────────────────┘`;

module.exports = [
  { name: 'menu', aliases: ['help', 'listcmd'], execute: async (ctx) => ctx.reply(menuText) },
  { name: 'ping', execute: async (ctx) => {
      const s = Date.now();
      await ctx.reply(info('PINGING..._'));
      await ctx.reply(info(`PONG_ ⚡ ${Date.now() - s}ms`));
  }},
  { name: 'alive', execute: async (ctx) => ctx.reply(box('ALIVE_', `│ > 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ IS LIVE\n│ > Uptime: ${runtime()}\n│ > Mode: ${config.mode}`)) },
  { name: 'owner', execute: async (ctx) => ctx.reply(info(`Owner: wa.me/${config.ownerNumber || config.developerNumber}\nDev: wa.me/254794648028`)) },
  { name: 'info', aliases: ['about'], execute: async (ctx) => ctx.reply(info(`Bot: ${config.botName}\nPrefix: ${config.prefix}\nMode: ${config.mode}\nTime: ${nowDate()}`)) },
  { name: 'runtime', aliases: ['uptime'], execute: async (ctx) => ctx.reply(info(`Uptime: ${runtime()}`)) },
];
