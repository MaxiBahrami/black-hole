/* The home page must always ask for the newest style and programs (see tools/home-page/stamp.js) */
"use strict";
const { execFileSync } = require("child_process"), path = require("path"), fs = require("fs"), assert = require("assert"), root = path.join(__dirname, "../..");
execFileSync(process.execPath, [path.join(root, "tools/home-page/stamp.js"), "--check"], { stdio: "inherit" });
const page = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const [, f] of page.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"]+)"/g)) assert(/\?v=\w{8}$/.test(f), f + " has no fingerprint");
console.log("home page: every style and program has the right fingerprint");
