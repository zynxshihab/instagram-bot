module.exports = {
    config: { name: "balance", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, userData }) {
        if (!userData) return api.sendMessage("⚠️ Database disabled.", event.threadID);
        api.sendMessage(`💰 **${userData.name}'s Balance**\n\n💵 Money: $${userData.money}\n⭐ Exp: ${userData.exp}`, event.threadID);
    }
};