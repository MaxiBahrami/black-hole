/* Two things to play with on the home page: light that you aim, and the crash of two black holes. */
(function () {
"use strict";
const HOME = window.HOME, $ = s => document.querySelector(s), clamp = (v, a, b) => Math.min(Math.max(v, a), b), PI = Math.PI, INK = "#f3ede4", GAS = "#ffb45e", RED = "#ff6a4d", LIMIT = 1.5 * Math.sqrt(3);
const sharp = c => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h]; };
/* run f at every picture, only while the element can be seen */
const watch = (el, f) => { let seen = false, id = 0; const go = t => { id = 0; if (seen && !document.hidden && f(t) !== false) id = requestAnimationFrame(go); }, wake = () => { if (seen && !id) id = requestAnimationFrame(go); }; new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: "120px" }).observe(el); document.addEventListener("visibilitychange", wake); addEventListener("resize", wake); return wake; };

/* ---------- light ---------- */
/* Einstein's equation for light, u'' = 3/2 u² - u, with u = 1 / distance. The edge is at distance 1 */
function path(b) { const side = Math.sign(b) || 1, a = Math.max(Math.abs(b), 1e-3), out = []; let u = 0, w = 1 / a, turn = 0, h = .012; const f = u => 1.5 * u * u - u;
  for (let i = 0; i < 4000; i++) { if (u > 0) out.push([Math.cos(PI - turn) / u, side * Math.sin(PI - turn) / u]); if (u >= 1) return { b, out, lost: true, turn: 0 };
    const k1 = w, l1 = f(u), k2 = w + h / 2 * l1, l2 = f(u + h / 2 * k1), k3 = w + h / 2 * l2, l3 = f(u + h / 2 * k2), k4 = w + h * l3, l4 = f(u + h * k3); const u1 = u + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); w += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4);
    if (u1 < 0) return { b, out, lost: false, turn: turn + h * u / (u - u1) - PI }; if (a < .2) h = .012 * clamp(a / .2, .02, 1); u = u1; turn += h; }
  return { b, out, lost: false, turn: turn - PI }; }
HOME.path = path;
{ const c = $("#rays"), knob = $("#b"), much = $("#much"), fate = $("#fate"); const fan = []; for (let b = -4.9; b < 5; b += .35) fan.push(path(b));          // many rays at once: always there, very faint
  let mine = false, now = path(3.4), born = 0, old = [], found = false, say = 0;
  const tell = () => { const a = Math.abs(now.b), deg = Math.round(now.turn * 180 / PI), hit = mine && Math.abs(a - LIMIT) < .012; if (hit) found = true; much.textContent = HOME.tr("away", a.toFixed(3)); const text = hit ? HOME.tr("found") : now.lost ? HOME.tr("lost") : deg >= 360 ? HOME.tr("round") : HOME.tr(deg < 40 ? "straight" : "bends", deg); fate.className = hit ? "hit" : now.lost ? "lost" : ""; clearTimeout(say); if (mine) say = setTimeout(() => { fate.textContent = text; }, 90); else fate.textContent = text; knob.setAttribute("aria-valuetext", much.textContent + " " + text); };
  const aim = (b, t) => { b = clamp(b, -5, 5); if (Math.abs(b - now.b) < .001) return; if (!old.length || Math.abs(old[old.length - 1].b - now.b) > .16) { old.push(now); if (old.length > 22) old.shift(); } now = path(b); born = t; knob.value = b; tell(); };
  const place = () => { const w = c.clientWidth, h = c.clientHeight, narrow = w < 700; return { w, h, k: Math.min(h / 10.6, w / (narrow ? 11 : 17)), x: w * (narrow ? .5 : .56), y: h / 2 }; };
  const line = (g, q, o, upto) => { g.beginPath(); const n = Math.floor(o.out.length * upto); for (let i = 0; i < n; i++) { const [x, y] = o.out[i], X = q.x + clamp(x, -99, 99) * q.k, Y = q.y - clamp(y, -99, 99) * q.k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } };
  const wake = watch(c, t => { if (!mine && !HOME.calm) { const s = t / 1000 * .32; aim(3.2 + 1.45 * Math.sin(s), t); } const [g, w, h] = sharp(c), q = place(); g.lineCap = g.lineJoin = "round";
    g.lineWidth = 1; for (const o of fan) { line(g, q, o, 1); g.strokeStyle = o.lost ? RED : INK; g.globalAlpha = .17; g.stroke(); }
    old.forEach((o, i) => { line(g, q, o, 1); g.strokeStyle = o.lost ? RED : GAS; g.globalAlpha = .05 + .22 * i / old.length; g.lineWidth = 1; g.stroke(); }); g.globalAlpha = 1;
    line(g, q, now, 1); for (const [wide, a] of [[14, .07], [7, .14], [2.4, 1]]) { g.lineWidth = wide; g.globalAlpha = a; g.strokeStyle = now.lost ? RED : wide < 3 ? INK : GAS; g.stroke(); } g.globalAlpha = 1;
    const n = now.out.length, glow = g.createRadialGradient(q.x, q.y, q.k * .96, q.x, q.y, q.k * 2.7); glow.addColorStop(0, "#ffb45e40"); glow.addColorStop(1, "#ffb45e00"); g.fillStyle = glow; g.beginPath(); g.arc(q.x, q.y, q.k * 2.7, 0, 7); g.fill();
    g.fillStyle = "#000"; g.beginPath(); g.arc(q.x, q.y, q.k, 0, 7); g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#ffcf94"; g.stroke();
    if (!HOME.calm) for (let i = 0; i < 3; i++) { const f = ((t / 2600 + i / 3) % 1), j = Math.floor(f * n), s = now.out[j]; if (!s) continue; g.fillStyle = "#fff"; g.beginPath(); g.arc(q.x + s[0] * q.k, q.y - s[1] * q.k, 3.6, 0, 7); g.fill(); }
    return !HOME.calm; });
  const point = e => { const r = c.getBoundingClientRect(), q = place(); mine = true; aim((q.y - (e.clientY - r.top)) / q.k, performance.now()); wake(); };
  c.addEventListener("pointermove", e => { if (e.pointerType === "mouse") point(e); }); c.addEventListener("pointerdown", point);
  knob.addEventListener("input", () => { mine = true; aim(+knob.value, performance.now()); wake(); }); HOME.heard.push(tell); tell(); }

/* ---------- the crash ---------- */
{ const c = $("#ripples"), box = $("#hear"), small = document.createElement("canvas"), EVENT = { m1: 34.6, m2: 30, s1: -.04, s2: -.04 }, FROM = -620, TO = 190, LONG = 17; let M = null, s = null, second = 1, begin = 0, audio = null, playing = null;
  const load = src => new Promise((ok, no) => { const e = document.createElement("script"); e.src = src; e.onload = ok; e.onerror = no; document.head.append(e); });
  let ready = null; const need = () => ready = ready || (async () => { await load("explorer/exact.js?v=410a9be0"); await load("explorer/phenom.js?v=78b069b5"); await load("explorer/merge.js?v=14de1d40"); M = window.BH.merge; second = M.earth({ m: EVENT.m1 + EVENT.m2 }, 470).second; s = M.solve(EVENT, 80, 4 / second); })();
  /* the waves around the holes: each ring shows what the holes did when it left them */
  function picture(t) { const [g, w, h] = sharp(c), narrow = w < 700, k = w / (narrow ? 84 : 185), X = w * (narrow ? .5 : .68), Y = h * (narrow ? .29 : .46), W = 340, H = Math.max(40, Math.round(W * h / w)); if (small.width !== W || small.height !== H) { small.width = W; small.height = H; }
    const q = small.getContext("2d"), im = q.createImageData(W, H), step = .5, most = Math.ceil(Math.hypot(w, h) / k / step) + 2, amp = new Float32Array(most), ph = new Float32Array(most);
    for (let i = 0; i < most; i++) { const R = i * step, o = s.at(t - R); amp[i] = Math.min(1, o.amp / .4) ** .62 * Math.min(1, (R / 7) ** 2) / (1 + R / 70); ph[i] = 2 * o.phase; }
    for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j += 4) { const dx = ((x + .5) / W * w - X) / k, dy = ((y + .5) / H * h - Y) / k, f = Math.min(Math.hypot(dx, dy) / step, most - 1.01), i = Math.floor(f), u = f - i, v = (amp[i] + (amp[i + 1] - amp[i]) * u) * Math.cos(ph[i] + (ph[i + 1] - ph[i]) * u + 2 * Math.atan2(dy, dx)), a = Math.min(1, 1.25 * Math.abs(v)) ** 1.35;
      if (v > 0) { im.data[j] = 9 + 100 * a; im.data[j + 1] = 8 + 50 * a; im.data[j + 2] = 10 + 10 * a; } else { im.data[j] = 9 + 6 * a; im.data[j + 1] = 8 + 32 * a; im.data[j + 2] = 10 + 84 * a; } im.data[j + 3] = 255; }
    q.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(small, 0, 0, w, h);
    // a field of dots on top: bigger where the wave is stronger, and pushed a little by it
    const gap = narrow ? 11 : 13, up = new Path2D(), down = new Path2D(); for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) { const dx = (x - X) / k, dy = (y - Y) / k, R = Math.hypot(dx, dy), f = Math.min(R / step, most - 1.01), i = Math.floor(f), u = f - i, v = (amp[i] + (amp[i + 1] - amp[i]) * u) * Math.cos(ph[i] + (ph[i + 1] - ph[i]) * u + 2 * Math.atan2(dy, dx)), r = Math.min(.42 * gap, .55 + 5.6 * Math.abs(v)), px = x + 5 * v * dx / (R || 1), py = y + 5 * v * dy / (R || 1), to = v > 0 ? up : down; to.moveTo(px + r, py); to.arc(px, py, r, 0, 7); }
    g.fillStyle = "#ffb45e"; g.globalAlpha = .82; g.fill(up); g.fillStyle = "#6fa8ff"; g.globalAlpha = .7; g.fill(down); g.globalAlpha = 1;
    const o = s.at(t), hole = (x, y, r) => { const l = g.createRadialGradient(x, y, r * .9, x, y, r * 2); l.addColorStop(0, "#ffdcae80"); l.addColorStop(1, "#ffdcae00"); g.fillStyle = l; g.beginPath(); g.arc(x, y, r * 2, 0, 7); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "#ffe3bd"; g.lineWidth = 1.5; g.stroke(); };
    const big = 1.25; if (t < s.tTouch && o.gap > .9) { const cs = Math.cos(o.phase), sn = -Math.sin(o.phase); hole(X + k * o.gap * s.x2 * cs, Y + k * o.gap * s.x2 * sn, k * big * 2 * s.x1 * .9); hole(X - k * o.gap * s.x1 * cs, Y - k * o.gap * s.x1 * sn, k * big * 2 * s.x2 * .9); } else hole(X, Y, k * big * 1.75); }
  HOME.ripples = async t => { await need(); picture(t); };
  const wake = watch(box, t => { if (!s) { need().then(() => { begin = performance.now(); wake(); }).catch(() => {}); return false; } if (HOME.calm) { picture(-14); return false; } picture(FROM + (TO - FROM) * (((t - begin) / 1000 / LONG) % 1)); });
  /* the wave as sound: the same as on the page with two holes */
  function samples(pitch, rate) { const hertz = 1 / second, n = Math.round(4.35 * rate), out = new Float32Array(n), top = s.at(0).amp, t0 = Math.max(-4, s.tStart * second);
    for (let i = 0; i < n; i++) { const t = i / rate - 4; if (t < t0) continue; const o = s.at(t / second), hz = o.w / PI * hertz * pitch; out[i] = .6 * o.amp / top * Math.cos(2 * o.phase * pitch) * clamp((hz - 16) / 8, 0, 1) * clamp((t - t0) / .1, 0, 1) * clamp((.35 - t) / .05, 0, 1); } const first = out.findIndex(v => Math.abs(v) > 1e-4); return out.slice(Math.max(0, first)); }
  const still = () => { for (const b of [$("#high"), $("#real")]) b.classList.remove("playing"); };
  async function play(b, pitch) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); await need(); if (playing) { playing.onended = null; try { playing.stop(); } catch {} still(); if (playing.pitch === pitch) { playing = null; return; } }
    const d = samples(pitch, audio.sampleRate), buffer = audio.createBuffer(1, d.length, audio.sampleRate), src = playing = audio.createBufferSource(); buffer.copyToChannel(d, 0); src.buffer = buffer; src.pitch = pitch; src.connect(audio.destination); src.onended = () => { still(); playing = null; }; b.style.setProperty("--long", buffer.duration + "s"); b.classList.add("playing"); src.start(); }
  $("#high").onclick = e => play(e.currentTarget, 4); $("#real").onclick = e => play(e.currentTarget, 1); }
})();
