module.exports = {
    config: { name: "daily", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, userData }) {
        const now = Date.now();
        const cooldown = 86400000; // 24 hours in ms
        const lastDaily = userData.lastDaily || 0;

        if (now - lastDaily < cooldown) {
            const timeLeft = cooldown - (now - lastDaily);
            const hours = Math.floor(timeLeft / 3600000);
            const mins = Math.floor((timeLeft % 3600000) / 60000);
            return api.sendMessage(`⏳ You already claimed your daily! Come back in ${hours}h ${mins}m.`, event.threadID);
        }

        userData.money += 500;
        userData.lastDaily = now;
        await userData.save();

        return api.sendMessage(`🎁 You claimed $500 daily reward!\n💰 Balance: $${userData.money}`, event.threadID);
    }
};
