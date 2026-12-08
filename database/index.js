// database/index.js
const config = require('../config.json');

// 🚀 MADE BY ZYNX - DATABASE CONTROLLER 🚀
let dbEngine;

if (config.database.type === 'mongodb') {
    dbEngine = require('./mongodb');
    console.log("⚙️ [Database] Selected Engine: MongoDB");
} else {
    dbEngine = require('./sqlite');
    console.log("⚙️ [Database] Selected Engine: SQLite");
}

module.exports = {
    connectDatabase: dbEngine.connectDatabase,
    getOrCreateUser: dbEngine.getOrCreateUser,
    getOrCreateThread: dbEngine.getOrCreateThread
};
