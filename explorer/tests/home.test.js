/* The home page must always ask for the newest style and programs (see tools/home-page/stamp.js) */
"use strict";
const { execFileSync } = require("child_process"), path = require("path"), fs = require("fs"), assert = require("assert"), root = path.join(__dirname, "../..");
execFileSync(process.execPath, [path.join(root, "tools/home-page/stamp.js"), "--check"], { stdio: "inherit" });
const page = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const [, f] of page.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"]+)"/g)) assert(/\?v=\w{8}$/.test(f), f + " has no fingerprint");
console.log("home page: every style and program has the right fingerprint");
/* the wave program needs exact.js first, on every page that uses it */
for (const f of ["assets/play.js", ...fs.readdirSync(path.join(root, "explorer")).filter(f => f.endsWith(".html")).map(f => "explorer/" + f)]) { const t = fs.readFileSync(path.join(root, f), "utf8"), a = t.indexOf("exact.js"), b = t.indexOf("phenom.js"); assert(b < 0 || a >= 0 && a < b, f + " must load exact.js before phenom.js"); }
console.log("every page loads the exact sines before the wave program");
