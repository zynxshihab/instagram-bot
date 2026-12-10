const axios = require('axios');
module.exports = {
    config: { name: "meme", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        try {
            const res = await axios.get('https://meme-api.com/gimme');
            await api.sendMessage({ body: `😂 **${res.data.title}**\nFrom: r/${res.data.subreddit}`, attachment: res.data.url }, event.threadID);
        } catch(e) { api.sendMessage("❌ Failed to fetch meme.", event.threadID); }
    }
};