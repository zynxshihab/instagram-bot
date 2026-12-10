module.exports = {
    config: { name: "roll", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        api.sendMessage(`🎲 You rolled a **${Math.floor(Math.random() * 6) + 1}**!`, event.threadID);
    }
};