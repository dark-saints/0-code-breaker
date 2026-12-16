import { registerCommand, getAllCommands } from "../commands.js";
import { reply } from "../lib/functions.js";

export function registerGeneralCommands() {

  registerCommand("ping", async ({ sock, jid, message }) => {
    await reply(sock, jid, "🏓 Pong! CODE BREAKER is online.", message);
  }, { description: "Check bot response." });

  registerCommand("alive", async ({ sock, jid, message, config }) => {
    await reply(
      sock,
      jid,
      `⚡ ${config.BOT_NAME} is alive and running!`,
      message
    );
  }, { description: "Check whether the bot is online." });

  registerCommand("botinfo", async ({ sock, jid, message, config }) => {
    await reply(
      sock,
      jid,
      `╭━━〔 BOT INFORMATION 〕━━╮
┃
┃ Name: ${config.BOT_NAME}
┃ Version: ${config.VERSION}
┃ Prefix: ${config.PREFIX}
┃ Mode: ${config.MODE}
┃ Platform: WhatsApp
┃
╰━━━━━━━━━━━━━━━━━━━━╯`,
      message
    );
  }, { description: "Show bot information." });

  registerCommand("runtime", async ({ sock, jid, message }) => {
    const seconds = Math.floor(process.uptime());
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    await reply(
      sock,
      jid,
      `⏱️ Runtime: ${hours}h ${minutes}m ${remaining}s`,
      message
    );
  }, { description: "Show bot uptime." });

  registerCommand("owner", async ({ sock, jid, message, config }) => {
    const owner = config.OWNER_NUMBER
      ? `+${config.OWNER_NUMBER.replace(/\D/g, "")}`
      : "Owner number not configured.";

    await reply(sock, jid, `👑 BOT OWNER\n${owner}`, message);
  }, { description: "Show bot owner contact." });

  registerCommand("menu", async ({ sock, jid, message, config }) => {
    const allCommands = getAllCommands();

    const menu = allCommands
      .map(([name, command]) =>
        `┃ ${config.PREFIX}${name} - ${command.description}`
      )
      .join("\n");

    await reply(
      sock,
      jid,
      `╭━━〔 ${config.BOT_NAME} 〕━━╮
┃
┃ Total commands: ${allCommands.length}
┃ Prefix: ${config.PREFIX}
┃
${menu || "┃ Commands are being loaded."}
┃
╰━━━━━━━━━━━━━━━━━━━━╯`,
      message
    );
  }, { description: "Display all available commands." });

  registerCommand("help", async ({ sock, jid, message, config }) => {
    const allCommands = getAllCommands();

    const menu = allCommands
      .map(([name, command]) =>
        `${config.PREFIX}${name} — ${command.description}`
      )
      .join("\n");

    await reply(
      sock,
      jid,
      `📚 ${config.BOT_NAME} HELP\n\n${menu}`,
      message
    );
  }, { description: "Show command help." });

}
