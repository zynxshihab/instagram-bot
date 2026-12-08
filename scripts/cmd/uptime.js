module.exports = {
    config: { name: "uptime", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const uptime = process.uptime();
        const hours = Math.floor(uptime / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        const seconds = Math.floor(uptime % 60);
        return api.sendMessage(`⏱️ **Bot Uptime:** ${hours}h ${minutes}m ${seconds}s`, event.threadID);
    }
};
