// index.js

const { loginInstagram } = require('./bot/login');
const { listenMessages } = require('./bot/listen');
const createApi = require('./bot/api');
const { loadModules } = require('./bot/handlerEvents');
const config = require('./config.json');

// ⚠️ এখানে আপনার ইনস্টাগ্রামের আসল ডেটা দিন
const IG_USERNAME = "your_username_here"; 
const IG_SESSION_ID = "your_sessionid_here";

async function startBot() {
    console.log(`🚀 Starting ${config.botName} by ZYNX...`);

    try {
        // ১. কমান্ড এবং ইভেন্ট লোড করা
        loadModules();

        // ২. ইনস্টাগ্রামে লগইন করা (কুকি দিয়ে)
        console.log("🔄 Logging in to Instagram...");
        const ig = await loginInstagram(IG_USERNAME, IG_SESSION_ID);
        console.log("✅ Logged in to Instagram successfully!");

        // ৩. কাস্টম API তৈরি করা
        const api = createApi(ig);

        // ৪. মেসেজ রিসিভার (Listener) চালু করা
        await listenMessages(ig, api);

    } catch (error) {
        console.error("❌ Failed to start bot:", error);
    }
}

startBot();
