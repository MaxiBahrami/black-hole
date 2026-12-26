/* Keeps a copy of all pages, so they open without internet. Written by tools/offline.js, don't change it by hand. */
"use strict";
const VERSION = "black-hole-e7bf28a531e0", FILES = {
 "HIGHER-TONES-CHOICES.md": "f70b9415c0b1",
 "app.js": "fe70822d8cc9",
 "app2.js": "c6c8781e8617",
 "app3.js": "d46f302d7999",
 "app4.js": "c2a1b0e066c3",
 "app5.js": "56b8f6b9d650",
 "app6.js": "b108a9b14857",
 "app7.js": "16d245a3d361",
 "app8.js": "92842e735888",
 "app9.js": "6e586d5ca115",
 "atlas.html": "161facbf9cf9",
 "atlas.js": "c588d15cbe97",
 "class.js": "8fb4c79af6ed",
 "content.js": "ec63fa9cae26",
 "data/atlas.js": "124c5c691e4b",
 "data/crashes.js": "a7b05f00685b",
 "data/gw150914.js": "2ce7a1c3835d",
 "data/results.js": "c2dc29590768",
 "data/star.js": "bff2332fe073",
 "data/twenty.js": "c20130e576f1",
 "draw.js": "fc69c313c1ef",
 "exact.js": "410a9be0c872",
 "explain.js": "494aeb40f28e",
 "fonts/instrument-sans.woff2": "6219bc4bfdfc",
 "fonts/michroma.woff2": "b12098180dae",
 "galaxy.html": "0f616e5d489d",
 "galaxy.js": "a37f2b83e8f6",
 "icons/180.png": "7a1060db82f8",
 "icons/192.png": "ab4a640f9543",
 "icons/512.png": "7229183a2d28",
 "index.html": "16db70b60490",
 "lab.html": "535c703acffb",
 "lab.js": "286c54790d0d",
 "lang/fr.js": "f823d8705172",
 "lang/sv.js": "66cbff0be683",
 "lang.js": "d783f08e43e3",
 "licences/instrument-sans-OFL.txt": "9e27a72ed30e",
 "licences/michroma-OFL.txt": "33c39ce59a45",
 "licences/ripple-MIT.txt": "ea7dc881f449",
 "manifest.webmanifest": "f88b5fd7cca0",
 "measure.html": "c6add845c34e",
 "measure.js": "2b77a3f46e78",
 "merge.js": "14de1d40b810",
 "merger.html": "39c458de8eec",
 "method.html": "fc01e3f712cf",
 "method.js": "f694eaaabbc6",
 "phenom.js": "5cf4016d2fcc",
 "photo.html": "d1173c1ceb32",
 "photo.js": "ba1361444504",
 "physics.js": "b4cc139abe8f",
 "render.js": "49aa74e77378",
 "render2.js": "59fdf48c3e6e",
 "repeat.js": "0fb9a6b87193",
 "signal.html": "6e4a43173599",
 "signal.js": "199914dc10f3",
 "speed.js": "b2742f587b96",
 "style.css": "cb6742280540",
 "sun.html": "919491853c7b",
 "sun.js": "0eda14aa8f50",
 "tasks.js": "b2cfb6f89b5c",
 "teachers.html": "efe9e5403679",
 "tour.js": "28cc3dd7c97a",
 "tours.js": "93d6ae4acf5e",
 "words.js": "ae2e15a134f6",
 "xhm.js": "179723af5cee"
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
