// bot/ica-adapter.js
// Unified adapter for multiple Instagram Chat API libraries.

const fs = require("fs");
const path = require("path");

// ---------- Load the chosen ICA library ----------
let ICA_LIB = "insta-chat-api"; // change to "zynx-ica" or "tanvir143" if needed

function loadLibrary() {
  try {
    if (ICA_LIB === "insta-chat-api") {
      return require("insta-chat-api");
    }
    if (ICA_LIB === "zynx-ica") {
      return require("zynx-ica");
    }
    if (ICA_LIB === "tanvir143") {
      return require("tanvir143");
    }
    throw new Error(`Unsupported ICA library: ${ICA_LIB}`);
  } catch (err) {
    console.error(`[ica-adapter] Failed to load ${ICA_LIB}:`, err.message);
    throw err;
  }
}

// ---------- Login ----------
async function login(username, credential, type = "session") {
  const lib = loadLibrary();

  // insta-chat-api: uses IgApiClient + CookieLoader / account.login
  if (ICA_LIB === "insta-chat-api") {
    const { IgApiClient, CookieLoader } = lib;
    const ig = new IgApiClient();
    ig.state.generateDevice(username);

    if (type === "session") {
      // credential is a sessionid string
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
            value: credential,
            domain: "i.instagram.com",
            path: "/",
            hostOnly: true,
            creation: new Date().toISOString(),
            lastAccessed: new Date().toISOString(),
          },
        ],
      };
      await ig.state.deserializeCookieJar(JSON.stringify(cookieJar));
    } else if (type === "cookies") {
      const cookieJarData =
        typeof credential === "string" ? credential : JSON.stringify(credential);
      await ig.state.deserializeCookieJar(cookieJarData);
    } else if (type === "password") {
      await ig.simulate.preLoginFlow();
      await ig.account.login(username, credential);
      process.nextTick(async () => await ig.simulate.postLoginFlow());
    } else {
      throw new Error("Invalid login type for insta-chat-api");
    }

    const user = await ig.account.currentUser();
    console.log(`✅ Logged in as @${user.username} (insta-chat-api)`);
    return buildAdapter(ig, "insta-chat-api");
  }

  // zynx-ica: similar to instagram-private-api
  if (ICA_LIB === "zynx-ica") {
    const { IgApiClient } = lib;
    const ig = new IgApiClient();
    ig.state.generateDevice(username);

    if (type === "session") {
      // Reuse the manual cookie-jar logic from your original login.js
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
            value: credential,
            domain: "i.instagram.com",
            path: "/",
            hostOnly: true,
            creation: new Date().toISOString(),
            lastAccessed: new Date().toISOString(),
          },
        ],
      };
      await ig.state.deserializeCookieJar(JSON.stringify(cookieJar));
    } else if (type === "cookies") {
      const cookieJarData =
        typeof credential === "string" ? credential : JSON.stringify(credential);
      await ig.state.deserializeCookieJar(cookieJarData);
    } else if (type === "password") {
      await ig.simulate.preLoginFlow();
      await ig.account.login(username, credential);
      process.nextTick(async () => await ig.simulate.postLoginFlow());
    } else {
      throw new Error("Invalid login type for zynx-ica");
    }

    const user = await ig.account.currentUser();
    console.log(`✅ Logged in as @${user.username} (zynx-ica)`);
    return buildAdapter(ig, "zynx-ica");
  }

  // tanvir143: FCA-compatible, uses login() helper
  if (ICA_LIB === "tanvir143") {
    const { login: tanvirLogin } = lib;
    const api = await tanvirLogin({
      username,
      password: credential,
      // tanvir143 also accepts cookies string; adjust if you use session
    });
    console.log(`✅ Logged in with tanvir143`);
    return api; // tanvir143 already returns a bot-style API
  }

  throw new Error(`Login not implemented for ${ICA_LIB}`);
}

// ---------- Adapter wrapper ----------
function buildAdapter(ig, libName) {
  const adapter = {
    raw: ig,
    libName,

    // ----- SEND TEXT -----
    async sendMessage(threadID, text) {
      if (libName === "insta-chat-api" || libName === "zynx-ica") {
        const thread = ig.entity.directThread(threadID);
        return thread.broadcastText(text);
      }
      // tanvir143
      return ig.sendMessage(text, threadID);
    },

    // ----- SEND VOICE / AUDIO -----
    async sendVoice(threadID, filePath) {
      if (libName === "insta-chat-api") {
        // insta-chat-api uses thread.broadcastVoice with a Buffer
        const audioBuffer = fs.readFileSync(filePath);
        const thread = ig.entity.directThread(threadID);
        return thread.broadcastVoice({ file: audioBuffer });
      }

      if (libName === "zynx-ica") {
        // zynx-ica likely has sendVoice or sendAudio
        if (typeof ig.sendVoice === "function") {
          return ig.sendVoice(threadID, filePath);
        }
        if (typeof ig.sendAudio === "function") {
          return ig.sendAudio(threadID, filePath);
        }
        // Fallback: send as attachment via broadcast
        const thread = ig.entity.directThread(threadID);
        const audioBuffer = fs.readFileSync(filePath);
        return thread.broadcastVoice({ file: audioBuffer });
      }

      // tanvir143
      if (typeof ig.sendAudio === "function") {
        return ig.sendAudio(filePath, threadID);
      }
      if (typeof ig.sendVoice === "function") {
        return ig.sendVoice(threadID, filePath);
      }
      throw new Error(`No voice-send method available for ${libName}`);
    },

    // ----- LISTEN (MQTT) -----
    listen(callback) {
      if (libName === "insta-chat-api") {
        // insta-chat-api uses ig.mqtt.on('/ig_message_sync', ...)
        ig.mqtt.connect();
        ig.mqtt.on("/ig_message_sync", (data) => {
          const message = data.message || data;
          callback(null, {
            type: "message",
            threadID: message.thread_id,
            senderID: message.user_id,
            body: message.text || message.item?.text || "",
            messageID: message.item_id,
            raw: message,
          });
        });
        return;
      }

      if (libName === "zynx-ica") {
        // zynx-ica uses listenMqtt
        if (typeof ig.listenMqtt === "function") {
          return ig.listenMqtt(callback);
        }
        // fallback to mqtt.on
        ig.mqtt.connect();
        ig.mqtt.on("/ig_message_sync", (data) => {
          const message = data.message || data;
          callback(null, {
            type: "message",
            threadID: message.thread_id,
            senderID: message.user_id,
            body: message.text || "",
            messageID: message.item_id,
            raw: message,
          });
        });
        return;
      }

      // tanvir143
      if (typeof ig.listenMqtt === "function") {
        return ig.listenMqtt(callback);
      }
      throw new Error(`No listen method available for ${libName}`);
    },
  };

  return adapter;
}

module.exports = { login, ICA_LIB };
