module.exports = {
    config: { name: "work", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, userData }) {
        const jobs = ["Web Developer", "Police Officer", "Farmer", "Gamer", "Streamer"];
        const randomJob = jobs[Math.floor(Math.random() * jobs.length)];
        const earned = Math.floor(Math.random() * 200) + 50; // 50 - 250
        
        userData.money += earned;
        await userData.save();

        return api.sendMessage(`👨‍💻 You worked as a **${randomJob}** and earned **$${earned}**!\n💰 Balance: $${userData.money}`, event.threadID);
    }
};
