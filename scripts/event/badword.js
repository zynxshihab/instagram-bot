module.exports = {
    config: { name: "badword", author: "ZYNX" },
    onChat: async function({ api, event }) {
        const badWords = ["badword1", "badword2", "fuck", "shit"]; // এখানে শব্দগুলো দিন
        const text = event.body.toLowerCase();
        
        if (badWords.some(word => text.includes(word))) {
            return api.sendMessage(`⚠️ Please do not use bad words.`, event.threadID);
        }
    }
};
