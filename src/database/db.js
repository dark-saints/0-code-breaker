const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database.db'),
  logging: false
});

const User = sequelize.define('User', {
  jid: { type: DataTypes.STRING, primaryKey: true },
  warnings: { type: DataTypes.INTEGER, defaultValue: 0 },
  banned: { type: DataTypes.BOOLEAN, defaultValue: false },
  isSudo: { type: DataTypes.BOOLEAN, defaultValue: false }
});

const Group = sequelize.define('Group', {
  jid: { type: DataTypes.STRING, primaryKey: true },
  antilink: { type: DataTypes.BOOLEAN, defaultValue: false },
  welcome: { type: DataTypes.BOOLEAN, defaultValue: false },
  goodbye: { type: DataTypes.BOOLEAN, defaultValue: false },
  muted: { type: DataTypes.BOOLEAN, defaultValue: false }
});

async function initDB() {
  await sequelize.sync();
  console.log('[DB] Database ready');
}

module.exports = { sequelize, User, Group, initDB };
