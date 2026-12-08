const { loginInstagram } = require('./bot/login');
const { loadCommands, handleMessage } = require('./bot/handlerEvents');
const config = require('./config.json');

// আপনার ইনস্টাগ্রামের ডেটা এখানে দিন
const IG_USERNAME = "your_username_here";
const IG_SESSION_ID = "your_sessionid_here";

async function startBot() {
    console.log(`🚀 Starting ${config.botName}...`);

    // ১. কমান্ড লোড করা
    loadCommands();

    // ২. লগইন করা
    const ig = await loginInstagram(IG_USERNAME, IG_SESSION_ID);
    console.log("✅ Logged in to Instagram successfully!");

    const processedMessages = new Set();

    // ৩. ইনবক্স চেক করার লুপ (প্রতি ১০ সেকেন্ড পর পর)
    setInterval(async () => {
        try {
            const inbox = ig.feed.directInbox();
            const threads = await inbox.items();

            for (const thread of threads) {
                // থ্রেডের মেসেজগুলো নেওয়া
                const threadFeed = ig.feed.directThread(thread.thread_id);
                const messages = await threadFeed.items();

                for (const msg of messages.reverse()) {
                    // যদি মেসেজটি নতুন হয় এবং নিজের পাঠানো না হয়
                    if (msg.item_id && !processedMessages.has(msg.item_id) && msg.user_id !== ig.state.cookieUserId) {
                        processedMessages.add(msg.item_id);
                        
                        if (msg.text) {
                            console.log(`📩 [${thread.thread_id}] ${msg.user_id}: ${msg.text}`);
                            await handleMessage(ig, msg, thread.thread_id, msg.user_id);
                        }
                    }
                }
            }
        } catch (err) {
            // কিছু এরর ইনস্টাগ্রাম থেকে আসা স্বাভাবিক, তাই সাইলেন্ট রাখা ভালো
        }
    }, 10000); // ১০ সেকেন্ড পর পর চেক করবে
}

startBot();
