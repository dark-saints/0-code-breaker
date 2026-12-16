<div align="center">

<img src="assets/code_breaker.gif" alt="0% Code Breaker" width="260" />

# ⚡ 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ

**Next-Generation WhatsApp Bot** · Baileys v7 · 200+ commands · AI, downloads, stickers, moderation

[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://dashboard.heroku.com/new?template=https://github.com/dark-saints/0-code-breaker)
[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template?template=https://github.com/dark-saints/0-code-breaker)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/dark-saints/0-code-breaker)

[![Fork](https://img.shields.io/badge/FORK-Repo-181717?style=for-the-badge&logo=github)](https://github.com/dark-saints/0-code-breaker/fork)
[![Stars](https://img.shields.io/github/stars/dark-saints/0-code-breaker?style=for-the-badge&logo=github&color=yellow)](https://github.com/dark-saints/0-code-breaker/stargazers)
[![Node](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)

<img src="assets/stickintro.webp" width="110" /> <img src="assets/sticktag.webp" width="110" />

</div>

---

## ✨ What's inside

🛡️ **Admin** — kick, promote, warn, tag-all, welcome
🤖 **AI** — chat, image & video generation
📥 **Downloaders** — YouTube, TikTok, Instagram, Spotify, Facebook
🎨 **Stickers** — maker, effects, emojimix, background remover
🔒 **Protection** — antilink, antidelete, antibot, anticall
🎮 **Fun** — games, truth or dare, anime reactions

---

## 🚀 Setup

1. Click a deploy button above, **or** fork this repo and connect it to any Node.js host.
2. Add these config vars:

| Variable | Description |
| :--- | :--- |
| `OWNER_NUMBER` | **Required.** Your WhatsApp number, country code, no `+` or spaces |
| `SESSION_ID` | Optional. `.getsession` ID to skip QR scanning |
| `PREFIX` | Command prefix (default `.`) |
| `TZ` | Timezone, e.g. `Africa/Nairobi` |
| `REPO_URL` | `https://github.com/dark-saints/0-code-breaker` |

3. Start it, then open your host URL (or the console log) to scan the QR / get a pairing code.
4. Send `.menu` in WhatsApp.

> **Heroku:** in *App connected to GitHub*, type `dark-saints/0-code-breaker` exactly. Do not use `ZeroCodeBreaker-MD` or `<YOUR-USERNAME>`. Heroku needs a card on file for web dynos.

---

## 🖥️ Run locally

```bash
git clone https://github.com/dark-saints/0-code-breaker.git
cd 0-code-breaker
npm install --legacy-peer-deps
cp .env.example .env   # set OWNER_NUMBER
npm start
```

---

<div align="center">

<img src="assets/bot_logo.png" width="80" />

**Made by dark-saints** · MIT License · Not affiliated with WhatsApp Inc.

</div>
