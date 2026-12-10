const axios = require('axios');
module.exports = {
    config: { name: "weather", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        if (!args[0]) return api.sendMessage("Usage: !weather [city]", event.threadID);
        try {
            const res = await axios.get(`https://wttr.in/${args[0]}?format=j1`);
            const c = res.data.current_condition[0];
            api.sendMessage(`🌤️ **Weather in ${args[0]}**\n🌡️ Temp: ${c.temp_C}°C\n💨 Wind: ${c.windspeedKmph} km/h\n☁️ Condition: ${c.weatherDesc[0].value}`, event.threadID);
        } catch(e) { api.sendMessage("❌ City not found.", event.threadID); }
    }
};