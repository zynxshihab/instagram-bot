const fs = require('fs');
const path = require('path');
const config = require('../config.json');

const commands = new Map();

// কমান্ড লোডার ফাংশন
function loadCommands() {
    const commandFiles = fs.readdirSync(path.join(__dirname, '../commands')).filter(file => file.endsWith('.js'));
    for (const file of commandFiles) {
        const command = require(`../commands/${file}`);
        commands.set(command.config.name, command);
        console.log(`✅ Loaded command: ${command.config.name}`);
    }
}

// মেসেজ প্রসেস করার ফাংশন
async function handleMessage(ig, message, threadId, senderId) {
    const text = message.text;
    if (!text || !text.startsWith(config.prefix)) return;

    const args = text.slice(config.prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    if (!commands.has(commandName)) return;

    const command = commands.get(commandName);

    // Goat Bot-এর মতো ইভেন্ট অবজেক্ট তৈরি
    const event = {
        body: text,
        threadID: threadId,
        senderID: senderId,
        args: args,
        isAdmin: config.adminIDs.includes(senderId.toString())
    };

    // কমান্ড এক্সিকিউট করা
    try {
        await command.onStart({ ig, event, message });
    } catch (error) {
        console.error(`❌ Error executing command ${commandName}:`, error);
    }
}

module.exports = { loadCommands, handleMessage };
