// bot/listen.js

const { handleMessage } = require('./handlerEvents');

async function listenMessages(ig, api) {
    // ডুপ্লিকেট মেসেজ প্রসেস করা থেকে বিরত থাকার জন্য
    const processedMessages = new Set();

    console.log("👀 Listening for new messages...");

    setInterval(async () => {
        try {
            // ইনবক্সের লেটেস্ট থ্রেডগুলো নেওয়া
            const inbox = ig.feed.directInbox();
            const threads = await inbox.items();

            for (const thread of threads) {
                // প্রতিটি থ্রেডের মেসেজগুলো নেওয়া
                const threadFeed = ig.feed.directThread(thread.thread_id);
                const messages = await threadFeed.items();

                // মেসেজগুলো উল্টো করে চেক করা (পুরনো থেকে নতুন)
                for (const msg of messages.reverse()) {
                    // যদি মেসেজটি নতুন হয় এবং বট নিজে না পাঠিয়ে থাকে
                    if (msg.item_id && !processedMessages.has(msg.item_id) && msg.user_id !== api.getCurrentUserID()) {
                        processedMessages.add(msg.item_id);
                        
                        // মেমোরি ক্লিনআপ (খুব বেশি মেসেজ জমলে Clear করা)
                        if (processedMessages.size > 500) {
                            const firstItem = processedMessages.values().next().value;
                            processedMessages.delete(firstItem);
                        }

                        if (msg.text) {
                            console.log(`📩 [${thread.thread_id}] ${msg.user_id}: ${msg.text}`);
                            
                            // Goat Bot-এর মতো ইভেন্ট অবজেক্ট তৈরি
                            const event = {
                                type: "message",
                                threadID: thread.thread_id,
                                senderID: msg.user_id,
                                body: msg.text,
                                messageID: msg.item_id
                            };

                            // হ্যান্ডলারে পাঠানো
                            await handleMessage(api, event);
                        }
                    }
                }
            }
        } catch (err) {
            // ইনস্টাগ্রামের সাধারণ এরর (যেমন: চ্যাট ডিলিট হলে) ইগনোর করা
            if (err.message && !err.message.includes("direct thread")) {
                console.error("⚠️ Listen Error:", err.message);
            }
        }
    }, 8000); // ৮ সেকেন্ড পর পর চেক করবে (ব্যান এড়াতে কমাবেন না)
}

module.exports = { listenMessages };
