module.exports = {
    config: { name: "password", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        const len = parseInt(args[0]) || 12;
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
        let pass = "";
        for (let i = 0; i < len; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
        api.sendMessage(`🔐 **Generated Password (${len} chars):**\n\`${pass}\``, event.threadID);
    }
};