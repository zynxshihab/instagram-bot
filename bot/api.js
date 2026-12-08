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

                    // অ্যাটাচমেন্টের পাথ বের করা
                    if (message.attachment) {
                        filePath = typeof message.attachment === 'string' ? message.attachment : message.attachment.path;
                    }

                    // যদি ফাইলটি সিস্টেমে থাকে
                    if (filePath && fs.existsSync(filePath)) {
                        const ext = path.extname(filePath).toLowerCase();
                        
                        // 🌟 ভিডিও ফাইল
                        if (['.mp4', '.mov', '.mkv', '.avi'].includes(ext)) {
                            await thread.broadcastVideo({ 
                                video: fs.createReadStream(filePath) 
                            });
                        } 
                        // 🌟 অডিও ফাইল (ইনস্টাগ্রামে এটি ভয়েস মেসেজ হিসেবে যাবে)
                        else if (['.mp3', '.m4a', '.wav', '.ogg', '.aac'].includes(ext)) {
                            await thread.broadcastVoice({ 
                                file: fs.createReadStream(filePath) 
                            });
                        } 
                        // 🌟 ইমেজ ফাইল
                        else if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
                            await thread.broadcastPhoto({ 
                                file: fs.createReadStream(filePath) 
                            });
                        } 
                        // যদি অন্য কোনো ফরম্যাট হয়
                        else {
                            await thread.broadcastText(caption || "⚠️ Unsupported file format.");
                            return { messageID: Date.now().toString(), threadID: threadID };
                        }

                        // মিডিয়া পাঠানোর পর যদি ক্যাপশন/টেক্সট থাকে, তবে সেটি পাঠাবে
                        if (caption) {
                            await thread.broadcastText(caption);
                        }
                        
                    } 
                    // যদি শুধু টেক্সট অবজেক্ট হয় (মিডিয়া ছাড়া)
                    else if (caption) {
                        await thread.broadcastText(caption);
                    }
                }
                
                return { messageID: Date.now().toString(), threadID: threadID };

            } catch (error) {
                console.error("❌ Error in api.sendMessage:", error.message);
                
                // মিডিয়া পাঠাতে ব্যর্থ হলে ইউজারকে টেক্সট দিয়ে জানানো
                try {
                    const thread = ig.entity.directThread(threadID);
                    await thread.broadcastText(`⚠️ Failed to send media. Error: ${error.message}`);
                } catch (fallbackError) {
                    console.error("❌ Fallback failed:", fallbackError.message);
                }
                return null;
            }
        },
        
        // বটের নিজের ইউজার আইডি পাওয়া
        getCurrentUserID: function() {
            return ig.state.cookieUserId;
        }
    };
};
