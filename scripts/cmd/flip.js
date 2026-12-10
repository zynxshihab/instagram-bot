module.exports = {
    config: { name: "flip", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const res = Math.random() > 0.5 ? "Heads 🪙" : "Tails 🪙";
        api.sendMessage(`The coin landed on: **${res}**`, event.threadID);
    }
};