// Does the picture stay smooth on slow devices? A pretend device needs a fixed time per picture plus a time per point.
const fs = require("fs"), path = require("path"), vm = require("vm"); let failed = 0; const ok = (name, good, more = "") => { if (!good) failed++; console.log((good ? "ok   " : "FAIL ") + name + (more ? ": " + more : "")); };
const code = fs.readFileSync(path.join(__dirname, "../speed.js"), "utf8");
function page(search = "") { const el = () => new Proxy(function () {}, { get: (t, k) => k in t && k !== "name" ? t[k] : t[k] = el(), set: (t, k, v) => (t[k] = v, true), apply: () => el() }), box = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; };
  const w = { BH: { tr: s => s }, location: { search }, localStorage: box(), sessionStorage: box(), URLSearchParams, performance, setInterval() {}, document: { createElement: el, querySelector: el, body: el() } }; w.window = w; vm.runInNewContext(code, w); return w.BH.speed; }
// full: seconds for a picture at full size. A picture never comes faster than the screen, 60 times a second
function run(full, search, seconds = 12) { const sp = page(search), v = { scale: 1 }, times = []; let t = 0, first = null; while (t < seconds) { const d = Math.max(1 / 60, .002 + full * v.scale ** 2); t += d; sp.drawn(v, d); times.push([t, d, v.scale]); if (first === null && d <= .04) first = t; } const end = times.filter(x => x[0] > seconds - 4), s = end.map(x => x[2]); return { fps: end.length / 4, first, scale: v.scale, swing: Math.max(...s) / Math.min(...s) }; }

for (const [name, full] of [["a good computer", .006], ["a new phone", .02], ["a 4-year-old phone", .07], ["a cheap old phone", .2], ["no graphics chip", .9]]) { const r = run(full); ok(name + " gets at least 25 pictures per second", r.fps >= 25, `${r.fps.toFixed(0)} per second at ${(100 * r.scale).toFixed(0)}% size, smooth after ${r.first.toFixed(1)} s`); ok(name + ": the sharpness does not jump up and down", r.swing < 1.35, r.swing.toFixed(2)); }
ok("a good computer keeps the full size", run(.006).scale === 1);
ok("Beautiful always has full size", run(.07, "?picture=fine").scale === 1);
const fast = run(.006, "?picture=fast"); ok("Fast never goes above 60%", fast.scale <= .6 && fast.fps >= 55);
{ const sp = page(), v = { scale: 1 }; for (let i = 0; i < 40; i++) sp.drawn(v, 5); ok("a long pause is not a slow picture", v.scale === 1); }
{ const a = page(), b = page("?picture=fine"), c = page("?picture=fast"); ok("small steps for Beautiful, large steps for Fast", b.step(false) < a.step(false) && a.step(false) < c.step(false)); }
console.log(failed ? `\n${failed} failed` : "\nall speed checks passed"); process.exit(failed ? 1 : 0);
