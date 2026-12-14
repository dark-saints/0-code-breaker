// CODE BREAKER - Config with BOT_NUMBER validation
// BOT_NUMBER is the number that will be PAIRED. Each deployer uses THEIR OWN.

function cleanNumber(v) {
  if (!v) return '';
  return String(v).replace(/[^0-9]/g, '');
}

// Katabump / Render / Local all use Env Vars
// BOT_NUMBER = number to pair (e.g 254782944849)
// OWNER_NUMBER = owner who controls bot (can be same as BOT_NUMBER)
const BOT_NUMBER = cleanNumber(process.env.BOT_NUMBER || process.env.PHONE_NUMBER || process.env.OWNER_NUMBER || '');
const OWNER_NUMBER = cleanNumber(process.env.OWNER_NUMBER || process.env.BOT_NUMBER || process.env.PHONE_NUMBER || '');

if (!BOT_NUMBER) {
  console.log('⚠️  [CONFIG] BOT_NUMBER NOT SET!');
  console.log('⚠️  Add in Katabump Env: BOT_NUMBER=254782944849');
} else if (BOT_NUMBER.length < 10 || BOT_NUMBER.length > 15) {
  console.log(`⚠️  [CONFIG] BOT_NUMBER INVALID: ${BOT_NUMBER} - must be 10-15 digits, no +, no spaces`);
} else {
  console.log(`[CONFIG] BOT_NUMBER OK: ${BOT_NUMBER}`);
  console.log(`[CONFIG] OWNER_NUMBER: ${OWNER_NUMBER || 'not set'}`);
}

module.exports = {
  // Bot identity
  botName: process.env.BOT_NAME || '𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ',
  botMode: process.env.BOT_MODE || 'public',
  prefix: process.env.PREFIX || '.',
  sessionName: process.env.SESSION_NAME || 'codebreaker',

  // Numbers - THE FIX: BOT_NUMBER is source of truth for pairing
  botNumber: BOT_NUMBER,
  ownerNumber: OWNER_NUMBER,
  // Keep old names for compatibility with other files
  phoneNumber: BOT_NUMBER,

  // Session path - Katabump persistent folder
  sessionPath: process.env.SESSION_PATH || `session/${process.env.SESSION_NAME || 'codebreaker'}`,

  botPic: process.env.BOT_PIC || 'https://i.ibb.co/PsZnb9NH/0d81ac6b1fb1.jpg',
  ownerName: process.env.OWNER_NAME || 'CODE BREAKER',
};
