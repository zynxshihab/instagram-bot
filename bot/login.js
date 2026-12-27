// bot/login.js
const { login } = require("./ica-adapter");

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
 * Login to Instagram using the configured ICA adapter.
 * @param {string} username
 * @param {string} credential - password, sessionid, or cookie JSON
 * @param {string} type - 'session' | 'password' | 'cookies'
 * @returns {Promise<object>} adapter API
 */
async function loginInstagram(username, credential, type = "session") {
  console.log(zynxBanner);

  if (!username || !credential) {
    throw new Error("❌ Username and credential are required to login!");
  }

  try {
    const api = await login(username, credential, type);
    console.log("✅ Login successful via ICA adapter.");
    return api;
  } catch (error) {
    console.error(`❌ Login failed for @${username}:`, error.message);
    throw error;
  }
}

module.exports = { loginInstagram };
