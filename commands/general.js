
import { registerCommand, getAllCommands } from "../commands.js";
import { reply } from "../lib/functions.js";
import { getBotOwner } from "../lib/database.js";

export function registerGeneralCommands() {

  const footer = (config) =>
    `\n\n╭━━〔 OFFICIAL NEWSLETTER 〕━━╮\n┃ 📢 CODE BREAKER UPDATES\n┃ VIEW CHANNEL ↗\n╰━━━━━━━━━━━━━━━━━━━━╯\n${config.CHANNEL?.LINK || ""}`;

  const header = (config, title) =>
    `╭━━〔 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ 〕━━╮\n┃\n┃ ⚡ ${title}\n┃`;

  registerCommand("ping", async ({ sock, jid, message, config }) => {
    await reply(sock, jid,
      `${header(config, "PING RESPONSE")}\n┃ Status: Online\n╰━━━━━━━━━━━━━━━━━━━━╯${footer(config)}`,
      message);
  }, { description: "Check bot response." });

  registerCommand("alive", async ({ sock, jid, message, config }) => {
    await reply(sock, jid,
      `${header(config, "SYSTEM ONLINE")}\n┃ Status: Active\n┃ Platform: WhatsApp\n┃ Version: ${config.VERSION}\n╰━━━━━━━━━━━━━━━━━━━━╯${footer(config)}`,
      message);
  }, { description: "Check whether the bot is online." });

  registerCommand("botinfo", async ({ sock, jid, message, config }) => {
    await reply(sock, jid,
      `${header(config, "BOT INFORMATION")}\n┃ Name: ${config.BOT_NAME}\n┃ Version: ${config.VERSION}\n┃ Prefix: ${config.PREFIX}\n┃ Mode: ${config.MODE}\n┃ Platform: WhatsApp\n╰━━━━━━━━━━━━━━━━━━━━╯${footer(config)}`,
      message);
  }, { description: "Show bot information." });

  registerCommand("runtime", async ({ sock, jid, message, config }) => {
    const seconds = Math.floor(process.uptime());
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    await reply(sock, jid,
      `${header(config, "BOT RUNTIME")}\n┃ ${h}h ${m}m ${s}s\n╰━━━━━━━━━━━━━━━━━━━━╯${footer(config)}`,
      message);
  }, { description: "Show bot uptime." });

  registerCommand("owner", async ({ sock, jid, message, config }) => {
    const owner = getBotOwner();
    const number = owner?.number || config.OWNER_NUMBER?.replace(/\D/g, "");

    await reply(sock, jid,
      `${header(config, "BOT OWNER")}\n┃ Name: ${owner?.name || "Bot Owner"}\n┃ Number: ${number ? "+" + number : "Not registered"}\n╰━━━━━━━━━━━━━━━━━━━━╯${footer(config)}`,
      message);
  }, { description: "Show bot owner contact." });

  registerCommand("menu", async ({ sock, jid, message, config }) => {
    const all = getAllCommands();

    const categories = {
      "⚡ GENERAL": ["ping", "alive", "botinfo", "runtime", "owner", "menu", "help"],
      "👥 GROUP MANAGEMENT": ["promote", "demote", "kick", "add", "tagall", "hidetag", "mute", "unmute"],
      "🛡️ SECURITY": ["antilink", "antispam", "antidelete", "antiedit", "warn", "warnings"],
      "🎨 MEDIA": ["sticker", "toimage", "take", "blur", "rotate", "greyscale"],
      "🎮 FUN & GAMES": ["joke", "quote", "trivia", "guess", "rps", "flip", "roll"],
      "⚙️ AUTOMATION": ["autoread", "autotyping", "autoreact", "autostatus", "automation"],
      "🔧 UTILITIES": ["calc", "timestamp", "countdown", "passwordgen", "wordcount"],
      "👑 OWNER": ["ownerhelp", "ownerdata", "ownerstatus", "setownername", "setprefix", "setversion", "setchannel"]
    };

    let body = "";

    for (const [category, names] of Object.entries(categories)) {
      const available = names
        .filter(name => all.some(([command]) => command === name))
        .map(name => {
          const command = all.find(([key]) => key === name)?.[1];
          return `┃ ${config.PREFIX}${name} - ${command?.description || ""}`;
        });

      if (available.length) {
        body += `\n\n╭━━〔 ${category} 〕━━╮\n${available.join("\n")}\n╰━━━━━━━━━━━━━━━━━━━━╯`;
      }
    }

    const listed = Object.values(categories).flat();
    const other = all.filter(([name]) => !listed.includes(name));

    if (other.length) {
      body += `\n\n╭━━〔 📦 MORE COMMANDS 〕━━╮\n`;
      body += other.map(([name, command]) =>
        `┃ ${config.PREFIX}${name} - ${command.description}`
      ).join("\n");
      body += "\n╰━━━━━━━━━━━━━━━━━━━━╯";
    }

    await reply(sock, jid,
      `${header(config, "NEXT GENERATION WHATSAPP BOT")}\n┃ Total commands: ${all.length}\n┃ Prefix: ${config.PREFIX}\n╰━━━━━━━━━━━━━━━━━━━━╯${body}${footer(config)}`,
      message);
  }, { description: "Display organized commands." });

  registerCommand("help", async ({ sock, jid, message, config, args }) => {
    const all = getAllCommands();

    if (args[0]) {
      const found = all.find(([name]) => name === args[0].toLowerCase());

      if (!found) {
        return reply(sock, jid, `Command not found: ${args[0]}${footer(config)}`, message);
      }

      return reply(sock, jid,
        `${header(config, "COMMAND HELP")}\n┃ Command: ${config.PREFIX}${found[0]}\n┃ Description: ${found[1].description}\n╰━━━━━━━━━━━━━━━━━━━━╯${footer(config)}`,
        message);
    }

    await reply(sock, jid,
      `${header(config, "HELP CENTER")}\n┃ Total commands: ${all.length}\n┃ Use ${config.PREFIX}menu to view all commands.\n┃ Use ${config.PREFIX}help command-name for details.\n╰━━━━━━━━━━━━━━━━━━━━╯${footer(config)}`,
      message);
  }, { description: "Show command help." });

}
