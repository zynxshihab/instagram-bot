const fs = require('fs');
const path = require('path');
const config = require('../config.json');

let commands = new Map();
let events = new Map();

function loadModules() {
    // মেমোরি ক্লিয়ার করা যাতে নতুন ফাইল আপডেট নেয়
    commands.clear();
    events.clear();

    // ১. cmd ফোল্ডার লোড
    const cmdPath = path.join(__dirname, '../scripts/cmd');
    if (fs.existsSync(cmdPath)) {
        const cmdFiles = fs.readdirSync(cmdPath).filter(file => file.endsWith('.js'));
        for (const file of cmdFiles) {
            const filePath = path.join(cmdPath, file);
            delete require.cache[require.resolve(filePath)]; // Cache clear
            const command = require(filePath);
            if (command.config && command.config.name) {
                commands.set(command.config.name, command);
            }
        }
    }

    // ২. event ফোল্ডার লোড
    const evtPath = path.join(__dirname, '../scripts/event');
    if (fs.existsSync(evtPath)) {
        const evtFiles = fs.readdirSync(evtPath).filter(file => file.endsWith('.js'));
        for (const file of evtFiles) {
            const filePath = path.join(evtPath, file);
            delete require.cache[require.resolve(filePath)]; // Cache clear
            const event = require(filePath);
            if (event.config && event.config.name) {
                events.set(event.config.name, event);
            }
        }
    }
    
    console.log(`🔄 System Reloaded! Commands: ${commands.size} | Events: ${events.size}`);
}

async function handleMessage(api, event) {
    const { body, threadID, senderID } = event;
    const isAdmin = config.adminIDs.includes(senderID.toString());

    // মেইনটেন্যান্স মোড চেক
    if (config.system.maintenanceMode && !isAdmin) {
        // যদি মেইনটেন্যান্স মোড অন থাকে, অ্যাডমিন ছাড়া কেউ কিছু করতে পারবে না
        return; 
    }

    // ১. ইভেন্টগুলো রান করা (onChat)
    for (const [name, evt] of events) {
        if (evt.onChat) {
            try { await evt.onChat({ api, event, isAdmin }); } 
            catch (e) { console.error(`Event Error (${name}):`, e); }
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

    try {
        await command.onStart({ api, event, args, isAdmin });
    } catch (error) {
        console.error(`❌ Error in command ${commandName}:`, error);
        api.sendMessage(`❌ Error: ${error.message}`, threadID);
    }
}

module.exports = { loadModules, handleMessage };
