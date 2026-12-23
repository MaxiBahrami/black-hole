/* Run this after every change to the home page:  node tools/home-page/stamp.js
   Browsers keep files for some minutes. Without this, somebody can get the new page with the old style, and the text is gone.
   So every style and program gets a fingerprint of its content in its address: a changed file has a new address.
   With --check nothing is written; it only says if the fingerprints are right. */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), root = path.join(__dirname, "../.."), check = process.argv.includes("--check");
const mark = f => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, f))).digest("hex").slice(0, 8);
let old = 0;
const stamp = file => { const p = path.join(root, file), before = fs.readFileSync(p, "utf8"), after = before.replace(/"((?:assets|explorer)\/[\w./-]+\.(?:js|css))(?:\?v=\w+)?"/g, (_, f) => `"${f}?v=${mark(f)}"`);
  if (after === before) return; old++; if (check) console.error("Old fingerprint in " + file); else { fs.writeFileSync(p, after); console.log("Updated " + file); } };
stamp("assets/play.js"); stamp("index.html");          // play.js first: its own fingerprint stands in index.html
if (check && old) { console.error("Run: node tools/home-page/stamp.js"); process.exit(1); }
if (!old) console.log("All fingerprints are right.");
