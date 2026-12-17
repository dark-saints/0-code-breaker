<div align="center">

<img src="assets/bot_image_red.png" alt="0% Code Breaker" width="210" />

# ⚡ 𝟎% CODE BREAKER

**Multi-number WhatsApp bot** · Baileys v7 · AI · downloads · stickers · games · moderation

[![Open Pairing Website](https://img.shields.io/badge/OPEN%20PAIRING%20WEBSITE-ff2448?style=for-the-badge&logo=whatsapp&logoColor=white)](https://updatedjunecodebreaker-ba69b26ed546.herokuapp.com/)

[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://dashboard.heroku.com/new?template=https://github.com/dark-saints/0-code-breaker)
[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template?template=https://github.com/dark-saints/0-code-breaker)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/dark-saints/0-code-breaker)

[![Fork](https://img.shields.io/badge/FORK%20REPO-181717?style=for-the-badge&logo=github)](https://github.com/dark-saints/0-code-breaker/fork)
[![Node](https://img.shields.io/badge/Node.js-24.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)

</div>

---

## Pair your WhatsApp number

Open the official pairing page: **[updatedjunecodebreaker-ba69b26ed546.herokuapp.com](https://updatedjunecodebreaker-ba69b26ed546.herokuapp.com/)**

1. Enter your WhatsApp number with country code. Use digits only.
2. Select **Generate Pairing Code**.
3. On WhatsApp open **Settings → Linked devices → Link a device → Link with phone number instead**.
4. Enter the displayed code. Repeat for other numbers; each number receives an isolated session and its own `.owner` identity.

## Quick commands

| Command | Use |
| :--- | :--- |
| `.menu` | Open the command menu |
| `.menu all` | Show all command categories |
| `.alive` | Show bot status |
| `.owner` | Show the connected account |
| `.sticker` | Create a sticker from replied media |
| `.ping` | Test response speed |
| `.github` / `.repo` | Open project links |

## Included features

**Groups:** admin tools, tagging, warnings, welcome/goodbye, antilink, antibadword, antidelete, antispam and optional antibot protection.

**Media:** image and video stickers, animated WebP compression, downloads, converters, text-to-sticker tools and effects.

**Fun and AI:** games, anime reactions, truth-or-dare, text makers, AI utilities and social commands.

## Deploy or run locally

Use a button above, or run:

```bash
git clone https://github.com/dark-saints/0-code-breaker.git
cd 0-code-breaker
npm ci --legacy-peer-deps
cp .env.example .env
npm start
```

| Variable | Purpose |
| :--- | :--- |
| `OWNER_NUMBER` | Default owner number with country code |
| `SESSION_ID` | Optional exported session for the default account |
| `PREFIX` | Command prefix; default is `.` |
| `TZ` | Timezone, such as `Africa/Nairobi` |
| `REPO_URL` | Repository branding URL |

> Heroku dyno storage is temporary. Use persistent storage for long-running multi-number deployments.

<div align="center">

<img src="assets/stickintro.webp" width="75" /> <img src="assets/sticktag.webp" width="75" />

**Made by dark-saints · MIT License · Not affiliated with WhatsApp Inc.**

</div>
