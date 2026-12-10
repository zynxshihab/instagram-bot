module.exports = {
    config: { name: "uid", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        api.sendMessage(`🆔 Your ID: \`${event.senderID}\`\n🧵 Thread ID: \`${event.threadID}\``, event.threadID);
    }
};