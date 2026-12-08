// scripts/cmd/ping.js

module.exports = {
    config: {
        name: "ping",
        version: "1.0",
        author: "ZYNX", // আপনার নাম
        role: 0, // 0 = Everyone, 1 = Admin Only
        category: "system"
    },
    
    // Goat Bot-এর মতো ফাংশন
    onStart: async function({ api, event }) {
        return api.sendMessage(`🏓 Pong! I am online.\nHello User ID: ${event.senderID}`, event.threadID);
    }
};
