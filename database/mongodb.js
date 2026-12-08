// database/mongodb.js
const mongoose = require('mongoose');
const config = require('../config.json');

let UserModel, ThreadModel;

async function connectDatabase() {
    try {
        await mongoose.connect(config.database.mongoURI);

        const userSchema = new mongoose.Schema({
            userID: { type: String, required: true, unique: true },
            name: { type: String, default: "Unknown" },
            money: { type: Number, default: 0 },
            exp: { type: Number, default: 0 },
            banned: { type: Boolean, default: false }
        });
        const threadSchema = new mongoose.Schema({
            threadID: { type: String, required: true, unique: true },
            prefix: { type: String, default: config.prefix },
            banned: { type: Boolean, default: false }
        });

        UserModel = mongoose.model('Users', userSchema);
        ThreadModel = mongoose.model('Threads', threadSchema);
        
        console.log("✅ [MongoDB] Connected successfully!");
    } catch (e) {
        console.error("❌ [MongoDB] Connection Failed:", e.message);
    }
}

async function getOrCreateUser(userID, name) {
    let user = await UserModel.findOne({ userID });
    if (!user) user = await UserModel.create({ userID, name });
    return user;
}

async function getOrCreateThread(threadID) {
    let thread = await ThreadModel.findOne({ threadID });
    if (!thread) thread = await ThreadModel.create({ threadID });
    return thread;
}

module.exports = { connectDatabase, getOrCreateUser, getOrCreateThread };
