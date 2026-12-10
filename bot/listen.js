// bot/listen.js

const { handleMessage } = require('./handlerEvents');

async function listenMessages(ig, api) {
    // ডুপ্লিকেট মেসেজ প্রসেস করা থেকে বিরত থাকার জন্য
    const processedMessages = new Set();

    console.log("👀 Listening for new messages via MQTT (Real-time)...");

    try {
        // zynx-ica এর MQTT লিসেনার চালু করা
        ig.listenMqtt(async (err, event) => {
            if (err) {
                console.error("⚠️ MQTT Listen Error:", err.message || err);
                return;
            }

            // শুধু মেসেজ টাইপ ইভেন্ট প্রসেস করবে
            if (event.type !== "message") return;

            // বট নিজে যে মেসেজ পাঠিয়েছে, সেটি ইগনোর করবে
            if (event.senderID === api.getCurrentUserID()) return;

            const msgID = event.messageID;

            // যদি মেসেজটি আগে প্রসেস করা না হয়ে থাকে
            if (msgID && !processedMessages.has(msgID)) {
                processedMessages.add(msgID);

                // মেমোরি ক্লিনআপ (খুব বেশি মেসেজ জমলে পুরনো ডেটা Clear করা)
                if (processedMessages.size > 1000) {
                    const firstItem = processedMessages.values().next().value;
                    processedMessages.delete(firstItem);
                }

                if (event.body) {
                    console.log(`📩 [${event.threadID}] ${event.senderID}: ${event.body}`);
                    
                    // Goat Bot-এর মতো ইভেন্ট অবজেক্ট তৈরি
                    const botEvent = {
                        type: "message",
                        threadID: event.threadID,
                        senderID: event.senderID,
                        body: event.body,
                        messageID: event.messageID
                    };

                    // হ্যান্ডলারে পাঠানো
                    await handleMessage(api, botEvent);
                }
            }
        });
        
    } catch (error) {
        console.error("❌ Failed to start MQTT Listener:", error.message);
    }
}

module.exports = { listenMessages };