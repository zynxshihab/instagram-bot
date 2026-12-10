const { createCanvas, loadImage } = require('canvas');
const fs = require('fs');
const path = require('path');
module.exports = {
    config: { name: "rip", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const canvas = createCanvas(400, 400);
        const ctx = canvas.getContext('2d');
        const bg = await loadImage(path.join(__dirname, '../../assets/rip.png'));
        ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`RIP`, 200, 200);
        const out = path.join(__dirname, `../../temp_rip_${Date.now()}.png`);
        fs.writeFileSync(out, canvas.toBuffer());
        await api.sendMessage({ body: `⚰️ Rest In Peace.`, attachment: out }, event.threadID);
        fs.unlinkSync(out);
    }
};