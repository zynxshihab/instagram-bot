// scripts/event/autodl.js
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { igdl, ttdl, fbdown, youtube } = require('btch-downloader');

// 🚀 MADE BY ZYNX - ALL-IN-ONE AUTO DOWNLOADER 🚀

// প্ল্যাটফর্ম ডিটেকশন এবং ডাউনলোড লিংক বের করার ফাংশন
async function getDownloadUrl(url) {
    try {
        let result;
        let platform = "Unknown";

        // ১. ইনস্টাগ্রাম লিংক চেক
        if (url.includes('instagram.com')) {
            platform = "Instagram";
            result = await igdl(url);
        }
        // ২. ফেসবুক লিংক চেক
        else if (url.includes('facebook.com') || url.includes('fb.watch')) {
            platform = "Facebook";
            result = await fbdown(url);
        }
        // ৩. টিকটক লিংক চেক
        else if (url.includes('tiktok.com')) {
            platform = "TikTok";
            result = await ttdl(url);
        }
        // ৪. ইউটিউব লিংক চেক
        else if (url.includes('youtube.com') || url.includes('youtu.be')) {
            platform = "YouTube";
            result = await youtube(url);
        } else {
            return null; // অন্য কোনো লিংক হলে কিছু করবে না
        }

        // ডাউনলোড লিংক বের করা (লাইব্রেরির রেসপন্স স্ট্রাকচার অনুযায়ী)
        let videoUrl = null;
        if (result && result.data) {
            // বেশিরভাগ ক্ষেত্রে result.data.url বা result.data.videoUrl থাকে
            videoUrl = result.data.url || result.data.videoUrl || result.data.download_url || result.data.hd;
        } else if (result && result.url) {
            videoUrl = result.url;
        } else if (result && result.video) {
            videoUrl = result.video;
        }

        // যদি সরাসরি লিংক না পাওয়া যায়, তবে অ্যারে বা অবজেক্টের ভেতরে খোঁজা
        if (!videoUrl && Array.isArray(result)) {
            videoUrl = result[0]?.url || result[0]?.videoUrl;
        }

        if (!videoUrl) {
            console.log(`⚠️ Could not find video URL for ${platform}. Response:`, result);
            return null;
        }

        return { platform, videoUrl };

    } catch (error) {
        console.error(`❌ Error downloading from ${url}:`, error.message);
        return null;
    }
}

// ভিডিও ডাউনলোড এবং পাঠানোর ফাংশন
async function downloadAndSend(api, threadID, videoUrl, platform) {
    try {
        const tempPath = path.join(__dirname, `../../temp_${Date.now()}.mp4`);
        
        // ভিডিও ডাউনলোড করা
        const response = await axios({
            method: 'GET',
            url: videoUrl,
            responseType: 'stream'
        });

        const writer = fs.createWriteStream(tempPath);
        response.data.pipe(writer);

        // ডাউনলোড শেষ হওয়া পর্যন্ত অপেক্ষা করা
        await new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });

        // ভিডিও পাঠানো (ইনস্টাগ্রামের সীমা মেনে)
        const thread = api.getCurrentUserID ? ig.entity.directThread(threadID) : null;
        // এখানে api.sendMessage ব্যবহার করছি, যা api.js-এ ডিফাইন করা আছে
        await api.sendMessage({
            body: `✅ **${platform}** Video Downloaded Successfully! 🎬`,
            attachment: tempPath
        }, threadID);

        // টেম্প ফাইল ডিলিট করা
        fs.unlinkSync(tempPath);

    } catch (error) {
        console.error(`❌ Failed to send video:`, error.message);
        api.sendMessage(`❌ Failed to download or send the video.`, threadID);
    }
}

module.exports = {
    config: {
        name: "autodl",
        version: "1.0",
        author: "ZYNX",
        role: 0,
        category: "downloader"
    },

    // ১. কমান্ড হিসেবে কাজ করবে (!autodl <url>)
    onStart: async function({ api, event, args }) {
        const url = args[0];
        if (!url) return api.sendMessage("❌ Please provide a valid link.\nUsage: !autodl [url]", event.threadID);

        await api.sendMessage("⏳ Fetching media... Please wait.", event.threadID);

        const result = await getDownloadUrl(url);
        if (!result) {
            return api.sendMessage("❌ Unsupported link or failed to fetch media.", event.threadID);
        }

        await downloadAndSend(api, event.threadID, result.videoUrl, result.platform);
    },

    // ২. অটো-ডিটেকশন (লিংক পেলেই স্বয়ংক্রিয়ভাবে ডাউনলোড করবে)
    onChat: async function({ api, event }) {
        const text = event.body;
        if (!text) return;

        // লিংক ডিটেকশন (ইনস্টাগ্রাম, ফেসবুক, টিকটক, ইউটিউব)
        const urlRegex = /(https?:\/\/(?:www\.)?(?:instagram\.com|facebook\.com|fb\.watch|tiktok\.com|youtube\.com|youtu\.be)\/[^\s]+)/g;
        const matches = text.match(urlRegex);

        if (matches && matches.length > 0) {
            const url = matches[0];
            
            // যদি কমান্ড হিসেবে ব্যবহার না করে, তবে অটো-ডাউনলোড করবে
            if (!text.startsWith('!autodl')) {
                await api.sendMessage("🔗 Link detected! Downloading automatically... ⏳", event.threadID);
                
                const result = await getDownloadUrl(url);
                if (result) {
                    await downloadAndSend(api, event.threadID, result.videoUrl, result.platform);
                } else {
                    // যদি ডাউনলোড না হয়, তবে ইউজারকে কমান্ড ব্যবহারের পরামর্শ দেবে
                    await api.sendMessage("❌ Auto-download failed. Try using `!autodl <link>` manually.", event.threadID);
                }
            }
        }
    }
};
