const moment = require('moment-timezone');
module.exports = {
    config: { name: "time", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const time = moment().tz("Asia/Dhaka").format("hh:mm A, DD MMM YYYY");
        return api.sendMessage(`🕒 Current Time (BD): ${time}`, event.threadID);
    }
};
