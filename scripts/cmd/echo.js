module.exports = {
    config: { name: "echo", role: 1, author: "ZYNX" }, // Admin Only
    onStart: async function({ api, event, args }) {
        if (!args[0]) return;
        api.sendMessage(args.join(" "), event.threadID);
    }
};