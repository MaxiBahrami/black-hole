/* Keeps a copy of all pages, so they open without internet. Written by tools/offline.js, don't change it by hand. */
"use strict";
const VERSION = "black-hole-fb2972192216", FILES = {
 "app.js": "fe70822d8cc9",
 "app2.js": "e3265cf3c879",
 "app3.js": "d46f302d7999",
 "app4.js": "2f506306077a",
 "app5.js": "9a6a1145b4f6",
 "class.js": "8fb4c79af6ed",
 "content.js": "ec63fa9cae26",
 "data/gw150914.js": "2ce7a1c3835d",
 "data/star.js": "bff2332fe073",
 "icons/180.png": "7a1060db82f8",
 "icons/192.png": "ab4a640f9543",
 "icons/512.png": "7229183a2d28",
 "index.html": "3f58da5d77da",
 "lang/fr.js": "8007a0fb58e3",
 "lang/sv.js": "514dc52c8950",
 "lang.js": "1915feca7929",
 "licences/ripple-MIT.txt": "ea7dc881f449",
 "manifest.webmanifest": "f88b5fd7cca0",
 "merge.js": "14de1d40b810",
 "merger.html": "d1b112e01144",
 "phenom.js": "a70f914aad4c",
 "photo.html": "68d6d7877852",
 "photo.js": "ba1361444504",
 "physics.js": "b4cc139abe8f",
 "render.js": "49aa74e77378",
 "render2.js": "59fdf48c3e6e",
 "signal.html": "2d110e6954a1",
 "signal.js": "093c7adfa375",
 "speed.js": "b2742f587b96",
 "style.css": "967a5a48a10c",
 "sun.html": "e45ab6c36f51",
 "sun.js": "0eda14aa8f50",
 "tasks.js": "b2cfb6f89b5c",
 "teachers.html": "8daa444c1811",
 "tour.js": "4f39de4b5a93",
 "tours.js": "93d6ae4acf5e"
};
const short = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(v => v.toString(16).padStart(2, "0")).join("").slice(0, 12);
// Take every file fresh and check it, so that old and new files never get mixed
self.addEventListener("install", e => e.waitUntil((async () => { const box = await caches.open(VERSION);
  await Promise.all(Object.entries(FILES).map(async ([f, h]) => { const r = await fetch(f + "?h=" + h, { cache: "no-store" }); if (!r.ok || await short(await r.clone().arrayBuffer()) !== h) throw new Error("not ready yet: " + f); await box.put(f, r); }));
  await self.skipWaiting(); })().catch(async err => { await caches.delete(VERSION); throw err; })));
self.addEventListener("activate", e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("black-hole-") && k !== VERSION) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener("fetch", e => { const u = new URL(e.request.url), base = new URL("./", self.location); if (e.request.method !== "GET" || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const f = u.pathname.slice(base.pathname.length) || "index.html"; if (!(f in FILES)) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(f)).then(r => r || fetch(e.request))); });
