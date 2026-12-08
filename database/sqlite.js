// database/sqlite.js
const { Sequelize, DataTypes } = require('sequelize');
const fs = require('fs');
const path = require('path');
const config = require('../config.json');

let sequelize, UserModel, ThreadModel;

async function connectDatabase() {
    try {
        const dbPath = config.database.sqlitePath || './database/db.sqlite';
        const dbDir = path.dirname(dbPath);
        
        // ফোল্ডার না থাকলে তৈরি করবে
        if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

        sequelize = new Sequelize({
            dialect: 'sqlite',
            storage: dbPath,
            logging: false 
        });

        UserModel = sequelize.define('User', {
            userID: { type: DataTypes.STRING, primaryKey: true },
            name: { type: DataTypes.STRING, defaultValue: "Unknown" },
            money: { type: DataTypes.INTEGER, defaultValue: 0 },
            exp: { type: DataTypes.INTEGER, defaultValue: 0 },
            banned: { type: DataTypes.BOOLEAN, defaultValue: false }
        });

        ThreadModel = sequelize.define('Thread', {
            threadID: { type: DataTypes.STRING, primaryKey: true },
            prefix: { type: DataTypes.STRING, defaultValue: config.prefix },
            banned: { type: DataTypes.BOOLEAN, defaultValue: false }
        });

        await sequelize.authenticate();
        await sequelize.sync();
        console.log("✅ [SQLite] Connected successfully!");
    } catch (e) {
        console.error("❌ [SQLite] Connection Failed:", e.message);
    }
}

async function getOrCreateUser(userID, name) {
    let [user] = await UserModel.findOrCreate({
        where: { userID },
        defaults: { name }
    });
    return user;
}

async function getOrCreateThread(threadID) {
    let [thread] = await ThreadModel.findOrCreate({
        where: { threadID }
    });
    return thread;
}

module.exports = { connectDatabase, getOrCreateUser, getOrCreateThread };
