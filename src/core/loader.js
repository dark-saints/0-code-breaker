const fs = require('fs');
const path = require('path');

function loadCommands() {
  const commands = new Map();
  const dir = path.join(__dirname, '../commands');
  if (!fs.existsSync(dir)) return commands;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  for (const file of files) {
    const cmds = require(path.join(dir, file));
    const list = Array.isArray(cmds) ? cmds : [cmds];
    for (const cmd of list) {
      if (!cmd?.name || typeof cmd.execute !== 'function') continue;
      commands.set(cmd.name, cmd);
      if (Array.isArray(cmd.aliases)) {
        for (const a of cmd.aliases) commands.set(a, cmd);
      }
    }
  }
  console.log(`[LOADER] Loaded ${commands.size} commands`);
  return commands;
}

module.exports = { loadCommands };
