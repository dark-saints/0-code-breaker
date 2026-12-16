
import { registerCommand } from "../commands.js";
import { reply, isGroup, getSender, isAdmin } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

export function registerWelcomeCommands() {

  function getSettings(jid) {
    const all = getData("chatSettings", {});
    return all[jid] || {};
  }

  function saveSettings(jid, key, value) {
    const all = getData("chatSettings", {});
    all[jid] = all[jid] || {};
    all[jid][key] = value;
    setData("chatSettings", all);
  }

  async function checkAdmin(sock, jid, message) {
    if (!isGroup(jid)) {
      await reply(sock, jid, "This command only works in groups.", message);
      return false;
    }

    if (!(await isAdmin(sock, jid, getSender(message)))) {
      await reply(sock, jid, "Only group admins can change these settings.", message);
      return false;
    }

    return true;
  }

  async function toggle({ sock, jid, message, args }, key, label) {
    if (!(await checkAdmin(sock, jid, message))) return;

    const value = args[0]?.toLowerCase();

    if (!["on", "off"].includes(value)) {
      return reply(sock, jid, `Usage: .${key} on/off`, message);
    }

    saveSettings(jid, key, value === "on");

    await reply(sock, jid, `✅ ${label}: ${value.toUpperCase()}`, message);
  }

  registerCommand("welcome", async (ctx) => {
    await toggle(ctx, "welcome", "Welcome messages");
  }, { description: "Enable or disable group welcome messages." });

  registerCommand("goodbye", async (ctx) => {
    await toggle(ctx, "goodbye", "Goodbye messages");
  }, { description: "Enable or disable group goodbye messages." });

  registerCommand("setwelcome", async ({ sock, jid, message, args }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const text = args.join(" ").trim();

    if (!text || text.length > 500) {
      return reply(
        sock,
        jid,
        "Usage: .setwelcome Welcome {user} to {group}",
        message
      );
    }

    saveSettings(jid, "welcomeMessage", text);

    await reply(sock, jid, "✅ Welcome message saved.", message);
  }, { description: "Set a custom group welcome message." });

  registerCommand("setgoodbye", async ({ sock, jid, message, args }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const text = args.join(" ").trim();

    if (!text || text.length > 500) {
      return reply(
        sock,
        jid,
        "Usage: .setgoodbye Goodbye {user}",
        message
      );
    }

    saveSettings(jid, "goodbyeMessage", text);

    await reply(sock, jid, "✅ Goodbye message saved.", message);
  }, { description: "Set a custom group goodbye message." });

  registerCommand("welcometest", async ({ sock, jid, message }) => {
    if (!(await checkAdmin(sock, jid, message))) return;

    const settings = getSettings(jid);
    const metadata = await sock.groupMetadata(jid);

    const sender = getSender(message);
    const name = `@${sender.split("@")[0].split(":")[0]}`;

    const template = settings.welcomeMessage || "Welcome {user} to {group}!";

    const output = template
      .replace(/\{user\}/gi, name)
      .replace(/\{group\}/gi, metadata.subject || "our group");

    await sock.sendMessage(
      jid,
      {
        text: `🧪 WELCOME PREVIEW\n\n${output}`,
        mentions: [sender]
      },
      { quoted: message }
    );
  }, { description: "Preview the current welcome message." });

  registerCommand("welcomestatus", async ({ sock, jid, message }) => {
    if (!isGroup(jid)) {
      return reply(sock, jid, "This command only works in groups.", message);
    }

    const settings = getSettings(jid);

    await reply(
      sock,
      jid,
      `👋 GROUP MESSAGE SETTINGS

Welcome: ${settings.welcome ? "ON" : "OFF"}
Goodbye: ${settings.goodbye ? "ON" : "OFF"}

Welcome text:
${settings.welcomeMessage || "Default message"}

Goodbye text:
${settings.goodbyeMessage || "Default message"}`,
      message
    );
  }, { description: "View welcome and goodbye settings." });

}
