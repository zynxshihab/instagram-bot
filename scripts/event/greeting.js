module.exports = {
    config: { name: "greeting", author: "ZYNX" },
    onChat: async function({ api, event }) {
        const text = event.body.toLowerCase();
        if (text === "hello" || text === "hi" || text === "hlw") {
            return api.sendMessage(`👋 Hello! I am ZYNX Bot. Type !help to see my commands.`, event.threadID);
        }
    }
};
