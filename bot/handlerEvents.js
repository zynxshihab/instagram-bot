const fs = require('fs');
const path = require('path');
const config = require('../config.json');
const { getOrCreateUser, getOrCreateThread } = require('../database'); // ডেটাবেস থেকে ডেটা নেওয়ার জন্য

let commands = new Map();
let events = new Map();

function loadModules() {
    // মেমোরি ক্লিয়ার করা যাতে নতুন ফাইল আপডেট নেয়
    commands.clear();
    events.clear();

    // ১. cmd ফোল্ডার লোড (Try-Catch দিয়ে সুরক্ষিত করা হয়েছে)
    const cmdPath = path.join(__dirname, '../scripts/cmd');
    if (fs.existsSync(cmdPath)) {
        const cmdFiles = fs.readdirSync(cmdPath).filter(file => file.endsWith('.js'));
        for (const file of cmdFiles) {
            const filePath = path.join(cmdPath, file);
            try {
                delete require.cache[require.resolve(filePath)]; // Cache clear
                const command = require(filePath);
                if (command.config && command.config.name) {
                    commands.set(command.config.name, command);
                }
            } catch (error) {
                // কোনো কমান্ড লোড হতে ব্যর্থ হলে (যেমন canvas না থাকলে) বট ক্র্যাশ করবে না
                console.error(`⚠️ Failed to load command '${file}': ${error.message}`);
            }
        }
    }

    // ২. event ফোল্ডার লোড (Try-Catch দিয়ে সুরক্ষিত করা হয়েছে)
    const evtPath = path.join(__dirname, '../scripts/event');
    if (fs.existsSync(evtPath)) {
        const evtFiles = fs.readdirSync(evtPath).filter(file => file.endsWith('.js'));
        for (const file of evtFiles) {
            const filePath = path.join(evtPath, file);
            try {
                delete require.cache[require.resolve(filePath)]; // Cache clear
                const event = require(filePath);
                if (event.config && event.config.name) {
                    events.set(event.config.name, event);
                }
            } catch (error) {
                console.error(`⚠️ Failed to load event '${file}': ${error.message}`);
            }
        }
    }
    
    console.log(`🔄 System Reloaded! Commands: ${commands.size} | Events: ${events.size}`);
}

async function handleMessage(api, event) {
    const { body, threadID, senderID } = event;
    const isAdmin = config.adminIDs.includes(senderID.toString());

    // মেইনটেন্যান্স মোড চেক
    if (config.system && config.system.maintenanceMode && !isAdmin) {
        return; 
    }

    // 🌟 ডেটাবেস থেকে ইউজার এবং থ্রেডের ডেটা লোড করা
    let userData, threadData;
    if (config.database && config.database.enabled) {
        try {
            userData = await getOrCreateUser(senderID, "User_" + senderID);
            threadData = await getOrCreateThread(threadID);
            
            // যদি ইউজার ব্যান থাকে, তবে তাকে কোনো রিপ্লাই দেবে না
            if (userData && userData.banned) return;
        } catch (dbError) {
            console.error("❌ Database Error in handlerEvents:", dbError.message);
        }
    }

    // ১. ইভেন্টগুলো রান করা (onChat)
    for (const [name, evt] of events) {
        if (evt.onChat) {
            try { 
                await evt.onChat({ api, event, isAdmin, userData, threadData }); 
            } catch (e) { 
                console.error(`Event Error (${name}):`, e); 
            }
        }
    }

    // ২. কমান্ড প্রসেস করা
    if (!body || !body.startsWith(config.prefix)) return;

    const args = body.slice(config.prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    // কমান্ড রিলোড সিস্টেম (!reload)
    if (commandName === "reload" && isAdmin) {
        loadModules();
        return api.sendMessage("✅ System and Commands Reloaded Successfully without restart!", threadID);
    }

    if (!commands.has(commandName)) return;
    const command = commands.get(commandName);

    if (command.config.role === 1 && !isAdmin) {
        return api.sendMessage("⛔ You don't have permission to use this command.", threadID);
    }

    // ৩. কমান্ড এক্সিকিউট করা (userData এবং threadData পাস করা হলো)
    try {
        await command.onStart({ api, event, args, isAdmin, userData, threadData });
    } catch (error) {
        console.error(`❌ Error in command ${commandName}:`, error);
        api.sendMessage(`❌ Error: ${error.message}`, threadID);
    }
}

module.exports = { loadModules, handleMessage };