const axios = require('axios');
module.exports = {
    config: { name: "translate", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        if (args.length < 2) return api.sendMessage("Usage: !translate [lang] [text]\nExample: !translate bn Hello", event.threadID);
        const lang = args[0];
        const text = args.slice(1).join(" ");
        
        try {
            const res = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(text)}`);
            return api.sendMessage(`🌐 **Translated (${lang}):**\n${res.data[0][0][0]}`, event.threadID);
        } catch (e) {
            return api.sendMessage("❌ Translation failed.", event.threadID);
        }
    }
};
