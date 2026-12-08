const axios = require('axios');
module.exports = {
    config: { name: "quote", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        try {
            const res = await axios.get("https://api.quotable.io/random");
            return api.sendMessage(`💬 "${res.data.content}"\n\n— **${res.data.author}**`, event.threadID);
        } catch (e) {
            return api.sendMessage("❌ Failed to fetch quote.", event.threadID);
        }
    }
};
