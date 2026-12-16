
import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";

const URL_REGEX = /^https?:\/\/[^\s]+$/i;

export function registerDownloadCommands() {

  registerCommand("url", async ({ sock, jid, message, args }) => {
    const url = args[0];

    if (!url || !URL_REGEX.test(url)) {
      return reply(
        sock,
        jid,
        "Usage: .url https://example.com",
        message
      );
    }

    await reply(
      sock,
      jid,
      `🔗 LINK INFORMATION

URL:
${url}

Use a trusted browser to open this link.
CODE BREAKER does not verify whether external links are safe.`,
      message
    );
  }, { description: "Display a supplied website link." });

  registerCommand("github", async ({ sock, jid, message, args }) => {
    const username = args[0];

    if (!username || !/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
      return reply(
        sock,
        jid,
        "Usage: .github username",
        message
      );
    }

    await reply(
      sock,
      jid,
      `💻 GITHUB PROFILE

https://github.com/${username}

Open the link to view the public profile.`,
      message
    );
  }, { description: "Create a GitHub profile link." });

  registerCommand("instagram", async ({ sock, jid, message, args }) => {
    const username = (args[0] || "").replace(/^@/, "");

    if (!/^[a-zA-Z0-9._]{1,30}$/.test(username)) {
      return reply(
        sock,
        jid,
        "Usage: .instagram username",
        message
      );
    }

    await reply(
      sock,
      jid,
      `📸 INSTAGRAM PROFILE

https://www.instagram.com/${username}/`,
      message
    );
  }, { description: "Create an Instagram profile link." });

  registerCommand("tiktok", async ({ sock, jid, message, args }) => {
    const username = (args[0] || "").replace(/^@/, "");

    if (!/^[a-zA-Z0-9._]{2,24}$/.test(username)) {
      return reply(
        sock,
        jid,
        "Usage: .tiktok username",
        message
      );
    }

    await reply(
      sock,
      jid,
      `🎵 TIKTOK PROFILE

https://www.tiktok.com/@${username}`,
      message
    );
  }, { description: "Create a TikTok profile link." });

  registerCommand("facebook", async ({ sock, jid, message, args }) => {
    const username = args[0];

    if (!username || !/^[a-zA-Z0-9.]{1,100}$/.test(username)) {
      return reply(
        sock,
        jid,
        "Usage: .facebook username",
        message
      );
    }

    await reply(
      sock,
      jid,
      `📘 FACEBOOK PROFILE

https://www.facebook.com/${username}`,
      message
    );
  }, { description: "Create a Facebook profile link." });

}
