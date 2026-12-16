
const commands = new Map();

export function registerCommand(name, handler, options = {}) {
  commands.set(name.toLowerCase(), {
    handler,
    ownerOnly: options.ownerOnly || false,
    groupOnly: options.groupOnly || false,
    description: options.description || "No description"
  });
}

export function getCommand(name) {
  return commands.get(name.toLowerCase());
}

export function getAllCommands() {
  return [...commands.entries()];
}

export default commands;
