const { IgApiClient } = require('instagram-private-api');

async function loginInstagram(username, sessionId) {
    const ig = new IgApiClient();
    ig.state.generateDevice(username);

    // sessionid কুকি সেট করা
    const cookieJar = {
        version: "tough-cookie@4.1.3",
        storeType: "MemoryCookieStore",
        rejectPublicSuffixes: false,
        enableLooseMode: false,
        allowSpecialUseDomain: false,
        prefixSecurity: "silent",
        cookies: [
            {
                key: "sessionid",
                value: sessionId,
                domain: "i.instagram.com",
                path: "/",
                hostOnly: true,
                creation: new Date().toISOString(),
                lastAccessed: new Date().toISOString()
            }
        ]
    };

    await ig.state.deserializeCookieJar(JSON.stringify(cookieJar));
    await ig.account.currentUser(); // লগইন চেক করা
    
    return ig;
}

module.exports = { loginInstagram };
