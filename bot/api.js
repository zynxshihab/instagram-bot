// bot/api.js

module.exports = (ig) => {
    return {
        // মেসেজ পাঠানোর ফাংশন
        sendMessage: async function(message, threadID) {
            try {
                const thread = ig.entity.directThread(threadID);
                await thread.broadcastText(message);
                return { messageID: Date.now().toString(), threadID: threadID };
            } catch (error) {
                console.error("❌ Error sending message:", error);
                return null;
            }
        },
        
        // বটের নিজের আইডি পাওয়ার ফাংশন
        getCurrentUserID: function() {
            return ig.state.cookieUserId;
        }
    };
};
