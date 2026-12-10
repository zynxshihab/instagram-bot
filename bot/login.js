// bot/login.js
const { IgApiClient } = require('zynx-ica'); // ✅ instagram-private-api থেকে পরিবর্তন করা হলো

// ==========================================
// 🚀 MADE BY ZYNX - INSTAGRAM LOGIN MODULE 🚀
// ==========================================
const zynxBanner = `
███████╗██╗   ██╗███╗   ██╗██╗  ██╗
╚══███╔╝╚██╗ ██╔╝████╗  ██║╚██╗██╔╝
  ███╔╝  ╚████╔╝ ██╔██╗ ██║ ╚███╔╝ 
 ███╔╝    ╚██╔╝  ██║╚██╗██║ ██╔██╗ 
███████╗   ██║   ██║ ╚████║██╔╝ ██╗
╚══════╝   ╚═╝   ╚═╝  ╚═══╝╚═╝  ╚═╝
     🔥 INSTAGRAM LOGIN SYSTEM 🔥
`;

/**
 * ইনস্টাগ্রামে লগইন করার ফাংশন
 * 
 * @param {string} username - ইনস্টাগ্রামের ইউজারনেম
 * @param {string} credential - পাসওয়ার্ড, Session ID অথবা Cookie JSON
 * @param {string} type - 'session' | 'password' | 'cookies'
 * @returns {Promise<IgApiClient>} - লগইন করা ক্লায়েন্ট রিটার্ন করবে
 */
async function loginInstagram(username, credential, type = 'session') {
    // বড় করে ZYNX লেখাটি কনসোলে দেখাবে
    console.log(zynxBanner);

    // চেক করা হচ্ছে ইউজারনেম এবং ক্রেডেনশিয়াল দেওয়া হয়েছে কি না
    if (!username || !credential) {
        throw new Error("❌ Username and credential are required to login!");
    }

    const ig = new IgApiClient();
    ig.state.generateDevice(username);

    try {
        if (type === 'session') {
            console.log("🔄 Attempting login via Session ID...");
            
            const cookieJar = {
                version: "tough-cookie@4.1.3", storeType: "MemoryCookieStore",
                rejectPublicSuffixes: false, enableLooseMode: false,
                allowSpecialUseDomain: false, prefixSecurity: "silent",
                cookies: [{ 
                    key: "sessionid", 
                    value: credential, 
                    domain: "i.instagram.com", 
                    path: "/", 
                    hostOnly: true, 
                    creation: new Date().toISOString(), 
                    lastAccessed: new Date().toISOString() 
                }]
            };

            await ig.state.deserializeCookieJar(JSON.stringify(cookieJar));
            const user = await ig.account.currentUser();
            console.log(`✅ Logged in successfully as: @${user.username}`);
            
        } else if (type === 'password') {
            console.log("🔄 Attempting login via Username & Password...");
            
            // পাসওয়ার্ড লগইনে ইনস্টাগ্রাম অনেক সময় চ্যালেঞ্জ দেয়, তবে বেসিক লজিক
            await ig.simulate.preLoginFlow();
            const user = await ig.account.login(username, credential);
            
            // লগইন ফ্লো শেষ করা
            process.nextTick(async () => await ig.simulate.postLoginFlow());
            console.log(`✅ Logged in successfully as: @${user.username}`);
            
        } else if (type === 'cookies') {
            console.log("🔄 Attempting login via Full Cookie JSON...");
            
            // credential এখানে একটি JSON স্ট্রিং বা অবজেক্ট হবে
            const cookieJarData = typeof credential === 'string' ? credential : JSON.stringify(credential);
            await ig.state.deserializeCookieJar(cookieJarData);
            
            const user = await ig.account.currentUser();
            console.log(`✅ Logged in successfully as: @${user.username}`);
            
        } else {
            throw new Error("Invalid login type. Use 'session', 'password', or 'cookies'.");
        }

        return ig; // লগইন সফল হলে ক্লায়েন্ট রিটার্ন করবে

    } catch (error) {
        console.error(`❌ Login Failed for @${username}:`, error.message);
        throw error; // এররটি উপরে পাঠিয়ে দেবে যাতে index.js তা ধরে ফেলতে পারে
    }
}

module.exports = { loginInstagram };