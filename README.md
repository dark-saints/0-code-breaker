<div align="center">

<img src="assets/bot_image_red.png" alt="0% Code Breaker" width="220" />

# ⚡ 𝟎% CODE BREAKER

**v5 Multi-Number WhatsApp Bot** · Baileys v7 · 200+ commands · AI, downloads, stickers, games and moderation

[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://dashboard.heroku.com/new?template=https://github.com/dark-saints/0-code-breaker)
[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template?template=https://github.com/dark-saints/0-code-breaker)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/dark-saints/0-code-breaker)

[![Fork](https://img.shields.io/badge/FORK-REPO-181717?style=for-the-badge&logo=github)](https://github.com/dark-saints/0-code-breaker/fork)
[![Stars](https://img.shields.io/github/stars/dark-saints/0-code-breaker?style=for-the-badge&logo=github&color=red)](https://github.com/dark-saints/0-code-breaker/stargazers)
[![Node](https://img.shields.io/badge/Node.js-24.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)

</div>

---

## Quick actions

| Action | What to do |
| :--- | :--- |
| Deploy | Use a button above, then open the generated pairing website |
| Pair a number | Enter the full WhatsApp number with country code and generate a code |
| Start locally | `npm ci --legacy-peer-deps && npm start` |
| Open the menu | Send `.menu` or `.menu all` |
| Check status | Send `.alive` |
| Show linked owner | Send `.owner` |
| Project links | Send `.github` or `.repo` |

## What is included

- **Multi-number pairing:** every linked WhatsApp number receives an isolated session and its own connected-profile owner card.
- **Media:** reliable image/video stickers, animated WebP compression, downloads, converters, text-to-sticker tools and effects.
- **Groups:** admin tools, tagging, welcome/goodbye, warnings, antilink, antibadword, antidelete, antispam and optional antibot protection.
- **Entertainment:** AI utilities, anime reactions, games, truth-or-dare, fun commands and text makers.
- **Deployment:** Heroku, Railway, Render, Docker and ordinary Node.js hosting with a `/health` endpoint.

## Deploy and pair

1. Deploy the repository using one of the buttons above.
2. Open the deployed web URL and enter a WhatsApp number with country code, without `+`, spaces or dashes.
3. On WhatsApp open **Settings → Linked devices → Link a device → Link with phone number instead** and enter the displayed code.
4. Repeat for additional numbers. Each number uses its own session directory and `.owner` reports that connected account's WhatsApp name and number.
5. Send `.menu` in WhatsApp to see the full command catalog.

| Variable | Purpose |
| :--- | :--- |
| `OWNER_NUMBER` | Legacy/default session owner number, country code without `+` |
| `SESSION_ID` | Optional exported session for the legacy/default account |
| `PREFIX` | Command prefix; default is `.` |
| `TZ` | Timezone, for example `Africa/Nairobi` |
| `REPO_URL` | Repository branding/deployment URL |

> **Heroku note:** dyno storage is temporary. For long-running multi-number production use, use a host or storage setup that preserves the `sessions/` directory across restarts.

## Run locally

```bash
git clone https://github.com/dark-saints/0-code-breaker.git
cd 0-code-breaker
npm ci --legacy-peer-deps
cp .env.example .env
npm start
```

## Safety and credits

Antibot protection is opt-in so multiple legitimate bots can coexist in one group. Owner/admin checks remain enforced for destructive commands. This project is MIT licensed and is not affiliated with WhatsApp Inc.

<div align="center">

<img src="assets/stickintro.webp" width="90" /> <img src="assets/sticktag.webp" width="90" />

**Made by dark-saints · 0% Code Breaker**

</div>
