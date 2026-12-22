// Is the saved copy complete and up to date? The page must open in flight mode.
const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), { code, files } = require("../tools/offline.js"); let failed = 0; const ok = (name, good, more = "") => { if (!good) failed++; console.log((good ? "ok   " : "FAIL ") + name + (more ? ": " + more : "")); };
ok("sw.js is up to date (if not: node tools/offline.js)", fs.readFileSync(path.join(root, "sw.js"), "utf8") === code);
const pages = files.filter(f => f.endsWith(".html")); ok("all eight pages are saved", pages.length === 8, pages.join(", "));
const lost = []; for (const p of pages) for (const m of fs.readFileSync(path.join(root, p), "utf8").matchAll(/(?:src|href)="([^"#?:]+)[#?]?[^":]*"/g)) if (!files.includes(m[1])) lost.push(p + " → " + m[1]); ok("everything the pages need is saved", !lost.length, lost.join(", "));
const m = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8")); ok("the icons for the home screen exist", m.icons.every(i => files.includes(i.src)) && files.includes("icons/180.png"));
ok("every page has the manifest and starts the saving", pages.every(p => { const h = fs.readFileSync(path.join(root, p), "utf8"); return h.includes("manifest.webmanifest") && (h.includes("lang.js") || h.includes("sw.js")); }));
const size = files.reduce((s, f) => s + fs.statSync(path.join(root, f)).size, 0); ok("the copy is small enough for a phone", size < 5e6, (size / 1e6).toFixed(1) + " MB");
console.log(failed ? `\n${failed} failed` : "\nall offline checks passed"); process.exit(failed ? 1 : 0);
