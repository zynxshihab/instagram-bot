const { loginInstagram } = require('./bot/login');
const { listenMessages } = require('./bot/listen');
const createApi = require('./bot/api');
const { loadModules } = require('./bot/handlerEvents');
const config = require('./config.json');

async function startBot() {
    console.log(`🚀 Starting ${config.botName} by ZYNX...`);

    if (config.system.maintenanceMode) {
        console.log("⚠️ WARNING: Bot is in Maintenance Mode! Only Admins will get replies.");
    }

    try {
        // ১. কমান্ড এবং ইভেন্ট লোড করা
        loadModules();

        // ২. account.txt থেকে লগইন
        console.log("🔄 Logging in via account.txt...");
        const ig = await loginInstagram();
        console.log("✅ Logged in to Instagram successfully!");

        // ৩. কাস্টম API তৈরি
        const api = createApi(ig);

        // ৪. মেসেজ লিসেনার চালু
        await listenMessages(ig, api);

    } catch (error) {
        console.error("❌ Failed to start bot:", error.message);
    }
}

startBot();
