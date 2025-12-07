const fs = require('fs');
const path = require('path');

console.log("=== DEBUG: STARTING FILE LISTING ===");
console.log("Current Directory:", __dirname);
try {
    const files = fs.readdirSync(__dirname);
    console.log("Files in root:", files);
    if (files.includes('backend')) {
        const backendFiles = fs.readdirSync(path.join(__dirname, 'backend'));
        console.log("Files in backend:", backendFiles);
    } else {
        console.log("!!! 'backend' folder NOT found in root !!!");
    }
} catch (e) {
    console.error("Error listing files:", e);
}
console.log("=== DEBUG: END FILE LISTING ===");

require('./backend/server.js');
