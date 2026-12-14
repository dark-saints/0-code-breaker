const config = require('../../config');

async function handleEvents(sock, commands) {
  sock.ev.on('group-participants.update', async (update) => {
    try {
      const { id, participants, action } = update;
      if (!id.endsWith('@g.us')) return;
      const { Group } = require('../database/db');
      const group = await Group.findOne({ where: { jid: id } });
      if (!group) return;
      if (action === 'add' && group.welcome) {
        for (const p of participants) {
          await sock.sendMessage(id, { text: `┌─── 𓈆 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ ───┐\n│ > WELCOME @${p.split('@')[0]} 🖤\n│ > Read group rules.\n└──────────────────┘`, mentions: [p] });
        }
      }
      if (action === 'remove' && group.goodbye) {
        for (const p of participants) {
          await sock.sendMessage(id, { text: `┌─── 𓈆 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ ───┐\n│ > GOODBYE @${p.split('@')[0]} 👋\n└──────────────────┘`, mentions: [p] });
        }
      }
    } catch (e) { console.log('[EVENT]', e.message); }
  });
}

module.exports = { handleEvents };
