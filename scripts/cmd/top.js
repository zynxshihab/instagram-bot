// এটি মঙ্গোডিবি এবং সিকুয়ালাইজ দুটোতেই কাজ করবে
const { getOrCreateUser } = require('../../database');
module.exports = {
    config: { name: "top", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        // এখানে ডেটাবেস থেকে টপ ৫ জনকে বের করার লজিক বসাতে হবে। 
        // উদাহরণ (MongoDB): const topUsers = await Users.find().sort({ money: -1 }).limit(5);
        return api.sendMessage("🏆 **Top 5 Richest Users**\n\n(Feature coming soon from database)", event.threadID);
    }
};
