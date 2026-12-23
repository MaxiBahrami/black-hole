/* The fall. The live view of the labs (explorer/render.js), with a camera that follows the scroll.
   Every picture is computed for the place where you are, and the two dials show the exact numbers there.
   If the graphics chip is missing or too slow, still pictures of the same places are shown instead. */
(function () {
"use strict";
const BH = window.BH, P = BH.physics, HOME = window.HOME, $ = s => document.querySelector(s), box = $(".fall"), stage = $(".stage"), canvas = $(".stage canvas"), stops = [...document.querySelectorAll(".stop")], HOLE = { M: 1, a: 0, q: 0 }, PI = Math.PI;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b), mix = (a, b, f) => a + (b - a) * f, soft = f => f * f * (3 - 2 * f);

/* one place for each piece of text. r: distance (the edge is at 2). th: 90° is level with the disk.
   turn: 0 looks at the hole, 180° looks back out. x, y: where the middle of the view stands on the screen, -1 to 1 */
const KEYS = [
  { r: 38, th: 1.40, turn: 0, x: .27, y: .24, roll: .20 },
  { r: 25, th: 1.40, turn: 0, x: .34, y: .02, roll: .06 },
  { r: 14, th: 1.33, turn: 0, x: 0, y: .04, roll: -.05 },
  { r: 3, th: 1.42, turn: 1.45, x: 0, y: 0, roll: 0 },
  { r: 8 / 3, th: 1.42, turn: 1.78, x: 0, y: 0, roll: 0 },
  { r: 2.12, th: 1.42, turn: PI, x: .30, y: .12, roll: 0 },
  { r: 2.0004, th: 1.42, turn: PI, x: 0, y: 0, roll: 0 }];
const TALL = [{ x: 0, y: .30 }, { r: 29, x: 0, y: .22 }, { r: 21, x: 0, y: .22 }, { turn: 1.62 }, { turn: 1.95 }, { x: 0, y: .36 }, {}];      // on a phone
const tall = () => stage.clientWidth / stage.clientHeight < .8;
const at = p => { p = clamp(p, 0, KEYS.length - 1); const i = Math.min(Math.floor(p), KEYS.length - 2), key = j => tall() ? { ...KEYS[j], ...TALL[j] } : KEYS[j], a = key(i), b = key(i + 1), f = i === 5 ? p - i : soft(p - i), o = {}; for (const k of ["th", "turn", "x", "y", "roll"]) o[k] = mix(a[k], b[k], f);
  o.r = 2 + Math.exp(mix(Math.log(a.r - 2), Math.log(b.r - 2), f)); return o; };

/* everything the renderer wants to know: the same as in explorer/app.js, for a hole without spin */
function frame(o, time, fine) {
  const x = P.place(o.r, o.th, .6, HOLE), T = P.tetrad(x, P.hover(x, HOLE), HOLE), aspect = canvas.width / canvas.height, tan = .5 * clamp(1.25 / aspect, 1, 1.75);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const n = Math.hypot(...v); return v.map(c => c / n); };
  const c = Math.cos(o.turn), s = Math.sin(o.turn), F = [-c, 0, s], R = [s, 0, c], U = [0, -1, 0], cr = Math.cos(o.roll), sr = Math.sin(o.roll);   // axes: out, down, along the spin
  const f = unit(F.map((v, i) => v - R[i] * o.x * aspect * tan - U[i] * o.y * tan)), r0 = unit(R.map((v, i) => v - f[i] * (R[0] * f[0] + R[1] * f[1] + R[2] * f[2]))), u0 = cross(r0, f).map(v => v), up = u0[1] < 0 ? u0 : u0.map(v => -v), r = r0.map((v, i) => v * cr + up[i] * sr), u = up.map((v, i) => v * cr - r0[i] * sr);
  const lapse = P.lapse(x, HOLE);
  return { tan, time, k: HOLE, rh: 2, lost: 2.06, far: Math.max(70, o.r * 1.6), eps: fine ? .06 : .1, steps: fine ? 460 : 230, gain: clamp(lapse, .02, 1) ** 3.2 * 1.15, probes: 0, sky: 0, wormhole: false, doppler: true, shells: false, cut: 0, inside: false, turn: 0,
    clouds: true, pos: x, tetrad: T.e, cam: [...r, ...u, ...f], disk: [6, 18, 4600, 1], marks: [3, 6, 0, 0], hole: [0, 0, 0], fade: 1, white: 0 }; }

/* how far the scroll has come: 2.5 means halfway between the third and the fourth text */
function scrolled() { const top = box.getBoundingClientRect().top, h = stage.clientHeight, mid = stops.map((e, i) => i ? e.offsetTop + e.offsetHeight / 2 - h / 2 : 0), y = -top, end = box.offsetHeight - h; mid.push(Math.max(end, mid[mid.length - 1] + 1));
  for (let i = 0; i + 1 < mid.length; i++) if (y < mid[i + 1]) return i + clamp((y - mid[i]) / (mid[i + 1] - mid[i]), 0, 1); return mid.length - 1; }

const dials = $(".dials"), far = $("#far"), home = $("#home"), depth = $(".depth b"); dials.hidden = false;
function numbers(o, p) { const d = o.r / 2, h = 1 / Math.sqrt(1 - 2 / o.r); far.textContent = HOME.tr("edge", d >= 10 ? Math.round(d) : d < 1.01 ? "1.00" : d.toFixed(d < 2 ? 2 : 1));
  const m = Math.round(h * 60); home.textContent = h >= 48 ? HOME.tr("days", Math.round(h / 24)) : HOME.tr("min", Math.floor(m / 60), String(m % 60).padStart(2, "0")); depth.style.transform = `scaleY(${clamp(p / (KEYS.length - 1), 0, 1)})`; }

/* the words come and go, so that they never cross the numbers */
function words(p) { stops.forEach((e, i) => { const v = i ? clamp(1.9 - 5 * Math.abs(p - i), 0, 1) : clamp(1.9 - 4 * p, 0, 1); e.style.opacity = v; }); }

/* still pictures, when there is no live view */
let stills = null; function still(p) { const n = clamp(Math.round(p), 0, 5), name = i => `assets/fall/${i}${tall() ? "-tall" : ""}.webp`;
  if (!stills) { stills = [$(".still")]; canvas.hidden = true; }
  if (!stills[n]) { const im = stills[n] = new Image(); im.className = "still"; im.alt = ""; im.src = name(n); stage.insertBefore(im, canvas); im.offsetWidth; }
  stills.forEach((im, i) => im.classList.toggle("on", i === n)); }

let view = null, live = false, p = 0, time = 40, last = 0, cost = 0, unit = 0, rest = -1e9, sharp = false, count = 0, drawn = null, touched = performance.now(), shown = true, waiting = 0;
const dense = () => Math.min(devicePixelRatio || 1, 2), least = () => .52 / dense();          // never coarser than about two screen points
const size = () => { const d = dense(), w = Math.round(stage.clientWidth * d), h = Math.round(stage.clientHeight * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; drawn = null; } };
/* draw, wait until the chip is ready, and look how long it took. This is honest also when the browser itself is slow */
function measure(o) { const g = view.gl, one = new Uint8Array(4), t = performance.now(); view.draw(frame(o, time)); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, one); return performance.now() - t; }
function tune(o) { cost = measure(o); unit = cost / view.scale ** 2; if (cost > 15) view.scale = Math.max(least(), view.scale * Math.max(.6, Math.sqrt(12 / cost))); else if (cost < 9 && view.scale < 1) view.scale = Math.min(1, view.scale * Math.min(1.25, Math.sqrt(12 / cost))); }

function tick(now) { waiting = 0; if (!shown || document.hidden) return; const dt = Math.min((now - last) / 1000, .1); last = now; let to = scrolled(); words(to); if (HOME.calm) to = Math.min(Math.round(to), 5);
  const moving = Math.abs(to - p) > 1.5e-3; p = HOME.calm ? to : moving ? mix(to, p, Math.exp(-dt / .11)) : to; if (moving) { touched = rest = now; sharp = false; } const o = at(p); numbers(o, p);
  if (!live) { if (stills) still(p); return moving ? ask() : undefined; }
  const flows = !HOME.calm && view.scale * dense() > .98 && now - touched < 45000;          // a fast chip keeps the gas flowing, until nobody is there
  if (!flows && !moving) {          // other chips: when you stop, one sharp picture instead of many soft ones
    size(); if (sharp && drawn) return; if (now - rest < 140) return ask();
    tune(o); const once = unit; tune(o); const s = view.scale; view.scale = clamp(Math.sqrt(180 / Math.min(once, unit)), s, 1);          // measured twice: one of them can be unlucky, when the computer is busy
    view.draw(frame(o, time)); view.scale = s; drawn = now; sharp = true; return; }
  if (flows) time += dt * 2.2; const slow = !moving && now - (drawn || 0) < 30;     // half as many pictures while you only look
  if ((moving || flows || !drawn) && !(slow && drawn)) { size(); if (++count % 40 === 0) { tune(o); if (cost > 90 && view.scale <= least() * 1.02) return lose(); } else view.draw(frame(o, time)); drawn = now; }
  if (moving || flows) ask(); }
function ask() { if (!waiting) waiting = requestAnimationFrame(tick); }
function lose() { live = false; canvas.classList.remove("on"); still(p); ask(); }
function start() { if (new URLSearchParams(location.search).get("view") === "still") return lose();
  try { view = new BH.Renderer(canvas); size(); view.scale = Math.max(.4, least()); p = HOME.calm ? Math.min(Math.round(scrolled()), 5) : scrolled(); for (let i = 0; i < 7; i++) { tune(at(p)); if (cost > 400) break; } if (cost > 90) return lose(); live = true; canvas.classList.add("on"); touched = last = performance.now(); ask(); } catch (e) { console.info("No live view: " + e.message); lose(); } }
canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lose(); });
new IntersectionObserver(e => { shown = e[0].isIntersecting; if (shown) { last = performance.now(); ask(); } }).observe(stage);
for (const k of ["scroll", "resize", "pointermove", "keydown"]) addEventListener(k, () => { touched = performance.now(); if (k === "resize") sharp = false; if (shown) ask(); }, { passive: true });
document.addEventListener("visibilitychange", () => { last = performance.now(); ask(); });
HOME.heard.push(() => numbers(at(p), p)); numbers(at(p = scrolled()), p);
/* first the page, then the live view */
const go = () => setTimeout(start, 60); if (document.readyState === "complete") go(); else addEventListener("load", go);
HOME.fall = { KEYS, at, frame, get state() { return { live, p, cost, sharp, scale: view && view.scale, drawn: view && view.size }; }, draw(p, samples = 8) { const s = view.scale; view.scale = 1; view.draw(frame(at(p), 40, true), samples); view.scale = s; } };
})();
