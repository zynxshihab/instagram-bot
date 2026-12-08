const { createCanvas, loadImage } = require('canvas');
const fs = require('fs');
const path = require('path');

module.exports = {
    config: { name: "welcome", role: 0, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        const name = args.join(" ") || "New Member";
        
        const canvas = createCanvas(700, 350);
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = '#1abc9c';
        ctx.fillRect(0, 0, 700, 350);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 40px Arial';
        ctx.fillText(`Welcome ${name}!`, 100, 180);

        const outputPath = path.join(__dirname, `../../temp_welcome_${event.senderID}.png`);
        fs.writeFileSync(outputPath, canvas.toBuffer());

        await api.sendMessage({
            body: `👋 Welcome to the group, ${name}!`,
            attachment: outputPath
        }, event.threadID);

        fs.unlinkSync(outputPath);
    }
};
