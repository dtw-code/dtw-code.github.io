// Rebuilds llms.txt from js/data.js (same text as the Agent view).
// Run from the project folder:  node scripts/build-llms.js
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
eval(fs.readFileSync(path.join(root, "js/data.js"), "utf8"));
const profileText = require(path.join(root, "js/profile-text.js"));
fs.writeFileSync(path.join(root, "llms.txt"), profileText(window.CONFIG));
console.log("llms.txt updated");
