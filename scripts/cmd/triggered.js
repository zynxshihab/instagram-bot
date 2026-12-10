const { createCanvas, loadImage } = require('canvas');
const fs = require('fs');
const path = require('path');
module.exports = {
    config: { name: "triggered", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const canvas = createCanvas(500, 500);
        const ctx = canvas.getContext('2d');
        const bg = await loadImage(path.join(__dirname, '../../assets/triggered.png'));
        ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
        const out = path.join(__dirname, `../../temp_trig_${Date.now()}.png`);
        fs.writeFileSync(out, canvas.toBuffer());
        await api.sendMessage({ body: `😡 TRIGGERED!`, attachment: out }, event.threadID);
        fs.unlinkSync(out);
    }
};