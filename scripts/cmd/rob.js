module.exports = {
    config: { name: "rob", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, userData }) {
        const success = Math.random() > 0.4;
        if (success) {
            const amount = Math.floor(Math.random() * 500) + 50;
            userData.money += amount;
            await userData.save();
            api.sendMessage(`🥷 Successful heist! You stole **$${amount}**!`, event.threadID);
        } else {
            userData.money = Math.max(0, userData.money - 100);
            await userData.save();
            api.sendMessage(`🚔 You got caught! You paid a $100 fine.`, event.threadID);
        }
    }
};