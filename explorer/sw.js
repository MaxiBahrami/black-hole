/* Keeps a copy of all pages, so they open without internet. Written by tools/offline.js, don't change it by hand. */
"use strict";
const VERSION = "black-hole-dc7c648db237", FILES = {
 "app.js": "fe70822d8cc9",
 "app2.js": "c6c8781e8617",
 "app3.js": "d46f302d7999",
 "app4.js": "c2a1b0e066c3",
 "app5.js": "56b8f6b9d650",
 "app6.js": "b108a9b14857",
 "app7.js": "16d245a3d361",
 "class.js": "8fb4c79af6ed",
 "content.js": "ec63fa9cae26",
 "data/crashes.js": "a7b05f00685b",
 "data/gw150914.js": "2ce7a1c3835d",
 "data/star.js": "bff2332fe073",
 "draw.js": "fc69c313c1ef",
 "galaxy.html": "2cce819fd821",
 "galaxy.js": "a37f2b83e8f6",
 "icons/180.png": "7a1060db82f8",
 "icons/192.png": "ab4a640f9543",
 "icons/512.png": "7229183a2d28",
 "index.html": "d3f187c9f20c",
 "lab.html": "a801df178e2f",
 "lab.js": "286c54790d0d",
 "lang/fr.js": "3b7e2614fc25",
 "lang/sv.js": "48e1c7cac0f4",
 "lang.js": "5bd115c51b40",
 "licences/ripple-MIT.txt": "ea7dc881f449",
 "manifest.webmanifest": "f88b5fd7cca0",
 "merge.js": "14de1d40b810",
 "merger.html": "0cf233445411",
 "phenom.js": "a70f914aad4c",
 "photo.html": "dc9b718e2e1a",
 "photo.js": "ba1361444504",
 "physics.js": "b4cc139abe8f",
 "render.js": "49aa74e77378",
 "render2.js": "59fdf48c3e6e",
 "signal.html": "14e33f7e4e06",
 "signal.js": "093c7adfa375",
 "speed.js": "b2742f587b96",
 "style.css": "81463382509a",
 "sun.html": "13013708d7aa",
 "sun.js": "0eda14aa8f50",
 "tasks.js": "b2cfb6f89b5c",
 "teachers.html": "bc0213062d5f",
 "tour.js": "28cc3dd7c97a",
 "tours.js": "93d6ae4acf5e"
};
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
