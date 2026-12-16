
import { registerCommand } from "../commands.js";
import { reply, isGroup, getSender, isAdmin } from "../lib/functions.js";
import { getData, setData } from "../lib/database.js";

export function registerAutomationCommands() {

  function getSettings(jid) {
    const settings = getData("chatSettings", {});
    return settings[jid] || {};
  }

  function saveSetting(jid, key, value) {
    const settings = getData("chatSettings", {});
    settings[jid] = settings[jid] || {};
    settings[jid][key] = value;
    setData("chatSettings", settings);
  }

  async function toggle({ sock, jid, message, args }, key, label) {
    if (isGroup(jid) && !(await isAdmin(sock, jid, getSender(message)))) {
      return reply(sock, jid, "Only group admins can change this setting.", message);
    }

    const value = args[0]?.toLowerCase();

    if (!["on", "off"].includes(value)) {
      return reply(sock, jid, `Usage: .${key} on/off`, message);
    }

    saveSetting(jid, key, value === "on");

    await reply(
      sock,
      jid,
      `⚙️ ${label}: ${value.toUpperCase()}`,
      message
    );
  }

  registerCommand("autobio", async (ctx) => {
    await toggle(ctx, "autobio", "Auto Bio");
  }, { description: "Enable or disable automatic bot bio updates." });

  registerCommand("autorecord", async (ctx) => {
    await toggle(ctx, "autorecord", "Auto Recording");
  }, { description: "Enable or disable recording presence." });

  registerCommand("autoonline", async (ctx) => {
    await toggle(ctx, "autoonline", "Auto Online");
  }, { description: "Enable or disable online presence updates." });

  registerCommand("autolike", async (ctx) => {
    await toggle(ctx, "autolike", "Auto Like");
  }, { description: "Enable or disable automatic reactions." });

  registerCommand("antidelete", async (ctx) => {
    await toggle(ctx, "antidelete", "Anti Delete");
  }, { description: "Enable or disable deleted-message notifications." });

  registerCommand("antiedit", async (ctx) => {
    await toggle(ctx, "antiedit", "Anti Edit");
  }, { description: "Enable or disable edited-message notifications." });

  registerCommand("anticall", async (ctx) => {
    await toggle(ctx, "anticall", "Anti Call");
  }, { description: "Enable or disable call handling." });

  registerCommand("automation", async ({ sock, jid, message }) => {
    const settings = getSettings(jid);

    const keys = [
      ["autobio", "Auto Bio"],
      ["autorecord", "Auto Recording"],
      ["autoonline", "Auto Online"],
      ["autolike", "Auto Like"],
      ["antidelete", "Anti Delete"],
      ["antiedit", "Anti Edit"],
      ["anticall", "Anti Call"]
    ];

    const output = keys
      .map(([key, label]) => `${label}: ${settings[key] ? "ON" : "OFF"}`)
      .join("\n");

    await reply(sock, jid, `⚙️ AUTOMATION STATUS\n\n${output}`, message);
  }, { description: "View automation settings for this chat." });

}
