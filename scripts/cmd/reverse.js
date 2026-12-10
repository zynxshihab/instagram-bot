module.exports = {
    config: { name: "reverse", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        if (!args[0]) return api.sendMessage("❌ Provide text to reverse.", event.threadID);
        const rev = args.join(" ").split("").reverse().join("");
        api.sendMessage(`🔄 ${rev}`, event.threadID);
    }
};