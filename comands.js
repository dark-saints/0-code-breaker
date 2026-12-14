module.exports = {
  ping: async (sock, jid) => {
    await sock.sendMessage(jid, {
      text: "Pong! ⚡ CODE BREAKER is online."
    });
  },

  menu: async (sock, jid) => {
    await sock.sendMessage(jid, {
      text: `╭━━━〔 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ 〕━━━╮
┃
┃ ⚡ .ping
┃ 📜 .menu
┃
╰━━━━━━━━━━━━━━━━━━━━╯`
    });
  }
};
