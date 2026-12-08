const { Users } = require('../../database/mongodb'); // mongodb বা sqlite অনুযায়ী ইমপোর্ট পরিবর্তন করুন
module.exports = {
    config: { name: "admin", role: 1, author: "ZYNX" }, // Role 1 = Admin Only
    onStart: async function({ api, event, args, userData }) {
        const action = args[0];
        if (action === "ban") {
            userData.banned = true;
            await userData.save();
            return api.sendMessage("⛔ You have been banned from using the bot.", event.threadID);
        } else if (action === "unban") {
            userData.banned = false;
            await userData.save();
            return api.sendMessage("✅ You have been unbanned.", event.threadID);
        }
        return api.sendMessage("Usage: !admin [ban/unban]", event.threadID);
    }
};
