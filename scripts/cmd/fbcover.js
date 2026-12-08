const { createCanvas, loadImage } = require('canvas');
const fs = require('fs');
const path = require('path');

module.exports = {
    config: { name: "fbcover", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        if (args.length < 2) return api.sendMessage("Usage: !fbcover [Name] [Hobby]", event.threadID);
        
        const name = args[0];
        const hobby = args.slice(1).join(" ");
        
        const canvas = createCanvas(800, 500);
        const ctx = canvas.getContext('2d');
        
        // ব্যাকগ্রাউন্ড
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(0, 0, 800, 500);
        
        // টেক্সট আঁকা
        ctx.fillStyle = '#ecf0f1';
        ctx.font = 'bold 50px Arial';
        ctx.fillText(name, 50, 200);
        
        ctx.font = '30px Arial';
        ctx.fillStyle = '#e74c3c';
        ctx.fillText(`Hobby: ${hobby}`, 50, 300);

        const outputPath = path.join(__dirname, `../../temp_cover_${event.senderID}.png`);
        fs.writeFileSync(outputPath, canvas.toBuffer());

        await api.sendMessage({
            body: "Here is your custom cover photo! 🎨",
            attachment: outputPath
        }, event.threadID);

        fs.unlinkSync(outputPath); // পাঠানোর পর ফাইল ডিলিট
    }
};
