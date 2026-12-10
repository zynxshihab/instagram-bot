module.exports = {
    config: { name: "gamble", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args, userData }) {
        const amount = parseInt(args[0]);
        if (!amount || amount <= 0) return api.sendMessage("❌ Usage: !gamble [amount]", event.threadID);
        if (userData.money < amount) return api.sendMessage("❌ You don't have enough money!", event.threadID);

        const win = Math.random() > 0.5;
        if (win) {
            userData.money += amount;
            await userData.save();
            api.sendMessage(`🎰 You WON! +$${amount}\n💰 Balance: $${userData.money}`, event.threadID);
        } else {
            userData.money -= amount;
            await userData.save();
            api.sendMessage(`🎰 You LOST! -$${amount}\n💰 Balance: $${userData.money}`, event.threadID);
        }
    }
};