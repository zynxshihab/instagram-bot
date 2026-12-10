const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');
module.exports = {
    config: { name: "captcha", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const canvas = createCanvas(300, 100);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#e0e0e0';
        ctx.fillRect(0, 0, 300, 100);
        const text = Math.random().toString(36).substring(2, 8).toUpperCase();
        
        ctx.font = 'bold 40px Arial';
        ctx.fillStyle = '#333';
        for(let i=0; i<text.length; i++) {
            ctx.save();
            ctx.translate(40 + i * 40, 60);
            ctx.rotate((Math.random() - 0.5) * 0.5);
            ctx.fillText(text[i], 0, 0);
            ctx.restore();
        }

        const out = path.join(__dirname, `../../temp_cap_${Date.now()}.png`);
        fs.writeFileSync(out, canvas.toBuffer());
        await api.sendMessage({ body: `🔐 Solve this CAPTCHA:`, attachment: out }, event.threadID);
        fs.unlinkSync(out);
    }
};