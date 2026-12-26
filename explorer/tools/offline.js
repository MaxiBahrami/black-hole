// Writes sw.js, the part that lets the page open without internet. Run it before every publish:  node tools/offline.js
const fs = require("fs"), path = require("path"), crypto = require("crypto"), root = path.join(__dirname, "..");
const files = []; (function walk(d) { for (const f of fs.readdirSync(path.join(root, d)).sort()) { const p = path.posix.join(d, f); if (/^(\.|_)/.test(f) || ["tests", "tools", "sw.js", "README.md", "HIGHER-TONES-RULES.md", "HIGHER-TONES-CHOICES.md", "HIGHER-TONES-RESULT.md"].includes(p) || /^data\/gw(?!150914)/.test(p)) continue;   // the other recordings are big: only when somebody asks for them
    if (fs.statSync(path.join(root, p)).isDirectory()) walk(p); else files.push(p); } })("");
const hash = b => crypto.createHash("sha256").update(b).digest("hex").slice(0, 12), list = Object.fromEntries(files.map(f => [f, hash(fs.readFileSync(path.join(root, f)))])), version = hash(JSON.stringify(list));
const code = `/* Keeps a copy of all pages, so they open without internet. Written by tools/offline.js, don't change it by hand. */
"use strict";
const VERSION = "black-hole-${version}", FILES = ${JSON.stringify(list, null, 1)};
const short = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(v => v.toString(16).padStart(2, "0")).join("").slice(0, 12);
// Take every file fresh and check it, so that old and new files never get mixed
self.addEventListener("install", e => e.waitUntil((async () => { const box = await caches.open(VERSION);
  await Promise.all(Object.entries(FILES).map(async ([f, h]) => { const r = await fetch(f + "?h=" + h, { cache: "no-store" }); if (!r.ok || await short(await r.clone().arrayBuffer()) !== h) throw new Error("not ready yet: " + f); await box.put(f, r); }));
  await self.skipWaiting(); })().catch(async err => { await caches.delete(VERSION); throw err; })));
self.addEventListener("activate", e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("black-hole-") && k !== VERSION) await caches.delete(k); await self.clients.claim(); })()));
// Which page asks? One that is newer than this copy gets all its files from the internet, not our old ones
const asking = (r, base) => { try { const p = new URL(r.referrer).pathname; return p.startsWith(base.pathname) ? p.slice(base.pathname.length) || "index.html" : ""; } catch { return ""; } };
self.addEventListener("fetch", e => { const u = new URL(e.request.url), base = new URL("./", self.location); if (e.request.method !== "GET" || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const f = u.pathname.slice(base.pathname.length) || "index.html"; const page = e.request.mode === "navigate" ? "" : asking(e.request, base); if (page.endsWith(".html") && !(page in FILES)) return e.respondWith(fetch(e.request, { cache: "no-cache" }).catch(async () => await (await caches.open(VERSION)).match(f) || Response.error())); if (!(f in FILES)) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(f)).then(r => r || fetch(e.request))); });
`;
if (require.main === module) { fs.writeFileSync(path.join(root, "sw.js"), code); console.log(files.length + " files, " + Math.round(files.reduce((s, f) => s + fs.statSync(path.join(root, f)).size, 0) / 1024) + " kB, version " + version); }
module.exports = { code, files };
