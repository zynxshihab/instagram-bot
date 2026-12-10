const axios = require('axios');
module.exports = {
    config: { name: "advice", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const res = await axios.get('https://api.adviceslip.com/advice');
        api.sendMessage(`💡 **Advice:**\n\n${res.data.slip.advice}`, event.threadID);
    }
};