const config = require('../../config');
const { User } = require('../database/db');

function cleanJid(jid) {
  return (jid || '').split(':')[0].split('@')[0];
}

async function getUser(jid) {
  const [user] = await User.findOrCreate({ where: { jid: cleanJid(jid) }, defaults: { jid: cleanJid(jid) } });
  return user;
}

function isOwner(jid) {
  const num = cleanJid(jid);
  return num === config.ownerNumber || num === config.developerNumber;
}

async function isSudo(jid) {
  if (isOwner(jid)) return true;
  const user = await getUser(jid);
  return user.isSudo;
}

async function isBanned(jid) {
  const user = await getUser(jid);
  return user.banned;
}

module.exports = { cleanJid, getUser, isOwner, isSudo, isBanned };
