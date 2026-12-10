const os = require('os');
module.exports = {
    config: { name: "sysinfo", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const mem = (os.totalmem() / 1073741824).toFixed(2);
        api.sendMessage(`💻 **System Info**\n\n🖥️ OS: ${os.type()} ${os.release()}\n🧠 CPU Cores: ${os.cpus().length}\n💾 RAM: ${mem} GB`, event.threadID);
    }
};