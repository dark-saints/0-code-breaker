
import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";

export function registerExtraCommands() {

  registerCommand("timestamp", async ({ sock, jid, message }) => {
    const now = new Date();

    await reply(
      sock,
      jid,
      `🕒 CURRENT TIME

Date: ${now.toLocaleDateString()}
Time: ${now.toLocaleTimeString()}
Unix: ${Math.floor(now.getTime() / 1000)}`,
      message
    );
  }, { description: "Show the current date and time." });

  registerCommand("countdown", async ({ sock, jid, message, args }) => {
    const target = new Date(args[0]);

    if (!args[0] || isNaN(target.getTime())) {
      return reply(sock, jid, "Usage: .countdown 2027-01-01", message);
    }

    const difference = target.getTime() - Date.now();

    if (difference <= 0) {
      return reply(sock, jid, "That date has already passed.", message);
    }

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);

    await reply(
      sock,
      jid,
      `⏳ COUNTDOWN

${days} days
${hours} hours
${minutes} minutes remaining.`,
      message
    );
  }, { description: "Count down to a date." });

  registerCommand("choose", async ({ sock, jid, message, args }) => {
    const choices = args.join(" ").split("|").map(x => x.trim()).filter(Boolean);

    if (choices.length < 2) {
      return reply(sock, jid, "Usage: .choose Tea | Coffee", message);
    }

    const selected = choices[Math.floor(Math.random() * choices.length)];

    await reply(sock, jid, `🎯 My choice: ${selected}`, message);
  }, { description: "Randomly choose between options." });

  registerCommand("passwordgen", async ({ sock, jid, message, args }) => {
    const length = Number(args[0] || 16);

    if (!Number.isInteger(length) || length < 8 || length > 64) {
      return reply(sock, jid, "Choose a length from 8 to 64.", message);
    }

    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let password = "";

    for (let i = 0; i < length; i++) {
      password += chars[Math.floor(Math.random() * chars.length)];
    }

    await reply(sock, jid, `🔐 Generated password:\n${password}\n\nKeep it private.`, message);
  }, { description: "Generate a random password." });

  registerCommand("emojimix", async ({ sock, jid, message, args }) => {
    if (args.length < 2) {
      return reply(sock, jid, "Usage: .emojimix 😀 🔥", message);
    }

    await reply(sock, jid, `✨ ${args[0]} + ${args[1]}`, message);
  }, { description: "Combine two emojis in a simple text result." });

}
