module.exports = {
    config: { name: "uid", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        return api.sendMessage(`🆔 Your Instagram ID: ${event.senderID}`, event.threadID);
    }
};
