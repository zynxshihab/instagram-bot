module.exports = {
    config: { name: "8ball", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        if (!args[0]) return api.sendMessage("❓ Ask a question!", event.threadID);
        const responses = ["Yes.", "No.", "Maybe.", "Definitely!", "Never.", "Ask again later.", "I don't know."];
        const ans = responses[Math.floor(Math.random() * responses.length)];
        api.sendMessage(`🎱 **Question:** ${args.join(" ")}\n**Answer:** ${ans}`, event.threadID);
    }
};