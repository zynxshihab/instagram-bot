const fs = require('fs');
const path = require('path');
module.exports = {
    config: { name: "maintenance", role: 1, author: "ZYNX" },
    onStart: async function({ api, event, args }) {
        const configPath = path.join(__dirname, '../../config.json');
        const config = require(configPath);
        
        if (args[0] === "on") {
            config.system.maintenanceMode = true;
            fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
            return api.sendMessage("🚧 Maintenance Mode: ON", event.threadID);
        } else if (args[0] === "off") {
            config.system.maintenanceMode = false;
            fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
            return api.sendMessage("✅ Maintenance Mode: OFF", event.threadID);
        }
        return api.sendMessage("Usage: !maintenance [on/off]", event.threadID);
    }
};
