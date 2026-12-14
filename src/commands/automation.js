const { info } = require('../utils/reply');

const settings = {
  autoread: false,
  autotyping: false,
  autorecording: false,
  autoreact: false,
  autoviewstatus: false,
  autobio: false,
  antibot: false,
  anticall: false,
  antidelete: false,
};

function toggle(name) {
  return { name, execute: async (ctx) => {
    const on = (ctx.args[0] || '').toLowerCase() === 'on';
    settings[name] = on;
    await ctx.reply(info(`${name}: ${on ? 'ON' : 'OFF'}`));
  }};
}

module.exports = [
  toggle('autoread'),
  toggle('autotyping'),
  toggle('autorecording'),
  toggle('autoreact'),
  toggle('autoviewstatus'),
  toggle('autobio'),
  toggle('antibot'),
  toggle('anticall'),
  toggle('antidelete'),
  { name: 'autolikestatus', execute: async (ctx) => {
    const on = (ctx.args[0] || '').toLowerCase() === 'on';
    settings.autoviewstatus = on;
    await ctx.reply(info(`autolikestatus: ${on ? 'ON' : 'OFF'}`));
  }},
  { name: 'autostatus', execute: async (ctx) => ctx.reply(info('Use .autoviewstatus on/off')) },
  { name: 'autoblock', execute: async (ctx) => ctx.reply(info('Autoblock: OFF - manual .block for safety')) },
  { name: 'antiedit', execute: async (ctx) => ctx.reply(info('Antiedit: coming in events upgrade')) },
  { name: 'antispam', execute: async (ctx) => ctx.reply(info('Antispam: coming in security upgrade')) },
  { name: 'antibadword', execute: async (ctx) => ctx.reply(info('Antibadword: coming in security upgrade')) },
  { name: 'antitag', execute: async (ctx) => ctx.reply(info('Antitag: coming in security upgrade')) },
  { name: 'antiinvite', execute: async (ctx) => ctx.reply(info('Antiinvite: coming in security upgrade')) },
  { name: 'status', execute: async (ctx) => ctx.reply(info(Object.entries(settings).map(([k,v]) => `${k}: ${v?'ON':'OFF'}`).join('\n'))) },
];

module.exports.settings = settings;
