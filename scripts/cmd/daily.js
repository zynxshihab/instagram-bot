module.exports = {
    config: { name: "daily", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, userData }) {
        const now = Date.now();
        const cd = 86400000; // 24h
        if (now - (userData.lastDaily || 0) < cd) return api.sendMessage("⏳ You already claimed today's reward!", event.threadID);
        
        userData.money += 500;
        userData.lastDaily = now;
        await userData.save();
        api.sendMessage(`🎁 You claimed $500!\n💰 Balance: $${userData.money}`, event.threadID);
    }
};