/* The page with two black holes: time, view, sound, real events and the mystery signal. */
(function () {
"use strict";
const BH = window.BH, P = BH.physics, tr = BH.tr, dec = BH.dec, M = BH.merge, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = 2 * Math.PI, INK = "#f3ede4", SOFT = "#b9b0a4", AMBER = "#d98226", BLUE = "#3f8fe0";
let view; try { view = new BH.Renderer2($("#view")); } catch (e) { $("#fail").hidden = false; $("#fail").textContent = tr("The live view cannot start here. {0} Try a newer Chrome, Edge, Firefox or Safari on a computer.", tr(e.message)); throw e; }

const LEVELS = ["School", "College", "Master's"];
/* measured: median values from the Gravitational-Wave Open Science Center (GWTC); GW250114 from arXiv:2509.08054, its distance is approximate */
const EVENTS = [
  { id: "GW150914", m1: 34.6, m2: 30, chi: -.04, mpc: 470, left: 61.5, text: "14 September 2015. The first gravitational wave ever measured. It got the Nobel Prize in 2017." },
  { id: "GW250114", m1: 33.6, m2: 32.2, chi: 0, mpc: 440, left: 62.7, text: "14 January 2025. The clearest signal so far. It was used to test Hawking's law that the total surface of black holes never shrinks." },
  { id: "GW190521", m1: 98.4, m2: 57.2, chi: -.14, mpc: 3310, left: 147.4, text: "21 May 2019. Very heavy holes, so the sound is very low and very short." },
  { id: "GW190814", m1: 23.3, m2: 2.6, chi: 0, mpc: 230, left: 25.7, text: "14 August 2019. A big one and a tiny one. Nobody knows if the small one was a black hole or a neutron star." },
  { id: "GW170608", m1: 10.6, m2: 7.8, chi: .05, mpc: 340, left: 17.7, text: "8 June 2017. Two light holes. They need more rounds before they crash, so the sound is longer and higher." }];
const TEXT = {
  about: ["Two black holes circle each other. They lose energy as waves in space itself, so they come closer and faster, until they become one.",
    "The orbit loses energy to gravitational waves. It shrinks faster and faster (inspiral), the horizons join (merger), and the new hole settles down (ringdown).",
    "Inspiral: 3.5PN TaylorT4 with aligned spins. Last 600 M, merger and ringdown: IMRPhenomD, which is fitted to numerical relativity, turned back into the time domain. Picture: null geodesics in a superposed, boosted Kerr–Schild metric with retarded positions. It solves Einstein's equations only when the holes are far apart, or after they have become one."],
  sound: ["This is the wave turned into sound. The pitch goes up as the holes circle faster. Scientists call it a chirp.",
    "The wave frequency is twice the orbit frequency, because the pair looks the same after half a round. For these masses it falls where our ears can hear.",
    "h₊ for the (2, ±2) mode, seen face-on, in the detector frame: frequencies are lowered by 1 + z. Higher modes, and spins that wobble, are left out."],
  mystery: ["A signal has arrived! Which black holes made it? Move the two masses until your wave (orange) fits the signal (grey).",
    "Match your wave to the noisy signal. Heavier holes give a lower, shorter wave. This is how LIGO finds masses.",
    "Maximise the overlap over m₁ and m₂ (time and phase are maximised for you, white noise from 30 Hz). Notice that the chirp mass ℳ = (m₁m₂)^⅗/(m₁+m₂)^⅕ is found much better than the mass ratio."] };

const S = BH.two = { level: 0, p: { m1: 34.6, m2: 30, s1: -.04, s2: -.04 }, mpc: 470, event: 0, sol: null, earth: null, t: 0, rate: 2 ** 6.25, slow: 1, paused: false, R: 30, th: 1.12, ph: -.6, goal: null, tab: "crash", dirty: true, told: {}, target: null, fps: 0 };

/* ---------- the pair ---------- */
function solve(restart) { if (S.sol && S.paused && S.t >= S.sol.tEnd) S.paused = false;
  const at = S.sol ? S.t / Math.abs(S.sol.tStart) : -1; S.sol = M.solve(S.p, 12); S.earth = M.earth(S.sol, S.mpc); view.story(S.sol); S.pic = null; S.t = restart || at >= 0 ? S.sol.tStart : at * Math.abs(S.sol.tStart); if (restart) { S.told = {}; S.paused = false; } if (S.target) score(); paint(); }
function choose(i) { const e = EVENTS[i]; S.event = i; S.p = { m1: e.m1, m2: e.m2, s1: e.chi, s2: e.chi }; S.mpc = e.mpc; solve(true); }
const place = () => P.place(S.R, S.th, S.ph, { a: 0 }), HOLE = { M: 1, a: 0, q: 0 };
function frame(fine) { const x = place(), T = P.tetrad(x, P.hover(x, HOLE), HOLE), tall = innerWidth < innerHeight ? 1.7 : 1, low = tall > 1 && !document.body.classList.contains("clean") ? .4 : 0, c = Math.cos(low), s = Math.sin(low),   // on a phone the holes sit above the panels
     far = Math.max(78, S.R * 1.35);
  return { tan: .5 * tall, now: S.t + S.R, gain: 1.35, far, eps: fine ? .09 : BH.speed.step(true) * 1.15, steps: fine ? 420 : 190, x1: S.sol.x1, x2: S.sol.x2, waves: $("#waves").checked ? 1 : 0, sky: $("#grid").checked ? 1 : 0, pos: x, tetrad: T.e, cam: [0, 0, 1, -s, -c, 0, -c, s, 0], fade: 1, white: 0 }; }

/* ---------- numbers ---------- */
const num = (v, d = 3) => !isFinite(v) ? "–" : v === 0 ? "0" : Math.abs(v) >= 1e6 || Math.abs(v) < 1e-3 ? dec(v.toExponential(1)).replace(/e([+-])(\d+)/, (_, s, e) => "×10" + (s === "-" ? "⁻" : "") + [...e].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("")) : Math.abs(v) >= 1000 ? Math.round(v).toLocaleString(BH.lang) : dec(String(+v.toPrecision(d)));
const time = s => { for (const [n, u] of [[60, "min"], [1, "s"], [1e-3, "ms"]]) if (Math.abs(s) >= n) return num(s / n) + " " + u; return num(s * 1e6) + " µs"; };
const area = (m, chi) => 8 * Math.PI * m * m * (1 + Math.sqrt(Math.max(1 - chi * chi, 0)));
function dials() { const s = S.sol, o = s.at(S.t), u = P.units(s.m), out = [], add = (l, a, b, w) => { if (S.level >= l) out.push([tr(a), b, w]); }, one = S.t > s.tTouch, lost = s.lostBy(S.t) * s.m;
  add(0, S.t < 0 ? "Time to the crash" : "Since the crash", time(Math.abs(S.t) * u.seconds)); add(0, "Distance between them", one ? tr("one hole") : num(o.gap * u.metres / 1000) + " km", o.gap < 6); add(0, "Rounds per second", num(o.w / TAU / u.seconds)); add(0, "Speed of each", one ? "–" : dec(num(o.gap * o.w * s.x2 * 100, 2) + "% / ") + tr("{0}% of light", num(o.gap * o.w * s.x1 * 100, 2)), o.gap * o.w > .4 && !one);
  add(0, "Total mass", tr("{0} Suns", num(s.m - lost, 4))); add(0, "Turned into waves", tr("{0} Suns", num(lost)), lost > .5); add(0, "Pitch on Earth", num(o.w / Math.PI * S.earth.hertz) + " Hz");
  add(1, "Power now", num(s.power(S.t) * S.earth.watts) + " W"); add(1, "Strain on Earth", num(o.amp * S.earth.strain)); add(1, "Chirp mass", tr("{0} Suns", num(s.chirp, 4))); add(1, "Last hole", tr("{0} Suns", num(s.m * s.mass, 4))); add(1, "Its spin", num(s.spin)); add(1, "Redshift", num(S.earth.z));
  add(2, "η = m₁m₂/M²", num(s.eta, 4)); add(2, "Mω₂₂", num(2 * o.w, 4)); add(2, "|h₂₂| r/M", num(o.amp, 3)); add(2, "Ringdown tone", num(s.tone / TAU * S.earth.hertz) + " Hz"); add(2, "Ringdown fades in", time(s.damp * S.earth.second)); const A0 = area(s.x1, s.p.s1) + area(s.x2, s.p.s2), A1 = area(s.mass, s.spin); add(2, "Horizon area, after / before", num(A1 / A0, 4) + "×");
  $("#dials").innerHTML = out.map(([a, b, w]) => `<dt>${a}</dt><dd${w ? ' class="warn"' : ""}>${b}</dd>`).join(""); $("#rateText").textContent = tr(S.slow < S.rate * .98 ? "1 s here = {0} there, slowed" : "1 s here = {0} there", time(S.slow * u.seconds)); }

/* ---------- the wave ---------- */
function crisp(c) { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
const span = () => S.target && S.tab === "mystery" ? [-.24, .04] : [S.sol.tStart * S.earth.second, 60 * S.earth.second];
function chart() { const { g, w, h } = crisp($("#chart")); if (!w) return; const [a, b] = span(), e = S.earth, hunt = S.target && S.tab === "mystery", L = 8, R = w - 8, X = t => L + (t - a) / (b - a) * (R - L), mid = h * .53, top = S.sol.at(0).amp * 1.12, Y = v => mid - v / top * (h * .36), n = Math.max(200, Math.round((R - L) * 2.5));
  g.font = "11px system-ui"; g.strokeStyle = "#ffffff26"; g.beginPath(); g.moveTo(L, mid); g.lineTo(R, mid); g.stroke();
  const line = (f, col, lw) => { g.beginPath(); for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; g.lineTo(X(t), Y(f(t))); } g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); };
  if (hunt) { const T = S.target; if (!S.pic) { const k = top / T.sol.at(0).amp; S.pic = Array.from({ length: 1401 }, (_, i) => { const t = a + (b - a) * i / 1400, o = T.sol.at(t / T.earth.second); return k * (o.amp * Math.cos(2 * o.phase) + T.noise[i] * .055) / 1.12; }); } line(t => S.pic[Math.round((t - a) / (b - a) * 1400)], "#cfc8bd80", 1.4); }
  const mine = hunt ? S.long : S.sol; line(t => { const o = mine.at(t / e.second); return o.amp * Math.cos(2 * o.phase); }, AMBER, 1.6);
  g.fillStyle = SOFT; g.textAlign = "left"; g.fillText(hunt ? tr("grey: the signal   orange: yours") : tr("Stretch of space on Earth, at most {0}", num(S.sol.at(0).amp * e.strain)), L, 11); const step = [.001, .002, .005, .01, .02, .05, .1, .2, .5, 1, 2, 5, 10].find(q => (b - a) / q < 7) || 20; g.textAlign = "center"; for (let t = Math.ceil(a / step) * step; t < b; t += step) if (X(t) > 24 && X(t) < w - 60) g.fillText(Math.abs(t) < 1e-9 ? "0" : step < .1 ? Math.round(t * 1000) + " ms" : num(t) + " s", X(t), h - 2);
  if (!hunt) { const x = X(S.t * e.second); g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 16); g.lineTo(x, h - 14); g.stroke(); } }
let drag = false; const scrub = e => { if (S.tab === "mystery" && S.target) return; const r = $("#chart").getBoundingClientRect(), [a, b] = span(), f = clamp((e.clientX - r.left - 8) / (r.width - 16), 0, 1); S.t = (a + (b - a) * f) / S.earth.second; S.paused = true; S.told = {}; S.dirty = true; paint(); };
$("#chart").addEventListener("pointerdown", e => { drag = true; e.target.setPointerCapture(e.pointerId); scrub(e); }); $("#chart").addEventListener("pointermove", e => drag && scrub(e)); for (const n of ["pointerup", "pointercancel"]) $("#chart").addEventListener(n, () => drag = false);
function ring() { if (S.tab !== "listen") return; const { g, w, h } = crisp($("#ring")), o = S.sol.at(S.t), q = o.amp * Math.cos(2 * o.phase) * .9, r = h * .33; g.strokeStyle = "#ffffff30"; g.beginPath(); g.arc(w / 2, h / 2, r, 0, TAU); g.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.arc(w / 2 + r * Math.cos(a) * (1 + q), h / 2 + r * Math.sin(a) * (1 - q), 4, 0, TAU); g.fillStyle = q > 0 ? "#ff9a4a" : "#6fb1ff"; g.fill(); } }

/* ---------- sound ---------- */
let audio, playing; function samples(pitch, rate) { const long = 4, s = M.solve(S.p, 80, long / S.earth.second), n = Math.round((long + .35) * rate), out = new Float32Array(n), top = s.at(0).amp, t0 = Math.max(-long, s.tStart * S.earth.second);
  for (let i = 0; i < n; i++) { const t = i / rate - long; if (t < t0) continue; const o = s.at(t / S.earth.second), hz = o.w / Math.PI * S.earth.hertz * pitch; out[i] = .8 * o.amp / top * Math.cos(2 * o.phase * pitch) * clamp((hz - 16) / 8, 0, 1) * clamp((t - t0) / .1, 0, 1) * clamp((.35 - t) / .05, 0, 1); } let first = out.findIndex(v => Math.abs(v) > 1e-4); return out.slice(Math.max(0, first)); }
function play(pitch) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); if (playing) try { playing.stop(); } catch {} const d = samples(pitch, audio.sampleRate), b = audio.createBuffer(1, d.length, audio.sampleRate); b.copyToChannel(d, 0); playing = audio.createBufferSource(); playing.buffer = b; playing.connect(audio.destination); playing.start();
  if (pitch > 1) say("The same wave, {0} times higher so you can hear it well.", pitch); else say("Real pitch, real speed: from the first note you can hear to the crash in {0}.", time(d.length / audio.sampleRate - .35)); }

/* ---------- mystery ---------- */
function mystery() { const r = (a, b) => a + (b - a) * Math.random(), a = r(9, 55), p = { m1: Math.round(a * 10) / 10, m2: Math.round(Math.max(6, a * r(.4, 1)) * 10) / 10, s1: 0, s2: 0 }; const sol = M.solve(p, 40); let last = 0; S.target = { p, sol, earth: M.earth(sol, 400), noise: Array.from({ length: 1401 }, () => last = .5 * last + (Math.random() + Math.random() + Math.random() - 1.5)) };
  S.event = -1; S.p = { m1: 30, m2: 30, s1: 0, s2: 0 }; S.mpc = 400; $("#answer").textContent = ""; S.pic = null; solve(true); }
function score() { S.long = M.solve(S.p, 40); S.fit = M.match(S.long, S.earth, S.target.sol, S.target.earth); $("#match").textContent = dec((100 * S.fit).toFixed(1) + "%"); }
function check() { const t = S.target, c = t.sol.chirp, mine = S.sol.chirp; $("#answer").textContent = S.fit > .97 ? tr("Yes, that fits! The real holes had {0} and {1} Suns. The “chirp mass”, which the wave shows best, is {2}. Yours is {3}.", t.sol.p.m1, t.sol.p.m2, num(c, 4), num(mine, 4)) + (Math.abs(S.sol.p.m1 - t.sol.p.m1) > 4 ? " " + tr("Different pairs can sound almost the same. Real scientists have this problem too.") : "") : tr(mine < c * .97 ? "Not yet. The signal is lower and shorter than yours. Try heavier holes." : mine > c * 1.03 ? "Not yet. The signal is higher and longer than yours. Try lighter holes." : "Not yet. You are very close. Change one mass a little."); }

/* ---------- words and controls ---------- */
let quiet; function say(words, ...args) { const el = $("#say"), t = tr(words, ...args); el.textContent = t; el.classList.add("on"); clearTimeout(quiet); quiet = setTimeout(() => el.classList.remove("on"), 3200 + t.length * 42); }
const once = (id, list) => { if (!S.told[id]) { S.told[id] = true; say(...[].concat(list[S.level])); } };
function story() { const s = S.sol, u = S.t; if (S.paused || S.tab === "mystery") return; if (u > s.tStart + 60 && u < s.tStart + 400) once("start", ["Two dark holes bend the starlight behind them. The coloured spiral is the wave they send out.", "Each round sends out two wave crests. Orange stretches space, blue squeezes it.", "The sheet is h₊ in the orbital plane at retarded time, drawn without its full 1/r fall-off."]);
  if (u > -120 && u < -30) once("close", ["They speed up. The end comes very fast now.", "The closer they are, the more energy they lose, and the faster it goes.", "Adiabatic inspiral ends near the last stable orbit; what follows is a plunge."]);
  if (u > 0 && u < 30) once("crash", [["Crash! {0} Suns of mass just became pure waves.", num(s.lost * s.m)], ["The loudest moment: {0} watts, and no light at all.", num(s.power(0) * S.earth.watts)], ["Peak of |h₂₂|. In total {0}% of the mass is radiated.", num(100 * s.lost)]]);
  if (u > 45) once("ring", ["Now there is only one hole. It shook for a moment, like a bell, and became calm.", "The new hole rings with one clear tone, set only by its mass and spin.", "Quasinormal ringing, l = m = 2, n = 0. Its tone and decay together test that the remnant is a Kerr hole."]); }
$("#chart").addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || S.tab === "mystery" && S.target) return; S.t = clamp(S.t + d * (S.sol.tEnd - S.sol.tStart) * (e.shiftKey ? .05 : .005), S.sol.tStart, S.sol.tEnd); S.paused = true; S.told = {}; paint(); say("{0} from the crash.", time((S.t < 0 ? -1 : 1) * Math.abs(S.t) * S.earth.second)); e.preventDefault(); e.stopPropagation(); });
const pressed = (list, f) => list.forEach(b => b.setAttribute("aria-pressed", f(b)));
function tab(id) { S.tab = id; $$("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === id)); $$(".body").forEach(b => b.hidden = b.dataset.body !== id); if (id === "mystery") { $("#here").append($("#masses")); if (!S.target) mystery(); } else { $("#event").after($("#masses")); } paint(); chart(); }
function paint() { S.dirty = true; const s = S.sol, e = EVENTS[S.event]; pressed($$("#levels button"), b => +b.dataset.i === S.level); pressed($$("#events button"), b => +b.dataset.i === S.event); $("#about").textContent = tr(TEXT.about[S.level]); $("#soundText").textContent = tr(TEXT.sound[S.level]); $("#mysteryText").textContent = tr(TEXT.mystery[S.level]);
  $("#event").textContent = e ? tr(e.text) + " " + tr("Measured: {0} Suns left after the crash. This program: {1}.", e.left, num(s.m * s.mass, 4)) : tr("Your own pair. Move the sliders and see what changes.");
  for (const k of ["m1", "m2", "s1", "s2"]) { $("#" + k).value = S.p[k]; $(`#${k}Value`).textContent = k[0] === "m" ? tr("{0} Suns", S.p[k].toFixed(1)) : (S.p[k] > 0 ? "+" : "") + dec(S.p[k].toFixed(2)); } $("#far").value = Math.log10(S.mpc); $("#farValue").textContent = tr("{0} billion light years", num(S.mpc * 3.2616 / 1000));
  const d = s.at(0).amp * S.earth.strain * 4000 / 2; $("#arm").textContent = tr("LIGO's arms are 4 km long. This crash changes each one by at most {0} m. That is about {1} times smaller than a proton.", num(d), num(1.7e-15 / d, 2)); $("#pause").textContent = tr(S.paused ? "Play" : "Pause"); dials(); chart(); ring(); }
const button = (box, text, data, f) => { const b = document.createElement("button"); b.textContent = tr(text); Object.assign(b.dataset, data); b.onclick = f; $(box).append(b); };
LEVELS.forEach((n, i) => button("#levels", n, { i }, () => { S.level = i; paint(); })); EVENTS.forEach((e, i) => button("#events", e.id, { i }, () => choose(i)));
[["From the side", 1.38, 30], ["From above", .12, 40], ["Close", 1.2, 19]].forEach(([n, th, R]) => button("#views", n, {}, () => S.goal = { th, R }));
$$("#tabs button").forEach(b => b.onclick = () => tab(b.dataset.tab));
for (const k of ["m1", "m2", "s1", "s2"]) $("#" + k).addEventListener("input", e => { S.p = { ...S.p, [k]: +e.target.value }; S.event = -1; solve(); }); $("#far").addEventListener("input", e => { S.mpc = 10 ** e.target.value; S.event = -1; S.earth = M.earth(S.sol, S.mpc); if (S.target) score(); paint(); });
$("#waves").oninput = $("#grid").oninput = paint; $("#rate").oninput = e => S.rate = 2 ** e.target.value; $("#again").onclick = () => { S.t = S.sol.tStart; S.told = {}; S.paused = false; paint(); };
$("#pause").onclick = () => { if (S.paused && S.t >= S.sol.tEnd) S.t = S.sol.tStart, S.told = {}; S.paused = !S.paused; paint(); };
$("#real").onclick = () => play(1); $("#high").onclick = () => play(4); $("#check").onclick = check; $("#fresh").onclick = mystery; $("#hide").onclick = e => { e.target.textContent = document.body.classList.toggle("clean") ? tr("Show panels") : tr("Hide panels"); S.dirty = true; };
$("#shot").onclick = () => { const k = view.scale; view.scale = 1; view.draw(frame(true), 8); view.canvas.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "two-black-holes.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }); view.scale = k; S.dirty = true; };
const cv = $("#view"), fingers = new Map(), zoom = q => { S.goal = null; S.R = clamp(S.R * Math.exp(q), 17, 90); S.dirty = true; };
cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); S.goal = null; });
cv.addEventListener("pointermove", e => { const a = fingers.get(e.pointerId); if (!a) return; const b = [e.clientX, e.clientY]; if (fingers.size === 1) { S.ph -= (b[0] - a[0]) * .005; S.th = clamp(S.th - (b[1] - a[1]) * .005, .05, Math.PI - .05); S.dirty = true; } else { const o = [...fingers].find(([i]) => i !== e.pointerId)[1], d = p => Math.hypot(p[0] - o[0], p[1] - o[1]); zoom(-(d(b) - d(a)) * .005); } fingers.set(e.pointerId, b); });
for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, e => fingers.delete(e.pointerId)); cv.addEventListener("wheel", e => { e.preventDefault(); zoom(clamp(e.deltaY, -60, 60) * .002); }, { passive: false });
const keys = new Set(); addEventListener("keydown", e => { if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName) && e.target.type !== "checkbox") return; const k = e.key.toLowerCase(); if (k.startsWith("arrow") || "wasd".includes(k) && k.length === 1) { keys.add(k); e.preventDefault(); } if (k === " " && e.target.tagName !== "BUTTON") { $("#pause").click(); e.preventDefault(); } }); addEventListener("keyup", e => keys.delete(e.key.toLowerCase())); addEventListener("blur", () => keys.clear());

/* ---------- the loop ---------- */
let last = 0, ui = 0; function resize() { const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); S.dirty = true; } addEventListener("resize", resize);
cv.addEventListener("webglcontextlost", e => { e.preventDefault(); $("#fail").hidden = false; $("#fail").textContent = tr("The graphics chip stopped the live view. Reload the page to start again."); });
function tick(now) { requestAnimationFrame(tick); const real = (now - last) / 1000, dt = Math.min(real, .1); last = now; const f = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0), k1 = f("s", "w"), k2 = f("d", "a") + f("arrowright", "arrowleft"), k3 = f("arrowdown", "arrowup");
  if (k1) zoom(k1 * dt); if (k2 || k3) { S.ph += k2 * dt * .8; S.th = clamp(S.th + k3 * dt * .8, .05, Math.PI - .05); S.dirty = true; }
  if (S.goal) { const e = BH.calm ? 1 : 1 - Math.exp(-dt * 2.2); S.th += (S.goal.th - S.th) * e; S.R += (S.goal.R - S.R) * e; S.dirty = true; if (Math.abs(S.goal.R - S.R) < .02) S.goal = null; }
  S.slow = S.rate * clamp(Math.abs(S.t + 12) / 260, .13, 1); if (!S.paused) { S.t += S.slow * dt; S.dirty = true; if (S.t > S.sol.tEnd) { S.t = S.sol.tEnd; S.paused = true; paint(); } story(); }
  if (S.dirty) { view.draw(frame()); S.dirty = false; BH.speed.drawn(view, real); }
  if (now - ui > 60) { ui = now; dials(); chart(); ring(); } }
/* the view in words, for people who can't see it */
BH.describe = () => { const s = S.sol, o = s.at(S.t), u = P.units(s.m), low = S.th < .6 || S.th > 2.5; if (S.t > s.tTouch) say(S.t > 45 ? "One black hole is left: a calm, round, black disk with bent starlight around it. The waves have gone." : "The two holes have just become one. It still shakes a little, and the last big waves run outwards.");
  else say(low ? "You look from above. Two black disks circle each other, {0} km apart, {1} rounds each second. Orange and blue waves run outwards like a spiral." : "You look from the side. Two black disks circle each other, {0} km apart, {1} rounds each second. Each one bends the starlight behind it.", num(o.gap * u.metres / 1000), num(o.w / TAU / u.seconds)); };
BH.remember = () => { try { sessionStorage.setItem("bh-two", JSON.stringify([S.level, S.event, S.tab, S.p, S.mpc])); } catch {} return ""; };
let kept = null; try { kept = JSON.parse(sessionStorage.getItem("bh-two")); sessionStorage.removeItem("bh-two"); } catch {}
const asked = new URLSearchParams(location.hash.slice(1)), given = (k, a, b, d) => asked.has(k) && isFinite(asked.get(k)) ? clamp(+asked.get(k), a, b) : d;
resize(); choose(0); if (!kept && asked.has("m1")) { S.p = { m1: given("m1", 3, 120, 30), m2: given("m2", 2.6, 120, 30), s1: given("s1", -.9, .9, 0), s2: given("s2", -.9, .9, 0) }; S.event = -1; solve(true); } if (kept) { S.level = kept[0]; if (kept[2] !== "mystery") { S.event = kept[1]; S.p = kept[3]; S.mpc = kept[4]; solve(true); } } tab(kept ? kept[2] : "crash"); if (BH.focusLang) BH.focusLang(); Object.assign(BH, { choose, mystery, tab, samples, frame2: frame, view2: view, solve, score }); requestAnimationFrame(t => { last = t; tick(t); });
})();
