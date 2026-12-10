module.exports = {
    config: { name: "ping", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const start = Date.now();
        await api.sendMessage("🏓 Pinging...", event.threadID);
        const ping = Date.now() - start;
        api.sendMessage(`🚀 Pong! Latency: ${ping}ms`, event.threadID);
    }
};