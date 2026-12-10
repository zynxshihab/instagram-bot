const config = require('../../config.json');
module.exports = {
    config: { name: "botinfo", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const msg = `🤖 **${config.botName}**\n👨‍💻 Author: ZYNX\n📦 Prefix: ${config.prefix}\n🚀 Platform: Node.js\n⚙️ Structure: Goat Bot`;
        api.sendMessage(msg, event.threadID);
    }
};