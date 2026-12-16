<div align="center">

<img src="assets/banner.png" alt="0% Code Breaker — Next-Generation WhatsApp Bot" width="100%" />

# ⚡ 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ

**Next-Generation WhatsApp Bot** — groups, AI, media, downloaders, stickers, games & full automation.

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Baileys](https://img.shields.io/badge/Baileys-v7-00A82D?style=for-the-badge&logo=whatsapp&logoColor=white)](https://github.com/WhiskeySockets/Baileys)
[![License](https://img.shields.io/badge/License-MIT-8A2BE2?style=for-the-badge)](#license)
[![Version](https://img.shields.io/badge/Version-4.1.0-00E5FF?style=for-the-badge)](#)

<img src="assets/bot_logo.png" alt="0% Code Breaker logo" width="180" />

</div>

---

## ✨ Overview

**𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ** is a fast, lightweight and fully-featured WhatsApp Multi-Device bot built on **Baileys v7**. It ships with more than **200 commands** across 13 categories, a hacker-style menu with command names only (`.menu admin`, `.menu ai`, …), automatic group moderation, anti-spam protection, AI chat & image generation, downloaders and a large library of sticker / image effects.

| | |
|---|---|
| **Engine** | Baileys `7.0.0-rc.9` (Multi-Device, QR + Pairing code) |
| **Runtime** | Node.js 18+ (recommended 20 LTS) |
| **Modes** | Public / Private (`.mode`) |
| **Newsletter tag** | Every reply carries the `𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ` channel tag |
| **Menu** | 12 categories, single-section views, status cards |

---

## 🚀 Features

<table>
<tr><td width="50%" valign="top">

**🛡️ Group Administration**
- Ban / unban, kick, promote, demote
- Mute / unmute with timers
- Warning system (`.warn`, `.warnings`)
- Tag all, hidden tag, tag non-admins
- Welcome / goodbye messages
- Auto reset invite link
- Group info, staff, top members

**🤖 AI & Smart Tools**
- `.ai`, `.gpt`, `.gemini` chat
- `.imagine`, `.flux` image generation
- `.sora` AI video
- AI group chatbot (`.chatbot`)
- Translate (`.trt`), TTS (`.tts`)

</td><td width="50%" valign="top">

**📥 Downloaders**
- YouTube audio / video (`.play`, `.song`, `.video`)
- Spotify, Instagram, Facebook
- TikTok (no watermark)
- Twitter / X

**🎨 Stickers & Media**
- Image / video → sticker, `.attp`
- Telegram sticker packs, crop, take
- Remove background, HD enhance, blur
- 18+ textmaker 3D logo styles
- Emojimix, meme generator

</td></tr>
<tr><td width="50%" valign="top">

**🔒 Protection**
- Antilink (all / WhatsApp / social / channel)
- Antibadword, antitag, antibot
- Antidelete (recover deleted messages)
- Anticall, PM blocker
- Autoread, autotyping, autoreact
- Auto view / react status, save status

</td><td width="50%" valign="top">

**🎮 Fun & Games**
- Tic-tac-toe, hangman, trivia
- Truth or dare, 8-ball
- Ship, compliment, insult, roast cards
- Anime reactions (hug, kiss, pat…)
- 15+ misc profile-picture effects

</td></tr>
<tr><td width="50%" valign="top">

**🆕 v4.1.0 Upgrades**
- Sticker → command bindings (`.setcmd`)
- Antispam flood control, antisticker,
  antistatus, antistatuspost
- Antipromote / antidemote guards
- Autobio, autoblock, auto-greet
- Notes, presence, blue ticks
- Session-ID login (`SESSION_ID`)
- `.toimg` `.tovn` `.toaudio` `.tovid`
- Dynamic prefix (`.setprefix`, no-prefix)
- Hacker menu, dev card, `.sys` `.about`

</td><td width="50%" valign="top">

**🧭 Menu**
- `.menu` — full menu (names only)
- `.menu <category>` — one section
- `.menu all` — every command in one block
- Categories: general, admin, protect,
  owner, sticker, download, ai, textmaker,
  games, fun, anime, misc, dev
- `.alive` / `.ping` / `.sys` status cards
- Every reply tagged with the channel

</td></tr>
</table>

---

## ⚙️ Requirements

- **Node.js ≥ 18** (20 LTS recommended)
- **FFmpeg** (for audio / video / stickers)
- Git (optional)
- A WhatsApp account (second number recommended)

---

## 📦 Installation

### 1. Clone / download

```bash
git clone https://github.com/<YOUR-USERNAME>/ZeroCodeBreaker-MD.git
cd ZeroCodeBreaker-MD
```

### 2. Install dependencies

```bash
npm install --legacy-peer-deps
```

### 3. Configure

```bash
cp .env.example .env
nano .env
```

```env
OWNER_NUMBER=254794648028        # your number, country code, no +
OWNER_NAME=Owner
PREFIX=.
# SESSION_ID=ZCB~...              # optional: login without QR
CHANNEL_LINK=https://whatsapp.com/channel/your-invite-code
```

> The official newsletter JID is `120363433928485564@newsletter`. Set `CHANNEL_LINK` to your public channel invite link for clickable joins. You can also edit **`settings.js`** or **`lib/brand.js`** (single source of truth for the bot name, newsletter and links).

### 4. Start the bot

```bash
# QR code login (scan with WhatsApp > Linked devices)
npm start

# Pairing code login (enter the 8-digit code in WhatsApp)
npm run pair
```

**Using PM2 (24/7 hosting):**

```bash
npm install -g pm2
pm2 start ecosystem.config.js
pm2 logs zero-code-breaker
pm2 save && pm2 startup
```

**Using Docker:**

```bash
docker build -t zero-code-breaker .
docker run -d --name zcb --env-file .env -v $(pwd)/session:/app/session zero-code-breaker
```

### 5. Termux (Android)

```bash
pkg update -y && pkg install nodejs-lts git ffmpeg -y
git clone https://github.com/<YOUR-USERNAME>/ZeroCodeBreaker-MD.git
cd ZeroCodeBreaker-MD
npm install --legacy-peer-deps
npm start
```

---

## ☁️ One-Click Deployment

Replace **`<YOUR-USERNAME>`** with your GitHub username after forking this repository.

<div align="center">

**Heroku**
[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://dashboard.heroku.com/new?template=https://github.com/<YOUR-USERNAME>/ZeroCodeBreaker-MD)

**Koyeb**
[![Deploy to Koyeb](https://www.koyeb.com/static/images/deploy/button.svg)](https://app.koyeb.com/deploy?type=git&repository=github.com/<YOUR-USERNAME>/ZeroCodeBreaker-MD&branch=main&name=zero-code-breaker)

**Render**
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/<YOUR-USERNAME>/ZeroCodeBreaker-MD)

**Railway**
[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template?template=https://github.com/<YOUR-USERNAME>/ZeroCodeBreaker-MD)

**Replit**
[![Run on Replit](https://replit.com/badge/github/<YOUR-USERNAME>/ZeroCodeBreaker-MD)](https://replit.com/github/<YOUR-USERNAME>/ZeroCodeBreaker-MD)

**Wispbyte / Katabump / panels**
Upload the ZIP → set `OWNER_NUMBER` in *Startup* → start.

</div>

> **Tip:** on cloud hosts that restart or sleep, enable **always-on** (paid plan) or use a panel host. The deployed service URL also hosts the pairing website; enter a number there to request a code. The bot must be running and not already linked.

---

## 🔐 Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `OWNER_NUMBER` | ✅ | Owner WhatsApp number, country code, no `+` or spaces |
| `OWNER_NAME` | ➖ | Owner display name (default `Owner`) |
| `BOTNAME` / `BOT_PACKNAME` | ➖ | Bot name and sticker pack name |
| `PREFIX` | ➖ | Command prefix (default `.`; `none` = no prefix) |
| `SESSION_ID` | ➖ | Session ID from `.getsession` (login without QR) |
| `DEV_NUMBER` | ➖ | Developer number shown by `.dev` |
| `BOT_EXPIRATION_DATE` | ➖ | Bot expiry date `dd/mm/yyyy` |
| `BOT_OWNER` | ➖ | Owner display name |
| `PORT` | ➖ | Pairing website port (host-provided `PORT`, default 3000) |\n| `PAIRING_NUMBER` | ➖ | Legacy pairing number setting |
| `CHANNEL_LINK` | ➖ | Public WhatsApp channel invite link |
| `SUPPORT_GROUP` | ➖ | Support group invite link |
| `REPO_URL` | ➖ | Your GitHub repository (for `.repo` / `.github`; left unset by default) |
| `UPDATE_ZIP_URL` | ➖ | ZIP used by `.update` |
| `KNIGHT_API_URL` / `KNIGHT_API_KEY` | ➖ | Media / AI API (preconfigured) |
| `TZ` | ➖ | Timezone, e.g. `Africa/Nairobi` |

---

## 🖼️ Anime Bot Picture & WhatsApp Profile

The project now includes original Code Breaker anime artwork in `assets/bot_image.jpg` (used by the menu, `.alive`, and `.repo`), plus a high-resolution PNG and a looping promotional GIF. To apply the packaged anime image as the **actual WhatsApp bot profile picture** after the bot is logged in, send `.setpp` from the owner account. To choose a different image, reply to an image or sticker with `.setpp` instead. This updates the account profile only when you run the command; the ZIP cannot change a WhatsApp account that is not connected here.

The GIF is an optional shareable promo asset. WhatsApp does not provide a reliable way to prevent recipients from saving or screen-recording a shared image, GIF, or video.

---

## 📢 Official WhatsApp Newsletter

The configured newsletter JID is **`120363433928485564@newsletter`**. It is included in bot message metadata and shown by `.channel` and `.repo`. A JID is an internal channel identifier, not a public invite URL; to show a clickable join link, add the channel's public invite URL as `CHANNEL_LINK` in `.env`.

---

## 🎨 Sticker Commands (new)

Bind any command to a sticker. Then **sending that sticker runs the command** (works for everyone in the chat).

| Step | What to send |
| :--- | :--- |
| 1. Send the sticker you want to use | any sticker |
| 2. Reply to it with | `.setcmd <command>` (owner / sudo only) |
| 3. Test it | send the same sticker → command runs |
| 4. Manage | `.stickercmds` list · `.delcmd <command>` · `.clearcmds` · `.stickercmd on/off` |

```
You:  .setcmd trt en hello        (reply to a sticker)
Bot:  ✅ Sticker command saved
      › Sends this sticker → .trt en hello
```

Safety: owner/admin commands (`.ban`, `.kick`, `.setsession`, `.sudo`, …) can never be bound to a sticker.

---

## 🧭 Commands

Send **`.menu`** to the bot for the full interactive menu, or open one section:

| Category | Command | Example |
| :--- | :--- | :--- |
| General | `.menu general` | `.alive`, `.ping`, `.owner` |
| AI | `.menu ai` | `.ai explain quantum physics` |
| Group Admin | `.menu admin` | `.tagall`, `.antilink on` |
| Owner | `.menu owner` | `.mode private`, `.settings` |
| Downloader | `.menu download` | `.play faded` |
| Stickers | `.menu sticker` | reply to image with `.s` |
| Textmaker | `.menu textmaker` | `.neon CODE` |
| Games | `.menu games` | `.trivia` |
| Fun | `.menu fun` | `.ship @user` |
| Anime | `.menu anime` | `.hug` |
| Misc | `.menu misc` | `.heart` |
| Developer | `.menu dev` | `.repo` |
| Sticker cmds | `.menu sticker` | `.setcmd`, `.toimg`, `.tovn` |
| Protection | `.menu protect` | `.antispam on`, `.antisticker on`, `.protect` |
| Owner | `.menu owner` | `.autobio`, `.presence`, `.getsession` |

New in this build:

- **`.channel` / `.newsletter`** — show the bot's WhatsApp channel
- **`.support`** — support group / owner contact
- **`.menu <category>`** — open a single category (names only, no descriptions)
- **`.setcmd`** — sticker → command bindings
- **`.antispam` / `.antisticker` / `.antistatus` / `.antipromote`** — new protections
- **`.autobio` / `.autoblock` / `.autogreet` / `.presence` / `.bluetick`** — owner automation
- **`.getsession` / `.setsession`** — export or restore the session as a SESSION_ID
- **`.toimg` / `.tovn` / `.toaudio` / `.tovid`** — media converters
- **`.setprefix`** — change the command prefix (or disable it)
- **`.ping`** / **`.alive`** — redesigned status cards (uptime, RAM, platform)

---

## 🎨 Customization

Everything user-facing is controlled from one place:

```js
// lib/brand.js
name: '𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ',   // styled display name
namePlain: '0% CODE BREAKER',       // ASCII name
newsletterJid: '120363433928485564@newsletter',
newsletterName: '𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ',
channelLink: '',                    // public invite link
```

Other files:

| File | Purpose |
| :--- | :--- |
| `settings.js` | Owner, version, mode, API keys |
| `commands/help.js` | Menu categories and command list |
| `lib/ui.js` | Shared cards / dividers / footers |
| `assets/bot_image.jpg` | Menu + `.alive` + `.repo` image and default `.setpp` profile art |
| `assets/code_breaker_anime.png` | High-resolution original anime avatar |
| `assets/code_breaker.gif` | Optional looping anime promo (shareable; saving cannot be blocked) |
| `assets/banner.png` | README banner |

---

## 🔄 Updating

```bash
git pull
npm install --legacy-peer-deps
```

Or from WhatsApp: `.update` (owner only, when `UPDATE_ZIP_URL` points to your repo).

---

## 🧯 Troubleshooting

| Problem | Fix |
| :--- | :--- |
| `Conflict / connection replaced` | Close other sessions of the bot or WhatsApp Web on the same account |
| Pairing code not showing | Set `OWNER_NUMBER` and run `npm run pair` |
| `sharp` build error | `npm install --legacy-peer-deps` or Node 18/20 |
| Stickers fail | Install FFmpeg (`sudo apt install ffmpeg`) |
| Bot stops on free hosts | Use always-on hosting or a panel |
| `.repo` / `.update` fails | Set `REPO_URL` / `UPDATE_ZIP_URL` to your repository |

---

## 🙏 Credits

- **Original base project:** [Knightbot-MD](https://github.com/mruniquehacker/Knightbot-MD) by **Professor** — this bot is a rebrand and enhancement of it.
- [Baileys](https://github.com/WhiskeySockets/Baileys) — WhatsApp Web API
- All API providers used for media / AI features

## 📜 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE).

## ⚠️ Disclaimer

This bot is not affiliated with, or endorsed by, WhatsApp Inc. Using unofficial APIs may lead to account bans. Use it responsibly and at your own risk. Do not use it for spam, harassment or illegal activities.

<div align="center">

**⚡ 𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ — Breaking limits, one message at a time.**

</div>
