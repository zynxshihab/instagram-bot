const axios = require('axios');
module.exports = {
    config: { name: "joke", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const res = await axios.get('https://official-joke-api.appspot.com/random_joke');
        api.sendMessage(`😂 **${res.data.setup}**\n\n||${res.data.punchline}||`, event.threadID);
    }
};