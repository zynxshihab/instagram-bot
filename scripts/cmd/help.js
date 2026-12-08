const config = require('../../config.json');
module.exports = {
    config: { name: "help", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const helpText = `🤖 **${config.botName} Commands**\n\n` +
            `⚙️ **System:**\n` +
            `!uptime - Bot uptime\n` +
            `!system - Server info\n` +
            `!time - Current time\n\n` +
            `🎨 **Canvas:**\n` +
            `!fbcover [Name] [Hobby]\n` +
            `!welcome [Name]\n\n` +
            `📥 **Downloader:**\n` +
            `!ytdl [url]\n` +
            `!igdl [url]\n\n` +
            `🎮 **Economy:**\n` +
            `!daily - Claim $500\n` +
            `!work - Earn money\n` +
            `!balance - Check balance\n\n` +
            `🛠️ **Utility:**\n` +
            `!math [equation]\n` +
            `!translate [lang] [text]\n` +
            `!quote - Random quote\n` +
            `!uid - Get your ID`;
                         
        return api.sendMessage(helpText, event.threadID);
    }
};
