const axios = require('axios');
module.exports = {
    config: { name: "fact", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const res = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random');
        api.sendMessage(`🧠 **Did you know?**\n\n${res.data.text}`, event.threadID);
    }
};