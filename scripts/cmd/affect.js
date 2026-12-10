const { createCanvas, loadImage } = require('canvas');
const fs = require('fs');
const path = require('path');
module.exports = {
    config: { name: "affect", role: 0, author: "ZYNX" },
    onStart: async function({ api, event }) {
        const canvas = createCanvas(500, 500);
        const ctx = canvas.getContext('2d');
        const bg = await loadImage(path.join(__dirname, '../../assets/affect.png'));
        ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
        const out = path.join(__dirname, `../../temp_affect_${Date.now()}.png`);
        fs.writeFileSync(out, canvas.toBuffer());
        await api.sendMessage({ body: `😢 No one cares...`, attachment: out }, event.threadID);
        fs.unlinkSync(out);
    }
};