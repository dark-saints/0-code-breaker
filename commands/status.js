
import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";

export function registerStatusCommands() {

  registerCommand("status", async ({ sock, jid, message }) => {
    await reply(
      sock,
      jid,
      `📱 WHATSAPP STATUS

Use WhatsApp Status to share:
• Text updates
• Photos
• Videos
• Voice updates

CODE BREAKER status tools are being prepared.`,
      message
    );
  }, { description: "Show WhatsApp status information." });

  registerCommand("setstatus", async ({ sock, jid, message, args }) => {
    const text = args.join(" ").trim();

    if (!text) {
      return reply(sock, jid, "Usage: .setstatus Your status text", message);
    }

    if (text.length > 139) {
      return reply(sock, jid, "Status text must be 139 characters or fewer.", message);
    }

    try {
      await sock.updateProfileStatus(text);
      await reply(sock, jid, "✅ WhatsApp profile status updated.", message);
    } catch (error) {
      console.error("Status update error:", error);
      await reply(sock, jid, "Could not update the profile status.", message);
    }
  }, { description: "Update the bot's WhatsApp profile status." });

  registerCommand("getstatus", async ({ sock, jid, message }) => {
    try {
      const status = await sock.fetchStatus(sock.user.id);

      await reply(
        sock,
        jid,
        `📱 BOT PROFILE STATUS\n\n${status?.status || "No profile status available."}`,
        message
      );
    } catch {
      await reply(sock, jid, "Could not retrieve the bot profile status.", message);
    }
  }, { description: "View the bot's WhatsApp profile status." });

}
