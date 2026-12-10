// bot/api.js
const fs = require('fs');
const path = require('path');

module.exports = (ig) => {
    return {
        /**
         * মেসেজ পাঠানোর মূল ফাংশন
         * @param {string|object} message - টেক্সট (string) অথবা { body, attachment } (object)
         * @param {string} threadID - চ্যাট বা থ্রেডের আইডি
         */
        sendMessage: async function(message, threadID) {
            try {
                const thread = ig.entity.directThread(threadID);
                
                // ১. যদি শুধু টেক্সট মেসেজ হয়
                if (typeof message === 'string') {
                    await thread.broadcastText(message);
                    return { messageID: Date.now().toString(), threadID: threadID };
                } 
                
                // ২. যদি অবজেক্ট হয় (মিডিয়া সহ)
                if (typeof message === 'object') {
                    let filePath = null;
                    let caption = message.body || "";

                    // অ্যাটাচমেন্টের পাথ বের করা (স্ট্রিং বা অবজেক্ট যাই হোক)
                    if (message.attachment) {
                        filePath = typeof message.attachment === 'string' ? message.attachment : (message.attachment.path || message.attachment);
                    }

                    // যদি ফাইলটি সিস্টেমে সত্যিই থাকে
                    if (filePath && fs.existsSync(filePath)) {
                        const ext = path.extname(filePath).toLowerCase();
                        const stream = fs.createReadStream(filePath); // স্ট্রিম তৈরি
                        
                        try {
                            // 🌟 ভিডিও ফাইল (ইনস্টাগ্রামে H.264 + AAC ফরম্যাট সাপোর্ট করে)
                            if (['.mp4', '.mov', '.mkv', '.avi'].includes(ext)) {
                                await thread.broadcastVideo({ 
                                    video: stream 
                                });
                            } 
                            // 🌟 অডিও ফাইল (ভয়েস মেসেজ হিসেবে যাবে)
                            else if (['.mp3', '.m4a', '.wav', '.ogg', '.aac'].includes(ext)) {
                                await thread.broadcastVoice({ 
                                    file: stream 
                                });
                            } 
                            // 🌟 ইমেজ ফাইল
                            else if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
                                await thread.broadcastPhoto({ 
                                    file: stream 
                                });
                            } 
                            // অন্য কোনো ফরম্যাট হলে টেক্সট হিসেবে পাঠাবে
                            else {
                                if (caption) await thread.broadcastText(caption);
                                else await thread.broadcastText("⚠️ Unsupported file format.");
                                return { messageID: Date.now().toString(), threadID: threadID };
                            }
                        } finally {
                            // কাজ শেষে স্ট্রিম ক্লোজ করা (মেমোরি লিক এড়াতে)
                            stream.destroy(); 
                        }

                        // মিডিয়া পাঠানোর পর যদি ক্যাপশন/টেক্সট থাকে
                        if (caption) {
                            await thread.broadcastText(caption);
                        }
                        
                    } 
                    // যদি ফাইল না থাকে কিন্তু টেক্সট থাকে
                    else if (caption) {
                        await thread.broadcastText(caption);
                    }
                }
                
                return { messageID: Date.now().toString(), threadID: threadID };

            } catch (error) {
                console.error("❌ Error in api.sendMessage:", error.message);
                
                // মিডিয়া পাঠাতে ব্যর্থ হলে ইউজারকে এরর মেসেজ দিয়ে জানানো
                try {
                    const thread = ig.entity.directThread(threadID);
                    await thread.broadcastText(`⚠️ Failed to send media. Reason: ${error.message}`);
                } catch (fallbackError) {
                    console.error("❌ Fallback text also failed:", fallbackError.message);
                }
                return null;
            }
        },
        
        // বটের নিজের ইউজার আইডি পাওয়া
        getCurrentUserID: function() {
            // কখনো কখনো আইডি স্ট্রিং আকারে না এসে অবজেক্ট আকারে আসে, তাই স্ট্রিং-এ কনভার্ট করা হলো
            return ig.state.cookieUserId ? ig.state.cookieUserId.toString() : null;
        }
    };
};