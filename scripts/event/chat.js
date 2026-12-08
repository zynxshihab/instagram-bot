module.exports = {
    config: {
        name: "chat",
        version: "1.0"
    },
    onChat: async function({ api, event }) {
        const text = event.body.toLowerCase();
        
        // সাধারণ মেসেজে অটো রিপ্লাই
        if (text === "hello" || text === "hi") {
            return api.sendMessage("👋 Hello! I am an Instagram bot. Type !help to see my commands.", event.threadID);
        }

        if (text === "bye") {
            return api.sendMessage("👋 Goodbye! Have a nice day.", event.threadID);
        }
    },
    
    onEvent: async function({ api, event }) {
        // ভবিষ্যতে অন্য কোনো নির্দিষ্ট ইভেন্টের জন্য ব্যবহার করা যাবে
    }
};
