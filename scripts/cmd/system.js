const os = require('os');
module.exports = {
    config: { name: "system", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const totalMem = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
        const freeMem = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);
        const cpus = os.cpus().length;
        return api.sendMessage(`💻 **System Info**\n\n🧠 CPU Cores: ${cpus}\n📟 RAM Total: ${totalMem} GB\n🔋 RAM Free: ${freeMem} GB`, event.threadID);
    }
};
