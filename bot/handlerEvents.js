const fs = require('fs');
const path = require('path');
const config = require('../config.json');

const commands = new Map();
const events = new Map();

function loadModules() {
    // ১. scripts/cmd থেকে কমান্ড লোড করা
    const cmdPath = path.join(__dirname, '../scripts/cmd');
    if (fs.existsSync(cmdPath)) {
        const cmdFiles = fs.readdirSync(cmdPath).filter(file => file.endsWith('.js'));
        for (const file of cmdFiles) {
            const command = require(`${cmdPath}/${file}`);
            commands.set(command.config.name, command);
            console.log(`✅ Loaded Command: ${command.config.name}`);
        }
    }

    // ২. scripts/event থেকে ইভেন্ট লোড করা
    const evtPath = path.join(__dirname, '../scripts/event');
    if (fs.existsSync(evtPath)) {
        const evtFiles = fs.readdirSync(evtPath).filter(file => file.endsWith('.js'));
        for (const file of evtFiles) {
            const event = require(`${evtPath}/${file}`);
            events.set(event.config.name, event);
            console.log(`✅ Loaded Event: ${event.config.name}`);
        }
    }
}

async function handleMessage(api, event) {
    const { body, threadID, senderID } = event;
    const isAdmin = config.adminIDs.includes(senderID.toString());

    // ১. ইভেন্টগুলো রান করা
    for (const [name, evt] of events) {
        if (evt.onChat) {
            try {
                await evt.onChat({ api, event, isAdmin });
            } catch (e) {
                console.error(`Error in event ${name}:`, e);
            }
        }
        if (evt.onEvent && event.type === evt.config.eventType) {
            try {
                await evt.onEvent({ api, event, isAdmin });
            } catch (e) {
                console.error(`Error in event ${name}:`, e);
            }
        }
    }

    // ২. কমান্ড প্রসেস করা
    if (!body || !body.startsWith(config.prefix)) return;

    const args = body.slice(config.prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    if (!commands.has(commandName)) return;
    const command = commands.get(commandName);

    // অ্যাডমিন চেক
    if (command.config.role === 1 && !isAdmin) {
        return api.sendMessage("⛔ You don't have permission to use this command.", threadID);
    }

    try {
        await command.onStart({ api, event, args, isAdmin });
    } catch (error) {
        console.error(`❌ Error in command ${commandName}:`, error);
        api.sendMessage("❌ An error occurred while executing the command.", threadID);
    }
}

module.exports = { loadModules, handleMessage };
