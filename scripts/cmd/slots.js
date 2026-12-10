module.exports = {
    config: { name: "slots", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, userData }) {
        const items = ["🍒", "🍋", "🍇", "🍉", "⭐", "💎"];
        const r1 = items[Math.floor(Math.random() * items.length)];
        const r2 = items[Math.floor(Math.random() * items.length)];
        const r3 = items[Math.floor(Math.random() * items.length)];
        
        let msg = `🎰 **SLOTS** 🎰\n[ ${r1} | ${r2} | ${r3} ]\n\n`;
        if (r1 === r2 && r2 === r3) {
            userData.money += 1000;
            await userData.save();
            msg += `🎉 JACKPOT! You won $1000!`;
        } else if (r1 === r2 || r2 === r3 || r1 === r3) {
            userData.money += 100;
            await userData.save();
            msg += `✨ You matched 2! You won $100!`;
        } else {
            msg += `❌ No match. Better luck next time!`;
        }
        api.sendMessage(msg, event.threadID);
    }
};