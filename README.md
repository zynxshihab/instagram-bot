<div align="center">

<!-- Animated Typing Header -->
<a href="https://git.io/typing-svg">
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=700&size=35&pause=1000&color=36BCF7&center=true&vCenter=true&width=800&lines=🤖+ZYNX+Insta+Bot;Goat+Bot+Structure;Modular+Commands+%26+Events;Made+with+❤️+by+ZYNX" alt="Typing SVG" />
</a>

<br/>

<!-- Animated Badges -->
<p align="center">
  <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" />
  <img src="https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
</p>

<!-- Animated Status GIF -->
<img src="https://media.giphy.com/media/qgQUggAC3Pfv687qPC/giphy.gif" width="300" alt="Coding GIF">

</div>

---

## 📖 About This Project

**ZYNX Insta Bot** is a powerful, fully modular Instagram bot built with Node.js. It is heavily inspired by the famous **Facebook Goat Bot** structure. It allows you to run commands, listen to events (like auto-replies), and manage user data using a robust database system.

### ✨ Key Features
- 🔥 **Goat Bot Structure:** Separate `scripts/cmd` and `scripts/event` folders.
- 🔄 **Hot Reload:** Add/Edit commands and events without restarting the bot (`!reload`).
- 🗄️ **Dual Database:** Choose between **SQLite** (Local) or **MongoDB** (Cloud) directly from `config.json`.
- 🔐 **Secure Login:** Cookie/Session ID based login to avoid 2FA issues.
- ⚡ **Custom API Wrapper:** Use `api.sendMessage()` just like Facebook bots.
- 🛡️ **Admin & Maintenance Mode:** Control who can use the bot.

---

## 📁 Directory Structure

```text
zynx-ica/
├── config.json             # Bot settings (Prefix, Admin, DB config)
├── account.txt             # Your Instagram Session ID
├── index.js                # Main entry point
├── database/               # Database connectors
│   ├── index.js            # Database Controller
│   ├── mongodb.js          # MongoDB logic
│   └── sqlite.js           # SQLite logic
├── bot/                    # Core Bot Logic
│   ├── api.js              # sendMessage, getCurrentUserID
│   ├── handlerEvents.js    # Command & Event dispatcher
│   ├── listen.js           # Real-time MQTT listener
│   └── login.js            # Login system
└── scripts/                # YOUR BOT MODULES
    ├── cmd/                # Command files (e.g., ping.js)
    └── event/              # Event files (e.g., chat.js)
🚀 Setup & Installation
1️⃣ Prerequisites
Node.js (v16 or higher)

Git

2️⃣ Install Dependencies
Open your terminal in the project folder and run:

bash
npm install
3️⃣ Configure the Bot (config.json)
Set your Instagram User ID in adminIDs and configure your database.

json
{
  "botName": "ZYNX Insta Bot",
  "prefix": "!",
  "adminIDs": ["YOUR_INSTAGRAM_USER_ID"],
  "database": {
    "enabled": true,
    "type": "sqlite",
    "sqlitePath": "./database/db.sqlite"
  }
}
4️⃣ Login Setup (account.txt)
Create a file named account.txt in the root directory and paste your Instagram credentials in this format:

text
your_username|your_sessionid|session
⚠️ Note: Do NOT use your real account. Use a clone/fake account. To get your sessionid, log in to Instagram on a browser, press F12, go to Application > Cookies, and copy the sessionid value.

5️⃣ Start the Bot
bash
node index.js
or

bash
npm start
🛠️ How to Create Commands & Events
Adding a Command
Create a new file in scripts/cmd/hello.js:

javascript
module.exports = {
    config: {
        name: "hello",
        version: "1.0",
        author: "ZYNX",
        role: 0 // 0 = Everyone, 1 = Admin
    },
    onStart: async function({ api, event, userData }) {
        return api.sendMessage(`Hello ${userData.name}!`, event.threadID);
    }
};
Adding an Event (Auto-Reply)
Create a new file in scripts/event/chat.js:

javascript
module.exports = {
    config: { name: "chat" },
    onChat: async function({ api, event }) {
        if (event.body.toLowerCase() === "hi") {
            return api.sendMessage("Hello there! 👋", event.threadID);
        }
    }
};
⚠️ Disclaimer
This bot uses an Unofficial Instagram API (via zynx-ica). Using this on your main account can result in a temporary block, challenge, or permanent ban. Use it at your own risk. The author (ZYNX) is not responsible for any account bans.

<div align="center"> <h3>👨‍💻 Author: ZYNX</h3> <p align="center"> <a href="https://github.com/zynxshihab"> <img src="https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /> </a> </p> <!-- Animated Footer --> <img src="https://capsule-render.vercel.app/api?type=waving&color=timeGradient&height=120&section=footer&text=Happy%20Coding!&fontSize=30&fontAlignY=80" /> </div> ```