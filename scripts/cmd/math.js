const math = require('mathjs');
module.exports = {
    config: { name: "math", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        if (!args[0]) return api.sendMessage("Usage: !math 2+2*5", event.threadID);
        try {
            const result = math.evaluate(args.join(" "));
            return api.sendMessage(`🧮 Result: ${result}`, event.threadID);
        } catch (e) {
            return api.sendMessage("❌ Invalid equation.", event.threadID);
        }
    }
};
