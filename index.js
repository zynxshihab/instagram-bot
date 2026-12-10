// index.js
const fs = require('fs');
const path = require('path');
const { loginInstagram } = require('./bot/login');
const { listenMessages } = require('./bot/listen');
const createApi = require('./bot/api');
const { loadModules } = require('./bot/handlerEvents');
const { connectDatabase } = require('./database'); // ডেটাবেস ইমপোর্ট
const config = require('./config.json');

async function startBot() {
    console.log(`🚀 Starting ${config.botName} by ZYNX...`);

    if (config.system && config.system.maintenanceMode) {
        console.log("⚠️ WARNING: Bot is in Maintenance Mode! Only Admins will get replies.");
    }

    try {
        // ১. ডেটাবেস কানেক্ট করা (যদি config.json-এ enabled থাকে)
        if (config.database && config.database.enabled) {
            await connectDatabase();
        }

        // ২. কমান্ড এবং ইভেন্ট লোড করা
        loadModules();

        // ৩. account.txt থেকে লগইন ডেটা রিড করা
        const accPath = path.join(__dirname, 'account.txt');
        if (!fs.existsSync(accPath)) {
            throw new Error("❌ account.txt file not found! Please create it.");
        }

        const data = fs.readFileSync(accPath, 'utf-8').trim().split('|');
        if (data.length < 2) {
            throw new Error("❌ Invalid account.txt format. Use: username|sessionid|session");
        }

        const username = data[0].trim();
        const credential = data[1].trim();
        const type = data[2] ? data[2].trim() : 'session'; // ডিফল্ট: session

        // ৪. zynx-ica দিয়ে লগইন
        console.log(`🔄 Logging in as @${username} via ${type}...`);
        const ig = await loginInstagram(username, credential, type);
        console.log("✅ Logged in to Instagram successfully!");

        // ৫. কাস্টম API তৈরি
        const api = createApi(ig);

        // ৬. মেসেজ লিসেনার চালু (MQTT)
        await listenMessages(ig, api);

    } catch (error) {
        console.error("\n❌ Failed to start bot:", error.message);
        
        // লগইন বা account.txt সংক্রান্ত এরর হলে ইউজারকে হিন্ট দেওয়া
        if (error.message.includes("account.txt") || error.message.includes("Login")) {
            console.error("💡 Tip: Make sure account.txt format is -> username|sessionid|session");
            console.error("💡 Tip: Check if your sessionid is expired. Try getting a new one.");
        }
    }
}

// বট চালু করা
startBot();