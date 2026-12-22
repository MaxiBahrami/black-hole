/* The explorer: where you are, how you move, the lab, the map and the lessons. */
(function () {
"use strict";
const BH = window.BH, P = BH.physics, tr = BH.tr, dec = BH.dec, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = 2 * Math.PI, INK = "#f3ede4", SOFT = "#b9b0a4", AMBER = "#d98226", BLUE = "#3f8fe0";
const COLOURS = ["#59ffbf", "#ff80bf", "#8cbfff", "#ffd966"];

let view; try { view = new BH.Renderer($("#view")); }
catch (e) { $("#fail").hidden = false; $("#fail").textContent = tr("The live view cannot start here. {0} Try a newer Chrome, Edge, Firefox or Safari on a computer.", tr(e.message)); throw e; }

const S = BH.state = { idea: "still", k: null, level: 0, suns: 4.3e6, mode: "hover", r: 60, th: 1.36, ph: 0, l: 20, b: 2, yaw: 0, pitch: 0, t: 0, tau: 0,
  goal: null, pace: 1.1, paused: false, rate: 4, s: null, pt: 0, x: null, u: null, swept: 0, told: {}, probes: [null, null, null, null], count: 0, fan: null, kind: "light", speed: .4,
  mapR: 26, chart: "clock", tab: "travel", fade: 1, white: 0, ended: false, dirty: true, knobs: { a: .9, q: .8, qn: 1.04, b: 2 }, done: new Set(JSON.parse(localStorage.getItem("bh-missions") || "[]")) };
const idea = () => BH.IDEAS[S.idea], worm = () => !!idea().wormhole, newton = () => !!idea().newton;
const dir = () => $("#against").checked && S.k.a > 0 ? -1 : 1;
const nearest = () => worm() ? -60 : newton() ? 2.03 : S.rh ? S.rh * 1.012 : .3;

/* ---------- choosing an idea ---------- */
function setIdea(id, keep) {
  S.idea = id; const I = idea(); S.k = { ...I.k }; const n = id === "naked" ? "qn" : I.knob;
  if (n) { const v = S.knobs[n]; if (n === "a") S.k.a = v; else if (n[0] === "q") S.k.q = v; else S.b = v; }
  S.rh = I.wormhole ? 0 : P.horizon(S.k); S.rin = P.innerHorizon(S.k);
  const plain = I.wormhole || I.newton; S.rph = plain ? 0 : P.photonOrbit(S.k); S.rphBack = plain ? 0 : P.photonOrbit(S.k, -1); S.isco = plain ? 0 : P.isco(S.k); S.iscoBack = plain ? 0 : P.isco(S.k, -1);
  S.cut = .07; if (S.rph && S.k.a) { const g = P.plane(S.rph, S.k), w = P.orbitRate(S.rph, S.k), b = -(g.tp + w * g.pp) / (g.tt + w * g.tp); S.cut *= Math.max(1 - S.k.a / (S.rh ** 2 + S.k.a ** 2) * b, .01); }
  S.fan = null; bend = null; clearProbes(); if (!keep) { S.told = {}; } hoverHere(); if (I.wormhole) { S.l = clamp(S.r, 6, 18); S.mapR = 32; } else S.r = Math.max(S.r, nearest());
  S.goal = null; closeCard(); paint(); }
function hoverHere() {
  if (S.x && S.mode !== "hover" && !worm()) { const r = P.radius(S.x, S.k.a); S.r = clamp(r, nearest(), 300); S.th = clamp(Math.acos(clamp(S.x[2] / r, -1, 1)), .03, Math.PI - .03); S.ph = Math.atan2(S.x[1], S.x[0]); }
  S.mode = "hover"; S.goal = null; S.ended = false; S.fade = 1; S.white = 0; S.swept = 0; }

/* ---------- moving ---------- */
const squeeze = r => Math.log(r - S.rh * .995), unsqueeze = q => Math.exp(q) + S.rh * .995;
function goTo(place) {
  closeCard(); hoverHere(); S.told = {}; const r = { far: 60, disk: 17, pole: 22, isco: (dir() > 0 ? S.isco : S.iscoBack) * 1.03, light: S.rph * 1.002, ergo: 0, edge: nearest() * 1.004 }, a = S.k.a;
  if (worm()) { S.goal = { l: { far: 45, disk: 14, pole: 14, edge: .4 }[place] ?? 10, th: place === "pole" ? .06 : 1.36, yaw: 0, pitch: 0 }; S.pace = 1.4; return; }
  r.ergo = S.rh + .45 * (P.ergosphere(S.k, Math.PI / 2) - S.rh);
  const th = { far: 1.4, disk: 1.32, pole: .05, isco: a ? 1.553 : 1.36, light: 1.36, ergo: 1.553, edge: 1.3 }[place];
  S.goal = { r: Math.max(r[place] || 6, nearest()), th, yaw: place === "edge" ? Math.PI : place === "light" ? 1.45 : 0, pitch: 0 }; S.pace = 1.1; S.paused = false; paint(); }
function aimAt(g) { closeCard(); hoverHere(); S.told = {}; S.goal = { ...g, r: g.r && Math.max(g.r, nearest()) }; S.pace = 1.4; S.paused = false; paint(); }   // used by the guided tours
function inside() { hoverHere(); S.x = P.place(6, 1.3, S.ph, S.k); load(P.launch(S.x, [0, 0, 0], 0, S.k)); for (let i = 0; i < 9000 && P.radius(S.s.slice(1, 4), S.k.a) > S.rh * .98; i++) S.s = P.step(S.s, S.pt, S.k, .01); S.x = S.s.slice(1, 4); S.r = P.radius(S.x, S.k.a); S.yaw = S.pitch = 0; S.told = {}; S.paused = false; S.mode = "fall"; paint(); }   // the same fall, but starting just inside the edge
function fall() {
  if (S.mode === "fall") return; closeCard(); S.told = {}; S.goal = null; S.paused = false;
  if (worm()) { S.mode = "fall"; S.v = -Math.sign(S.l || 1) * .5; paint(); return; }
  if (newton()) { const x = P.place(S.r, S.th, S.ph, S.k); S.s = S.mode === "orbit" ? S.s : [0, ...x, 0, 0, 0]; }
  else load(P.launch(S.x, [0, 0, 0], 0, S.k));
  S.mode = "fall"; S.tau0 = S.tau; tell("start"); paint(); }
const load = o => { S.s = o.s; S.pt = o.pt; S.E = o.E; S.L = o.L; S.swept = 0; S.rlo = S.rhi = S.r; };
function orbit() {
  if (worm()) return say("Nothing pulls you here, so there is nothing to orbit."); hoverHere(); closeCard(); S.goal = null; S.paused = false; const x = P.place(S.r, S.th, S.ph, S.k), d = dir();
  if (newton()) { const v = 1 / Math.sqrt(S.r); S.s = [0, ...x, -v * Math.sin(S.ph), v * Math.cos(S.ph), 0]; S.swept = 0; S.rlo = S.rhi = S.r; }
  else { const c = P.circular(S.r, S.k, d); if (!c) return say(["Nothing can orbit this close. Even light falls in.", "No circular orbit for matter exists here. Move further out.", "Circular geodesics here are spacelike. Move outside the photon orbit."][S.level]);
    const y = [Math.sqrt(S.r * S.r + S.k.a ** 2), 0, 0], g = P.metric(y, S.k), gam = -P.dot(g, P.hover(y, S.k), [c.ut, 0, c.ut * c.w * y[0], 0]);
    load(P.launch(x, [0, 0, d], Math.sqrt(Math.max(1 - 1 / (gam * gam), 0)), S.k)); }
  S.mode = "orbit"; S.orbitDir = d;
  if (!newton() && S.r < (d > 0 ? S.isco : S.iscoBack) * .999) say(["You are inside the last safe orbit. One small push and you fall.", "Unstable orbit: it will not last.", "V″ < 0 here. Rounding errors alone will end this orbit."][S.level]); paint(); }

function move(dt) {
  const keys = S.keys, h = S.mode === "hover"; let dt0 = 0; S.slow = S.rate;
  if (keys.size && S.shift) { S.dirty = true; const f = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0); if (S.goal) delete S.goal.yaw, delete S.goal.pitch; S.yaw += f("arrowleft", "arrowright") * dt * .9; S.pitch = clamp(S.pitch + f("arrowdown", "arrowup") * dt * -.9, -1.5, 1.5); }
  else if (keys.size) { S.dirty = true; const f = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0), f1 = f("s", "w") + f("arrowdown", "arrowup"), f2 = f("d", "a") + f("arrowright", "arrowleft"), f3 = f("e", "q");
    if (h) { S.goal = null; nudge(f1 * dt * 1.1); S.ph += f2 * dt * .5; S.th = clamp(S.th + f3 * dt * .5, .03, Math.PI - .03); } }
  if (S.goal && h) { S.dirty = true; const g = S.goal, e = BH.calm ? 1 : 1 - Math.exp(-dt * S.pace); let left = 0; const ease = (a, b) => { left += Math.abs(b - a); return a + (b - a) * e; };
    if (g.r) S.r = unsqueeze(ease(squeeze(S.r), squeeze(g.r))); if (g.l !== undefined) S.l = ease(S.l, g.l);
    if (g.th) S.th = ease(S.th, g.th); if (g.yaw !== undefined) S.yaw = ease(S.yaw, g.yaw); if (g.pitch !== undefined) S.pitch = ease(S.pitch, g.pitch);
    if (left < .002 || S.then && left < .02) { S.goal = null; if (S.then) { const f = S.then; S.then = null; f(); } } }
  if (S.paused || S.ended) dt = 0; if (dt) S.dirty = true;
  if (worm()) { if (S.mode === "fall") { const R = Math.hypot(S.l, S.b); S.slow = Math.min(S.rate, .5 * R); const was = S.l; S.l += S.v * S.slow * dt; S.tau += S.slow * dt; S.t += S.slow * dt; if (was * S.l < 0) say(["You are in another place now. Look at the sky.", "You passed the throat. This is the other side.", "l changed sign: second asymptotically flat region."][S.level]);
      if (Math.abs(S.l) > 45) hoverHere(), paint(); } else S.t += dt * S.rate; S.probes.forEach(p => p && p.run(S.t + .6));
    S.x = P.place(1, S.th, S.ph, { a: 0 }); S.u = [1, 0, 0, 0]; S.lapse = 1; S.r = Math.hypot(S.l, S.b); return; }
  if (h) { S.x = P.place(S.r, S.th, S.ph, S.k); S.u = P.hover(S.x, S.k); S.lapse = 1 / S.u[0]; dt0 = dt * S.rate; const rho2 = S.x[0] ** 2 + S.x[1] ** 2; S.w = (S.x[0] * S.u[2] - S.x[1] * S.u[1]) / rho2 / S.u[0]; S.ph += S.w * dt0; S.t += dt0; S.tau += dt0 * S.lapse; }
  else {
    const r0 = P.radius(S.s.slice(1, 4), S.k.a); if (S.mode === "fall") S.slow = Math.min(S.rate, (S.touring ? .05 + .4 * Math.min(1, Math.max(0, r0 / (S.rh || 1) - 1)) : .2) * r0); let todo = S.slow * dt; const nk = newton();
    for (let i = 0; i < 400 && todo > 0; i++) { const r = P.radius(S.s.slice(1, 4), S.k.a), v = nk ? null : P.flow(S.s, S.pt, S.k), q = nk ? Math.hypot(S.s[4], S.s[5], S.s[6]) : Math.hypot(v[1], v[2], v[3]), step = Math.min(todo, .02 * r / Math.max(q, .1)), was = S.s;
      S.s = nk ? P.newtonStep(S.s, step) : P.step(S.s, S.pt, S.k, step); todo -= step; S.tau += step; S.t += S.s[0] - was[0];
      S.swept += Math.atan2(was[1] * S.s[2] - was[2] * S.s[1], was[1] * S.s[1] + was[2] * S.s[2]); if (events(r, P.radius(S.s.slice(1, 4), S.k.a))) break; }
    S.x = S.s.slice(1, 4); S.r = P.radius(S.x, S.k.a); S.rlo = Math.min(S.rlo, S.r); S.rhi = Math.max(S.rhi, S.r);
    if (nk) { S.u = [1, 0, 0, 0]; S.lapse = 1; } else { S.u = P.normal(P.metric(S.x, S.k), P.flow(S.s, S.pt, S.k).slice(0, 4)); S.lapse = 1; } }
  S.probes.forEach(p => p && p.run(S.t + .6)); }
function nudge(q) { if (worm()) S.l = clamp(S.l + q * Math.hypot(S.l, S.b), -60, 60); else S.r = clamp(unsqueeze(squeeze(S.r) + q), nearest(), 200); S.dirty = true; }
function events(r0, r1) {                         // things that happen while you fall
  const pass = at => at && r0 > at && r1 <= at;
  if (newton()) { if (r1 <= 2.02) { end("star"); return true; } return false; }
  if (S.mode === "fall") { if (pass(S.isco)) tell("isco"); if (pass(S.rph)) tell("light"); }
  if (S.rh && pass(S.rh)) { if (idea().fire) { S.white = BH.calm ? 0 : 1; end("fire"); win("cross"); return true; } S.mode = "fall"; tell("cross"); win("cross"); paint(); }
  if (S.rh && pass(S.rh * .5)) tell("half");
  if (S.rin > .05 && r1 < S.rin * 1.03) { end("inner"); return true; }
  if (r1 < .06) { end("centre"); return true; } return false; }

/* ---------- things you throw ---------- */
class Probe {
  constructor(slot, kind, x, dir, v, u0) {
    const light = kind === "light"; Object.assign(this, { slot, kind, light, newton: newton(), n: ++S.count, v: light ? 1 : v, idea: S.idea, k: { ...S.k }, r0: P.radius(x, S.k.a), state: "flying", turn: 0, swept: 0, tau: 0, trail: [], next: Math.ceil(S.t * 4) });
    if (this.newton) { const f = P.tetrad(x, [1, 0, 0, 0], S.k).flat, m = Math.hypot(...dir) || 1, w = [0, 1, 2].map(i => this.v * (dir[0] * f[0][i] + dir[1] * f[1][i] + dir[2] * f[2][i]) / m);
      this.s = [S.t, ...x, ...w]; this.E = light ? 1 : v * v / 2 - 1 / this.r0; this.L = x[0] * w[1] - x[1] * w[0]; }
    else { const o = P.launch(x, dir, v, S.k, light, u0); this.s = o.s; this.s[0] = S.t; this.pt = o.pt; this.E = o.E; this.L = o.L; }
    this.rmin = this.rmax = this.r0; this.trail.push([S.t, ...x]); view.track.fill(0, slot * 2 * 2048, (slot * 2 + 2) * 2048); }
  speed(s) { return this.newton ? [1, s[4], s[5], s[6]] : P.flow(s, this.pt, this.k); }
  run(to) {
    for (let i = 0; i < 4000 && this.state === "flying" && this.s[0] < to; i++) {
      const a = this.s, r = P.radius(a.slice(1, 4), this.k.a), v = this.speed(a), q = Math.hypot(v[1], v[2], v[3]), h = Math.min(.03 * r / Math.max(q, 1e-3), .25 / Math.max(v[0], .2), this.light ? 1e9 : .5);
      const b = this.s = this.newton ? (this.light ? a.map((c, j) => c + h * v[j] || 0).slice(0, 4).concat(a.slice(4)) : P.newtonStep(a, h)) : P.step(a, this.pt, this.k, h); this.tau += h;
      const w = this.speed(b), r1 = P.radius(b.slice(1, 4), this.k.a), m = Math.hypot(w[1], w[2], w[3]); this.turn += Math.acos(clamp((v[1] * w[1] + v[2] * w[2] + v[3] * w[3]) / (q * m || 1), -1, 1));
      this.swept += Math.atan2(a[1] * b[2] - a[2] * b[1], a[1] * b[1] + a[2] * b[2]); this.rmin = Math.min(this.rmin, r1); this.rmax = Math.max(this.rmax, r1);
      while (this.next / 4 <= b[0]) { const f = clamp((this.next / 4 - a[0]) / (b[0] - a[0] || 1), 0, 1), at = [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * f); this.write(at, w); if (this.next % 2 === 0 && this.trail.length < 6000) this.trail.push([this.next / 4, ...at]); this.next++; }
      if (this.newton ? r1 < 2 : S.rh && r1 < S.rh && !this.caught) { this.caught = true; if (this.light) win("caught"); }
      if (r1 < (this.newton ? 2 : S.rin > .05 ? S.rin * 1.02 : .05) || !isFinite(r1)) { this.state = "gone"; if (!S.rh) this.caught = true; }
      else if (r1 > 150 && r1 > r) { this.state = "away"; if (this.light && this.turn > Math.PI / 2 && this.rmin < 8) win("bent"); if (this.light && S.idea === "still") { const b0 = Math.abs(this.L / this.E); if (Math.abs(this.s[3]) < 30 && b0 > 5.19 && b0 < 5.248) win("limit"); } }
      if (!this.light && S.idea === "naked" && this.rmin < 1.2 && r1 > this.rmin * 1.6) win("bounce"); }
    while (this.next / 4 <= to) this.write(null); }
  write(at, w) { const i = (this.next % 512 + 512) % 512 * 4, a = this.slot * 2 * 2048 + i, t = view.track; if (!at) { t.fill(0, a, a + 4); this.next++; return; }
    t.set([...at, this.light ? 2 : 1], a); t.set(w.slice(0, 4), a + 2048); }
  result() { if (this.caught) return tr(this.newton ? "hit r = 2" : S.rh ? "caught" : "at the centre"); const d = Math.round(this.turn * 180 / Math.PI) + "°"; if (this.state === "away") return this.light ? tr("escaped, turned {0}", d) : tr("escaped");
    const n = Math.abs(this.swept) / TAU; return n > 1 && !this.light ? tr("orbiting, {0} rounds", n.toFixed(1)) : tr("flying"); }
}
/* the same, for the wormhole: nothing pulls, but the tunnel bends the way */
class Traveller {
  constructor(slot, kind, n, l, dir, v) { const light = kind === "light", V = light ? 1 : Math.max(v, .02), o = P.tunnel.launch(l, n, dir, V, S.b); o.s[0] = S.t; Object.assign(this, { slot, kind, light, o, n: ++S.count, v: V, idea: S.idea, k: { M: 0, a: 0, q: 0 }, b: S.b, E: light ? 1 : 1 / Math.sqrt(1 - V * V), L: o.L / (light ? 1 : Math.sqrt(1 - V * V)), aim: o.L / V < 1e-6 ? 0 : o.L / V, l, state: "flying", rmin: Math.hypot(l, S.b), swept: 0, trail: [], next: Math.ceil(S.t * 4) }); this.keep(o.s); const R = Math.hypot(l, S.b); this.d0 = [o.s[2], o.L / R];
    view.track.fill(0, slot * 2 * 2048, (slot * 2 + 2) * 2048); }
  keep(s) { this.trail.push([s[0], ...P.tunnel.place(this.o, s), s[1]]); }
  run(to) { const o = this.o; for (let i = 0; i < 4000 && this.state === "flying" && o.s[0] < to; i++) { const a = o.s, R = Math.hypot(a[1], o.b), h = Math.min(.03 * R / o.v, .25); o.s = P.tunnel.step(o, h); const b = o.s; this.l = b[1]; this.swept = b[3]; this.rmin = Math.min(this.rmin, Math.hypot(b[1], o.b)); if (a[1] * b[1] <= 0 && a[1]) { this.through = true; win("through"); }
      while (this.next / 4 <= b[0]) { const f = clamp((this.next / 4 - a[0]) / (b[0] - a[0] || 1), 0, 1), s = a.map((c, j) => c + (b[j] - c) * f); this.write(s); if (this.next % 2 === 0 && this.trail.length < 6000) this.keep(s); this.next++; }
      if (Math.abs(b[1]) > 150 && b[1] * b[2] > 0) { this.state = "away"; if (this.light && !this.through && this.away() > Math.PI / 2) win("swing"); } }
    while (this.next / 4 <= to) this.write(null); }
  away() { const s = this.o.s, R = Math.hypot(s[1], this.o.b), c = Math.cos(s[3]), q = Math.sin(s[3]), at = (n, m) => (s[2] * c - this.o.L / R * q) * n + (s[2] * q + this.o.L / R * c) * m; return Math.acos(clamp((at(1, 0) * this.d0[0] + at(0, 1) * this.d0[1]) / this.o.v ** 2, -1, 1)); }   // how far the way has turned
  write(s) { const i = (this.next % 512 + 512) % 512 * 4, a = this.slot * 2 * 2048 + i, t = view.track; if (!s) { t.fill(0, a, a + 4); this.next++; return; }
    const o = this.o, R = Math.hypot(s[1], o.b), c = Math.cos(s[3]), q = Math.sin(s[3]), w = this.light ? 0 : this.E; t.set([...o.n.map((v, j) => (c * v + q * o.m[j]) * (s[1] + 200)), this.light ? 2 : 1], a); t.set([w * s[2], ...o.n.map((v, j) => w * o.L / R * (c * o.m[j] - q * v))], a + 2048); }
  result() { if (this.through) return tr("went through"); return this.state === "away" ? this.light ? tr("missed, turned {0}", Math.round(this.away() * 180 / Math.PI) + "°") : tr("missed the tunnel") : tr("flying"); }
}
function launch(x, d, v, kind, u0) {
  const slot = S.probes.findIndex(p => !p), i = slot >= 0 ? slot : S.probes.reduce((b, p, j) => p.n < S.probes[b].n ? j : b, 0);
  const T = worm() && P.tetrad(S.x, S.u, S.k).flat, p = S.probes[i] = worm() ? new Traveller(i, kind, x, S.l, [0, 1, 2].map(j => d[0] * T[0][j] + d[1] * T[1][j] + d[2] * T[2][j]), v) : new Probe(i, kind, x, d, v, u0); S.paused = false; S.dirty = true;
  if (!p.light && !p.newton && p.E < 0) win("penrose"); if (S.chart === "barrier") chart(); paint(); return p; }
function clearProbes() { S.probes.fill(null); S.fan = null; view.track.fill(0); S.dirty = true; }
function fanOfLight() {
  if (S.fan) { S.fan = null; return; } S.fan = []; if (worm()) { const far = 40, side = S.l < 0 ? -1 : 1, n = [Math.cos(S.ph), Math.sin(S.ph), 0], e = [-n[1], n[0], 0];
    for (let i = -12; i <= 12; i++) { const a = Math.asin((i || .01) * .75 / Math.hypot(far, S.b)), o = P.tunnel.launch(side * far, n, n.map((v, j) => -side * v * Math.cos(a) + e[j] * Math.sin(a)), 1, S.b), path = []; for (let j = 0; j < 900 && (Math.abs(o.s[1]) <= far * 1.01); j++) { path.push([...P.tunnel.place(o), o.s[1]]); o.s = P.tunnel.step(o, .05 * Math.hypot(o.s[1], S.b)); } S.fan.push({ lost: o.s[1] * side < 0, path }); } return; }
  const c = Math.cos(S.ph), s = Math.sin(S.ph), R0 = 40;
  for (let i = -24; i <= 24; i++) { const b = i * .5, x = [R0 * c - b * s, R0 * s + b * c, 0], path = [x]; let lost = false;
    if (newton()) { const m = Math.sqrt(Math.max(4 - b * b, 0)); lost = Math.abs(b) < 2; path.push(lost ? [m * c - b * s, m * s + b * c] : [-R0 * c - b * s, -R0 * s + b * c]); }
    else { const n = Math.hypot(...x), a = Math.atan2(b, R0), o = P.launch(x, [-Math.cos(a), 0, -Math.sin(a)], 1, S.k, true); let q = o.s;
      for (let j = 0; j < 900; j++) { const r = P.radius(q.slice(1, 4), S.k.a), v = P.flow(q, o.pt, S.k); if (r < Math.max(S.rh, .05)) { lost = true; break; } if (r > n * 1.05) break; q = P.step(q, o.pt, S.k, .06 * r / Math.hypot(v[1], v[2])); path.push([q[1], q[2]]); } }
    S.fan.push({ lost, path }); } }

/* ---------- what the picture needs ---------- */
function look() {                                 // right, up, forward in the axes [out, down, along]
  const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), tilt = S.pitch - (S.touring && innerWidth < 761 ? .33 : 0), cp = Math.cos(tilt), sp = Math.sin(tilt), f = [-cp * cy, -sp, cp * sy], u = [sp * cy, -cp, -sp * sy]; return { f, u, r: [sy, 0, cy] }; }
function frame(fine) {
  const T = P.tetrad(S.x, S.u, S.k), L = look(); let cam = [...L.r, ...L.u, ...L.f];
  if (worm()) cam = [L.r, L.u, L.f].flatMap(v => [0, 1, 2].map(i => v[0] * T.flat[0][i] + v[1] * T.flat[1][i] + v[2] * T.flat[2][i]));
  const inner = newton() ? 2.4 : Math.max(S.isco, .6), shells = $("#shells").checked, portrait = innerWidth < innerHeight ? 1.5 : 1, expo = Math.pow(clamp(S.lapse, .02, 1), 3.2);
  return { tan: .5 * portrait, time: S.t, k: S.k, rh: S.rh, lost: S.rh + Math.min(.03 * S.rh, S.rph ? .5 * (S.rph - S.rh) : .01), far: Math.max(70, S.r * 1.6), eps: fine ? .06 : .1, steps: worm() ? 420 : fine ? 460 : 230, gain: 2 ** +$("#gain").value * expo * 1.15, probes: S.probes.reduce((n, p, i) => p ? i + 1 : n, 0),
    sky: $("#grid").checked ? 1 : 0, wormhole: worm(), doppler: $("#colour").checked && !newton(), shells, cut: S.cut, inside: S.rh > 0 && S.r < S.rh && !newton(), turn: S.rh ? S.k.a / (S.rh ** 2 + S.k.a ** 2) : 0, clouds: !BH.calm, pos: S.x, tetrad: T.e, cam,
    disk: [inner, Math.max(+$("#outer").value, inner * 1.3), +$("#heat").value, $("#gas").checked ? 1 : 0], marks: [S.rph, S.isco, S.k.a > 0 ? 1 : 0, shells ? 1 : 0], hole: [S.b, S.l, 0], fade: S.fade, white: S.white }; }

/* ---------- numbers people can read ---------- */
const num = (v, d = 3) => !isFinite(v) ? "–" : v === 0 ? "0" : Math.abs(v) >= 1e6 || Math.abs(v) < 1e-3 ? dec(v.toExponential(1)).replace(/e([+-])(\d+)/, (_, s, e) => "×10" + (s === "-" ? "⁻" : "") + [...e].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("")) : Math.abs(v) >= 1000 ? Math.round(v).toLocaleString(BH.lang) : dec(String(+v.toPrecision(d)));
const scale = (v, list) => { for (const [n, u] of list) if (Math.abs(v) >= n) return num(v / n) + " " + tr(u); const [n, u] = list[list.length - 1]; return num(v / n) + " " + tr(u); };
const length = m => scale(m, [[9.461e15, "light years"], [1.496e11, "AU"], [1e9, "million km"], [1e3, "km"], [1, "m"]]);
const time = s => scale(s, [[3.156e7, "years"], [86400, "days"], [3600, "h"], [60, "min"], [1, "s"], [1e-3, "ms"], [1e-6, "µs"]]);
function dials() {
  const U = P.units(S.suns), out = [], add = (l, a, b, w) => { if (S.level >= l) out.push([tr(a), b, w]); };
  if (worm()) { add(0, "Distance to the throat", length(Math.abs(S.l) * U.metres)); add(0, "Side", tr(S.l >= 0 ? "Ours" : "The other one"), S.l < 0); add(0, "Your clock runs at", dec("100%")); add(1, "l", num(S.l) + " M"); add(1, "Pull", tr("none")); add(2, "Null energy ρ + pᵣ", num(-(S.b ** 2) / (4 * Math.PI * (S.l ** 2 + S.b ** 2) ** 2)) + " M⁻²", true); }
  else { const inside = S.rh && S.r < S.rh && !newton(), hov = !inside && !newton() ? 1 / P.hover(S.x, S.k)[0] : 1, g = P.metric(S.x, S.k);
    const vel = newton() ? (S.mode === "hover" ? 0 : Math.hypot(S.s[4], S.s[5], S.s[6])) : inside ? NaN : S.mode === "hover" ? 0 : Math.sqrt(Math.max(1 - 1 / P.dot(g, S.u, P.hover(S.x, S.k)) ** 2, 0));
    const ut = S.mode === "hover" ? 1 / hov : S.u[0], pull = newton() ? 1 / S.r ** 2 : inside ? NaN : P.thrust(S.x, S.k), tide = 2 / S.r ** 3 * U.tide * 1.8;
    add(0, "Distance to the centre", length(S.r * U.metres)); if (S.rh) add(0, "Distance / edge", num(S.r / S.rh, 3) + "×", S.r < S.rh * 1.5);
    add(0, "Your clock runs at", newton() ? dec("100%") : inside ? tr("can't compare") : dec(num(100 / ut, 3) + "%"), 1 / ut < .7);
    add(0, "Your speed", isNaN(vel) ? "–" : tr("{0}% of light", num(vel * 100, 3))); add(0, "Rocket to stay here", inside ? tr("impossible") : num(pull * U.gees, 2) + " g", inside || pull * U.gees > 10);
    add(0, "Stretch, head to feet", num(tide, 2) + " g", tide > 10); add(1, "r", num(S.r, 4) + " M"); if (S.mode !== "hover" && !newton()) { add(1, "Energy E", num(S.E, 4)); add(1, "Turning L", num(S.L, 4) + " M"); add(1, "Rounds", dec((Math.abs(S.swept) / TAU).toFixed(2))); }
    if (S.k.a) add(1, "Space drags you round in", S.mode === "hover" ? time(TAU / Math.abs(S.w || 1e-9) * U.seconds) : "–");
    add(1, "Your time", time(S.tau * U.seconds)); if (!newton()) { add(1, "Edge r₊", S.rh ? num(S.rh, 4) + " M" : tr("none")); add(1, "Light circle", S.rph ? num(S.rph, 4) + (S.k.a ? " / " + num(S.rphBack, 4) : "") + " M" : tr("none")); add(1, "Last stable orbit", num(S.isco, 4) + (S.k.a ? " / " + num(S.iscoBack, 4) : "") + " M"); }
    if (!newton()) { add(2, "dt/dτ", num(ut, 4)); if (S.rin > 0) add(2, "Inner horizon r₋", num(S.rin, 4) + " M"); if (!S.k.a) add(2, "RₐᵦᵧᵟRᵃᵇᵞᵟ", num(8 * (6 * S.r ** 2 - 12 * S.k.q ** 2 * S.r + 7 * S.k.q ** 4) / S.r ** 8, 3) + " M⁻⁴");
      if (S.rh) { const f = S.k.a || S.k.q ? 4 * Math.sqrt(Math.max(1 - S.k.a ** 2 - S.k.q ** 2, 0)) / (S.rh ** 2 + S.k.a ** 2) : 1; add(2, "Hawking temperature", num(U.hawking * f, 2) + " K"); add(2, "Energy freed by orbiting gas", num(100 * (1 - (P.circular(S.isco, S.k) || { E: NaN }).E), 3) + dec("%")); } } }
  $("#dials").innerHTML = out.map(([a, b, w]) => `<dt>${a}</dt><dd${w ? ' class="warn"' : ""}>${b}</dd>`).join("");
  const sec = S.slow * U.seconds; $("#rateText").textContent = tr(S.slow < S.rate * .98 ? "1 s here = {0} there, slowed" : "1 s here = {0} there", time(sec)); }

/* ---------- map ---------- */
function crisp(c) { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
let aim = null;
function map() {
  const { g, w } = crisp($("#map")); if (!w) return; const c = w / 2, z = c / S.mapR, X = p => [c + p[0] * z, c - p[1] * z], rho = r => Math.sqrt(r * r + S.k.a ** 2) * z; g.font = "11px system-ui"; g.lineWidth = 1.2;
  const ring = (r, col, dash) => { g.beginPath(); g.setLineDash(dash || []); g.arc(c, c, r, 0, TAU); g.strokeStyle = col; g.stroke(); g.setLineDash([]); };
  if (worm()) { $("#mapName").textContent = tr("The tunnel from the side"); const Z = l => S.b * Math.asinh(l / S.b), k = c / (S.mapR * .62), far = S.mapR * 1.6, on = (x, y, l) => { const a = Math.atan2(y, x) - S.ph, R = Math.hypot(l, S.b) * k; return [c + R * Math.cos(a), c - Z(l) * k * 1.4 - R * .25 * Math.sin(a)]; }; for (const s of [-1, 1]) { g.beginPath(); for (let i = -80; i <= 80; i++) { const l = i / 80 * far; g.lineTo(c + s * Math.hypot(l, S.b) * k, c - Z(l) * k * 1.4); } g.strokeStyle = BLUE; g.lineWidth = 2; g.stroke(); }
    for (const l of [-.5, -.2, 0, .2, .5]) { const R = Math.hypot(l * S.mapR, S.b) * k; g.beginPath(); g.ellipse(c, c - Z(l * S.mapR) * k * 1.4, R, R * .25, 0, 0, TAU); g.lineWidth = 1; g.strokeStyle = l ? "#6fb1ff40" : "#ffffff88"; g.stroke(); }
    const way = (list, at) => { g.beginPath(); list.forEach(q => g.lineTo(...on(q[at], q[at + 1], q[at + 3]))); g.stroke(); };
    if (S.fan) for (const f of S.fan) { g.strokeStyle = f.lost ? "#ffb45eaa" : "#f3ede450"; way(f.path, 0); }
    S.probes.forEach((p, i) => { if (!p) return; const n = p.trail.findIndex(q => q[0] > S.t), t = n < 0 ? p.trail : p.trail.slice(0, Math.max(n, 1)), z = t[t.length - 1], e = on(z[1], z[2], z[4]); g.strokeStyle = g.fillStyle = COLOURS[i]; g.lineWidth = 1.8; g.setLineDash(p.light ? [5, 3] : []); way(t, 1); g.setLineDash([]); g.beginPath(); g.arc(...e, 3.4, 0, TAU); g.fill(); if (e[0] > 0 && e[0] < w && e[1] > 0 && e[1] < w) g.fillText(p.n, e[0] + 6, e[1] - 5); }); g.fillStyle = SOFT; g.fillText(tr("our side"), 8, 16); g.fillText(tr("the other side"), 8, w - 8); g.beginPath(); g.arc(clamp(c + Math.hypot(S.l, S.b) * k, 0, w - 6), clamp(c - Z(S.l) * k * 1.4, 6, w - 6), 5, 0, TAU); g.fillStyle = "#ffb45e"; g.fill(); return; }
  $("#mapName").textContent = tr("Map from above, {0} M", S.mapR.toFixed(0)); const d = frame().disk;
  if (d[3]) { g.beginPath(); g.arc(c, c, rho(d[1]), 0, TAU); g.arc(c, c, rho(d[0]), 0, TAU, true); g.fillStyle = "#d982261a"; g.fill(); }
  if (S.fan) for (const f of S.fan) { g.beginPath(); f.path.forEach(p => g.lineTo(...X(p))); g.strokeStyle = f.lost ? "#e0563a88" : "#f3ede470"; g.lineWidth = 1; g.stroke(); }
  if (S.isco) ring(rho(S.isco), "#59bfffaa", [4, 4]); if (S.k.a) ring(rho(P.ergosphere(S.k, Math.PI / 2)), "#bf80ff"); if (S.rph) ring(rho(S.rph), "#ffd25a", [2, 3]);
  if (S.rh) { g.beginPath(); g.arc(c, c, rho(S.rh), 0, TAU); g.fillStyle = "#000"; g.fill(); ring(rho(S.rh), idea().fire ? "#ff5a2a" : INK); if (S.level > 1 && S.rin > .05) ring(rho(S.rin), "#ffffff55"); }
  S.probes.forEach((p, i) => { if (!p) return; const n = p.trail.findIndex(q => q[0] > S.t), t = n < 0 ? p.trail : p.trail.slice(0, Math.max(n, 1)), e = X(t[t.length - 1].slice(1)); g.beginPath(); t.slice(-2500).forEach(q => g.lineTo(...X(q.slice(1)))); g.strokeStyle = COLOURS[i]; g.lineWidth = 1.6; g.setLineDash(p.light ? [5, 3] : []); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(...e, 3.2, 0, TAU); g.fillStyle = COLOURS[i]; g.fill(); if (e[0] > 0 && e[0] < w && e[1] > 0 && e[1] < w) g.fillText(p.n, e[0] + 6, e[1] - 5); });
  const T = P.tetrad(S.x, S.u, S.k).flat, L = look().f, f = [0, 1].map(i => L[0] * T[0][i] + L[1] * T[1][i] + L[2] * T[2][i]), a = Math.atan2(-f[1], f[0]), y = X(S.x), yx = clamp(y[0], 7, w - 7), yy = clamp(y[1], 7, w - 7);
  g.beginPath(); g.moveTo(yx, yy); g.arc(yx, yy, 24, a - .45, a + .45); g.closePath(); g.fillStyle = "#ffb45e40"; g.fill(); g.beginPath(); g.arc(yx, yy, 5, 0, TAU); g.fillStyle = "#ffb45e"; g.fill();
  if (S.level > 0) { g.fillStyle = SOFT; let ty = w - 8; for (const [n, col, on] of [["last stable orbit", "#59bfff", S.isco], ["light circle", "#ffd25a", S.rph], ["ergosphere", "#bf80ff", S.k.a]]) if (on) { g.fillStyle = col; g.fillRect(8, ty - 5, 10, 2); g.fillStyle = SOFT; g.fillText(tr(n), 22, ty); ty -= 14; } }
  if (aim) { g.beginPath(); g.moveTo(...aim.a); g.lineTo(...aim.b); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(...aim.a, 4, 0, TAU); g.fillStyle = INK; g.fill(); } }
const mapAt = e => { const b = $("#map").getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
$("#map").addEventListener("pointerdown", e => { if (worm()) return; e.target.setPointerCapture(e.pointerId); aim = { a: mapAt(e), b: mapAt(e) }; });
$("#map").addEventListener("pointermove", e => { if (aim) aim.b = mapAt(e); });
$("#map").addEventListener("pointercancel", () => aim = null);
$("#map").addEventListener("pointerup", () => { if (!aim) return; const { a, b } = aim, w = $("#map").clientWidth, z = w / 2 / S.mapR, x = [(a[0] - w / 2) / z, (w / 2 - a[1]) / z, 0], d = [b[0] - a[0], a[1] - b[1]], n = Math.hypot(...d); aim = null;
  if (P.radius(x, S.k.a) < Math.max(S.rh * 1.02, .2)) return say(["You can't start inside. Nothing can be held still there.", "No observer can hold still inside the horizon, so a throw can't start there.", "No static frame exists inside r₊."][S.level]);
  const t = P.tetrad(x, P.hover(x, S.k), S.k).flat, out = d[0] * t[0][0] + d[1] * t[0][1], along = d[0] * t[2][0] + d[1] * t[2][1]; if (n < 6) launch(x, [0, 0, 0], 0, "matter"); else launch(x, [out, 0, along], S.speed, S.kind); });

/* ---------- graphs ---------- */
const CHARTS = { clock: "Clock", bend: "Bending", barrier: "Energy" }; let bend = null, hoverX = null;
function chart() {
  if (S.tab !== "lab") return; const { g, w, h } = crisp($("#chart")); if (!w) return; const note = $("#chartNote"); let q;
  if (S.chart === "barrier" && S.level === 0) S.chart = "clock";
  if (newton()) { note.textContent = tr("In Newton's gravity all clocks agree and light goes straight. Pick another idea to see a graph."); return; }
  const lo = S.rh || .3, pts = (a, b, f, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [x, f(x)]; });
  if (worm()) { const f = x => P.tunnel.turn(x, S.b) * 180 / Math.PI, p = [...S.probes].filter(Boolean).sort((a, b) => b.n - a.n)[0]; q = { x: [0, 12], y: [0, 360], xl: tr("aim distance, b / M"), yl: tr("light turns by, degrees"), lines: [{ p: pts(0, S.b * .9999, f), c: BLUE, n: tr("goes through") }, { p: pts(S.b * 1.0001, 12, f, 400), c: AMBER, n: tr("misses") }], dot: p && p.aim < 12 && f(p.aim) < 360 ? [p.aim, f(p.aim)] : null, read: x => tr(x < S.b ? "Aimed at {0} M: goes through and turns {1}." : "Aimed at {0} M: misses and turns {1}.", num(x), num(f(x)) + "°") }; note.textContent = tr("What is aimed closer than the throat, {0} M, goes through. The dot is your last throw.", num(S.b)); }
  else if (S.chart === "clock") { const f = r => 100 * P.lapse([Math.sqrt(r * r + S.k.a ** 2), 0, 0], S.k); q = { x: [0, 20], y: [0, f(lo * 1.001) > 100 || !S.rh ? 200 : 100], xl: tr("distance from the centre, r / M"), yl: tr("% of a far clock"), lines: [{ p: pts(lo * 1.0005, 20, f), c: AMBER }], dot: S.r > lo && S.r < 20 ? [S.r, f(S.r)] : null, read: (x, y) => tr("At r = {0} M a hovering clock runs at {1}%.", num(x), num(y[0])) }; note.textContent = tr("How fast a clock runs when you hover there, compared with one far away. The dot is you."); }
  if (S.chart === "bend" && !worm()) { bend = bend || pts(1, 20, b => P.deflect(b, S.k, 1) * 180 / Math.PI, 150).filter(p => isFinite(p[1])); q = { x: [0, 20], y: S.rh ? [0, 360] : [-180, 180], xl: tr("aim distance, b / M"), yl: tr("light turns by, degrees"), lines: [{ p: bend, c: AMBER, n: tr("exact") }, { p: pts(2, 20, b => 720 / Math.PI / b), c: BLUE, n: tr("first estimate, 4GM/bc²") }], read: (x, y) => tr("b = {0} M: exact {1}, estimate {2}°.", num(x), y[0] === null ? tr("caught") : num(y[0]) + "°", num(y[1])) }; note.textContent = tr("Einstein's first estimate works far out. Close in, light turns much more, and then it is caught.") + (S.k.a ? " " + tr("Drawn for light going with the spin.") : ""); }
  if (S.chart === "barrier" && !worm()) { const p = S.probes.filter(Boolean).sort((a, b) => b.n - a.n)[0], L = p ? p.L : 4, mu = p && p.light ? 0 : 1, f = r => P.potential(r, L, mu, S.k), line = pts(lo * 1.001, 24, f), E = p ? p.E : null, top = Math.max(...line.map(v => isFinite(v[1]) ? v[1] : 0), E || 0) * 1.15, y0 = Math.min(0, E || 0, ...line.map(v => v[1] || 0));
    const pr = p ? P.radius(p.s.slice(1, 4), S.k.a) : 0; q = { x: [0, 24], y: [y0, Math.min(top, 4)], xl: tr("distance from the centre, r / M"), yl: tr("energy needed") + (mu ? " / mc²" : ""), lines: [{ p: line, c: AMBER, n: tr("barrier") }].concat(E !== null ? [{ p: [[0, E], [24, E]], c: BLUE, n: tr("throw {0}", p.n) }] : []), dot: p && p.state === "flying" && pr > lo && pr < 24 ? [pr, E] : null, read: (x, y) => tr("At r = {0} M at least E = {1} is needed.", num(x), num(y[0])) };
    note.textContent = tr(p ? "Your throw can only be where its energy is above the barrier. Where the lines meet, it turns back." : "Example for L = 4 M. Throw something to see its own barrier."); }
  const A = { l: 40, r: w - 8, t: 20, b: h - 34 }, X = x => A.l + (x - q.x[0]) / (q.x[1] - q.x[0]) * (A.r - A.l), Y = y => A.b - (y - q.y[0]) / (q.y[1] - q.y[0]) * (A.b - A.t); g.font = "11px system-ui"; g.lineWidth = 1; g.textAlign = "right";
  for (let i = 0; i <= 4; i++) { const v = q.y[0] + (q.y[1] - q.y[0]) * i / 4; g.strokeStyle = i ? "#ffffff14" : "#ffffff40"; g.beginPath(); g.moveTo(A.l, Y(v)); g.lineTo(A.r, Y(v)); g.stroke(); g.fillStyle = SOFT; g.fillText(num(v, 3), A.l - 6, Y(v) + 4); }
  g.textAlign = "center"; for (let i = 0; i <= 4; i++) { const v = q.x[0] + (q.x[1] - q.x[0]) * i / 4; g.fillText(num(v), clamp(X(v), 0, w - 8), A.b + 14); } g.fillText(q.xl, (A.l + A.r) / 2, h - 5); g.textAlign = "left"; g.fillText(q.yl, 2, 11);
  g.save(); g.beginPath(); g.rect(A.l, A.t - 2, A.r - A.l, A.b - A.t + 3); g.clip(); g.lineWidth = 2; for (const l of q.lines) { g.beginPath(); let on = false; for (const p of l.p) { if (!isFinite(p[1])) { on = false; continue; } on ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])); on = true; } g.strokeStyle = l.c; g.stroke(); } g.restore();
  if (q.lines.length > 1) { let x = A.r; g.textAlign = "right"; for (const l of [...q.lines].reverse()) { g.fillStyle = INK; g.fillText(l.n, x, A.t + 10); x -= g.measureText(l.n).width + 5; g.fillStyle = l.c; g.fillRect(x - 12, A.t + 5, 12, 3); x -= 22; } g.textAlign = "left"; }
  if (q.dot) { g.beginPath(); g.arc(X(q.dot[0]), Y(q.dot[1]), 5, 0, TAU); g.fillStyle = "#ffb45e"; g.fill(); g.strokeStyle = "#0f0e11"; g.stroke(); }
  if (hoverX !== null && hoverX > A.l && hoverX < A.r) { const x = q.x[0] + (hoverX - A.l) / (A.r - A.l) * (q.x[1] - q.x[0]); g.strokeStyle = "#ffffff66"; g.lineWidth = 1; g.beginPath(); g.moveTo(hoverX, A.t); g.lineTo(hoverX, A.b); g.stroke();
    const y = q.lines.map(l => { const i = l.p.findIndex(p => p[0] >= x); if (i < 1) return i === 0 && Math.abs(l.p[0][0] - x) < .1 ? l.p[0][1] : null; const [a, b] = [l.p[i - 1], l.p[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }); if (y[0] !== null || S.chart === "bend" || worm()) note.textContent = q.read(x, y); } }
$("#chart").addEventListener("pointermove", e => { hoverX = e.offsetX; chart(); }); $("#chart").addEventListener("pointerleave", () => { hoverX = null; chart(); });
$("#chart").addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const w = $("#chart").clientWidth; hoverX = clamp((hoverX ?? 40) + d * (e.shiftKey ? 30 : 6), 42, w - 10); chart(); e.preventDefault(); e.stopPropagation(); }); $("#chart").addEventListener("blur", () => { hoverX = null; chart(); });

/* ---------- words ---------- */
let quiet; function say(text, ...args) { if (S.touring) return; const el = $("#say"); el.textContent = text = tr(text, ...args); el.classList.add("on"); clearTimeout(quiet); quiet = setTimeout(() => el.classList.remove("on"), 3500 + text.length * 45); }
function tell(id) { if (S.told[id]) return; S.told[id] = true; say(BH.STORY[id][S.level]); }
function end(id) { S.ended = true; if (S.touring) return; const e = BH.ENDINGS[id]; card(e.title, e.text[S.level], [["Go back out", () => goTo("disk"), true], ["Try another idea", () => { goTo("disk"); tab("ideas"); }]]); }
function card(title, text, buttons) { const c = $("#card"); c.querySelector("h2").textContent = tr(title); c.querySelector("p").textContent = tr(text); const row = c.querySelector(".row"); row.replaceChildren(...buttons.map(([n, f, main]) => { const b = document.createElement("button"); b.textContent = tr(n); if (main) b.className = "main"; b.onclick = () => { closeCard(); f(); }; return b; })); c.hidden = false; row.firstChild.focus({ preventScroll: true }); }
function closeCard() { $("#card").hidden = true; }
function win(id) { if (S.done.has(id)) return; S.done.add(id); localStorage.setItem("bh-missions", JSON.stringify([...S.done])); const m = BH.MISSIONS.find(q => q.id === id); say("Mission done: {0}. {1}", tr(m.title), tr(m.learn)); missions(); }
function watch() {
  if (worm() || newton()) return; const h = S.mode === "hover";
  if (h && S.lapse <= .5) win("clock"); if (h && !S.goal && S.k.a > .5 && S.r < P.ergosphere(S.k, S.th) && S.r > S.rh) win("drag");
  if (S.mode === "orbit") { const at = S.orbitDir > 0 ? S.isco : S.iscoBack, near = S.rhi < at * 1.06 && S.rlo > at * .95; if (near && S.orbitDir > 0 && Math.abs(S.swept) > 2 * TAU) win("orbit"); if (near && S.orbitDir < 0 && S.k.a > .8 && Math.abs(S.swept) > TAU) win("retro"); } }
function missions() { const n = BH.MISSIONS.filter(m => S.done.has(m.id)).length; $("#missions").innerHTML = `<p class="hint">${tr("{0} of {1} done. They unlock nothing; they just show you the good parts.", n, BH.MISSIONS.length)}</p>` + BH.LEVELS.map((L, i) => `<h2 style="font-size:16px;margin:14px 0 2px">${tr(L)}</h2>` + BH.MISSIONS.filter(m => m.level === i).map(m => `<div class="mission${S.done.has(m.id) ? " done" : ""}"><b>${tr(m.title)}</b><p>${tr(S.done.has(m.id) ? m.learn : m.how)}</p></div>`).join("")).join(""); }

/* ---------- controls ---------- */
const pressed = (list, f) => list.forEach(b => b.setAttribute("aria-pressed", f(b)));
function tab(id) { S.tab = id; $$("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === id)); $$(".body").forEach(b => b.hidden = b.dataset.body !== id); chart(); }
function paint() {
  const I = idea(), inside = S.rh && S.r < S.rh && !newton(); S.dirty = true; pressed($$("#levels button"), b => +b.dataset.i === S.level); pressed($$("#ideas button"), b => b.dataset.id === S.idea); pressed($$("#kinds button"), b => b.dataset.kind === S.kind); pressed($$("[data-go]"), b => b.dataset.go === S.mode); pressed($$("#charts button"), b => b.dataset.id === S.chart);
  $$("#charts button").forEach(b => b.hidden = b.dataset.id === "barrier" && S.level === 0);
  $("#idea").innerHTML = `<p>${tr(I.text[S.level])}</p><p class="meta">${tr(I.who)}. ${tr(I.status)}.</p>`;
  const n = S.idea === "naked" ? "qn" : I.knob; $("#knobField").hidden = !n; if (n) { const K = BH.KNOBS[n], v = S.knobs[n]; $("#knobName").textContent = tr(K.label); Object.assign($("#knob"), { min: K.min, max: K.max, step: K.step }); $("#knob").value = v; $("#knobValue").textContent = dec(n === "b" ? v.toFixed(2) + " M" : v.toFixed(3)); }
  $("#gasFields").hidden = worm(); $("#heatValue").textContent = (+$("#heat").value).toLocaleString(BH.lang) + " K"; $("#outerValue").textContent = dec($("#outer").value) + " M"; $("#speedValue").textContent = dec(Math.round(S.speed * 100) + "%"); $("#speedField").hidden = S.kind === "light";
  $("#colour").disabled = newton(); $("#gas").disabled = worm(); $("#shells").disabled = newton(); $("#againstBox").hidden = !S.k.a; $$("#places button").forEach(b => { const p = b.dataset.id; b.hidden = p === "ergo" && !S.k.a || p === "isco" && !S.isco || p === "light" && !S.rph || p === "edge" && !S.rh && !worm(); });
  $("[data-go=hover]").disabled = inside && !S.ended; $("[data-go=orbit]").disabled = inside || worm(); $("[data-go=fall]").textContent = tr(worm() ? "Fly through" : "Fall"); $("#pause").textContent = tr(S.paused ? "Play" : "Pause"); $("#mirror").hidden = !worm(); $("#charts").hidden = worm() || newton(); $("#chart").hidden = newton(); $("#labHint").textContent = tr(worm() ? "Look at the round window and throw. In the middle it goes through. Turn your head a little, and it misses." : "Or drag on the map: start where you press, aim where you drag. A simple click drops matter from rest."); chart(); }
function runs() { const list = S.probes.map((p, i) => p && [p, i]).filter(Boolean).sort((a, b) => b[0].n - a[0].n), el = $("#runs"); if (!list.length) { el.innerHTML = ""; return; } const L = S.level;
  el.innerHTML = `<table><tr><th>${tr("Throw")}</th>${L ? "<th>b / M</th><th>E</th><th>" + tr("closest") + "</th>" : ""}<th>${tr("Result")}</th></tr>` + list.map(([p, i]) => `<tr><td><span class="dot" style="background:${COLOURS[i]}"></span>${p.n} ${tr(p.light ? "light" : "matter")}</td>${L ? `<td>${p.aim !== undefined ? num(p.aim, 4) : p.light ? num(Math.abs(p.L / p.E), 5) : "–"}</td><td>${p.light ? "–" : num(p.E, 4)}</td><td>${num(p.rmin, 3)}</td>` : ""}<td>${p.result()}</td></tr>`).join("") + "</table>"; }
const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
function csv() { const ps = S.probes.filter(Boolean); if (!ps.length) return say("Throw something first, then there is data to save."); const rows = ["throw,kind,idea,spin,charge,start_speed_c,E,L_M,result,t_M,x_M,y_M,z_M,r_M,l_M"];
  for (const p of ps) for (const [t, x, y, z, l] of p.trail) rows.push([p.n, p.kind, p.idea, p.k.a, p.k.q, p.v, p.E.toFixed(8), p.L.toFixed(8), `"${p.result()}"`, t.toFixed(3), x.toFixed(6), y.toFixed(6), z.toFixed(6), P.radius([x, y, z], p.k.a).toFixed(6), l === undefined ? "" : l.toFixed(6)].join(",")); save(new Blob([rows.join("\n")], { type: "text/csv" }), "black-hole-throws.csv"); }

const button = (box, text, data, f) => { const b = document.createElement("button"); b.innerHTML = text; Object.assign(b.dataset, data); b.onclick = f; $(box).append(b); };
BH.LEVELS.forEach((n, i) => button("#levels", tr(n), { i }, () => { S.level = i; paint(); runs(); }));
Object.entries(BH.IDEAS).forEach(([id, I]) => button("#ideas", tr(I.name), { id }, () => setIdea(id)));
BH.PLACES.forEach(p => button("#places", `${tr(p.name)}<small>${tr(p.about)}</small>`, { id: p.id }, () => goTo(p.id)));
Object.entries(CHARTS).forEach(([id, n]) => button("#charts", tr(n), { id }, () => { S.chart = id; paint(); }));
BH.HOLES.forEach((h, i) => $("#mass").add(new Option(tr(h.name), h.suns, i === 1, i === 1))); $("#mass").onchange = e => S.suns = +e.target.value;
$$("#tabs button").forEach(b => b.onclick = () => tab(b.dataset.tab)); $$("#kinds button").forEach(b => b.onclick = () => { S.kind = b.dataset.kind; paint(); });
$$("[data-go]").forEach(b => b.onclick = () => { ({ hover: () => { hoverHere(); closeCard(); paint(); }, orbit, fall })[b.dataset.go](); });
$("#pause").onclick = () => { S.paused = !S.paused; paint(); }; $("#rate").oninput = e => S.rate = 2 ** e.target.value; $("#speed").oninput = e => { S.speed = +e.target.value; paint(); };
$("#knob").oninput = e => { const n = S.idea === "naked" ? "qn" : idea().knob, was = [S.mode, S.l]; S.knobs[n] = +e.target.value; setIdea(S.idea, true); if (n === "b") S.l = was[1]; };
["#gain", "#shells", "#gas", "#grid", "#colour", "#heat", "#outer"].forEach(s => $(s).addEventListener("input", paint));
$("#throw").onclick = () => launch(S.x, look().f, S.speed, S.kind, S.mode === "hover" || newton() ? null : S.u); $("#fan").onclick = fanOfLight; $("#mirror").onclick = () => { closeCard(); hoverHere(); const l = S.l < 0 ? 14 : -14; S.l = l * 1.6; S.yaw = l < 0 ? Math.PI : 0; S.pitch = 0; S.goal = { l }; S.pace = 1.4; say(l < 0 ? "You are on the other side now. The window shows the place you came from." : "You are back on our side."); paint(); }; $("#clear").onclick = () => { clearProbes(); runs(); chart(); }; $("#csv").onclick = csv;
$("#mapOut").onclick = () => S.mapR = Math.min(S.mapR * 1.5, 160); $("#mapIn").onclick = () => S.mapR = Math.max(S.mapR / 1.5, 3); $("#hide").onclick = e => { const on = document.body.classList.toggle("clean"); e.target.textContent = tr(on ? "Show panels" : "Hide panels"); };
$("#shot").onclick = () => { const s = view.scale; view.scale = 1; view.draw(frame(true), 8); view.canvas.toBlob(b => save(b, "black-hole.png")); view.scale = s; S.dirty = true; };
const view_ = () => { const q = new URLSearchParams({ idea: S.idea, level: S.level, r: S.r.toFixed(3), th: S.th.toFixed(3), suns: S.suns }), n = S.idea === "naked" ? "qn" : idea().knob; if (n) q.set("knob", S.knobs[n]); if (worm()) q.set("l", S.l.toFixed(2)); return q; };
$("#link").onclick = async () => { const q = view_(); history.replaceState(null, "", "#" + q); try { await navigator.clipboard.writeText(location.href); say("Link copied. It opens this same view."); } catch { say("The link is in the address bar now. Copy it from there."); } };

S.keys = new Set(); const typing = e => /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== "checkbox";
addEventListener("keydown", e => { if (e.metaKey || e.ctrlKey || e.altKey || typing(e)) return; S.shift = e.shiftKey; const k = e.key.toLowerCase(); if ("wasdqe".includes(k) && k.length === 1 || k.startsWith("arrow")) { S.keys.add(k); e.preventDefault(); return; } if (e.repeat) return;
  if (k === " " && e.target.tagName !== "BUTTON") { $("#pause").click(); e.preventDefault(); } if (k === "f") fall(); if (k === "h" && !$("[data-go=hover]").disabled) $("[data-go=hover]").click(); if (k === "o" && !$("[data-go=orbit]").disabled) orbit(); if (k === "t") $("#throw").click(); });
addEventListener("keyup", e => { S.shift = e.shiftKey; S.keys.delete(e.key.toLowerCase()); }); addEventListener("blur", () => S.keys.clear());
const fingers = new Map(), cv = $("#view"); cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (S.goal) delete S.goal.yaw, delete S.goal.pitch; });
cv.addEventListener("pointermove", e => { const a = fingers.get(e.pointerId); if (!a) return; const b = [e.clientX, e.clientY]; if (fingers.size === 1) { const q = 1.1 / innerHeight; S.yaw -= (b[0] - a[0]) * q; S.pitch = clamp(S.pitch + (b[1] - a[1]) * q, -1.5, 1.5); S.dirty = true; }
  else { const o = [...fingers].find(([i]) => i !== e.pointerId)[1], d = p => Math.hypot(p[0] - o[0], p[1] - o[1]); if (S.mode === "hover") { S.goal = null; nudge(-(d(b) - d(a)) * .006); } } fingers.set(e.pointerId, b); });
for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, e => fingers.delete(e.pointerId));
cv.addEventListener("wheel", e => { e.preventDefault(); if (S.mode !== "hover") return; if (S.goal) S.goal = null; nudge(clamp(e.deltaY, -60, 60) * .0022); }, { passive: false });

/* ---------- the loop ---------- */
let last = 0, slow = 0, n = 0, lastUi = 0;
function resize() { const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); S.dirty = true; } addEventListener("resize", resize);
cv.addEventListener("webglcontextlost", e => { e.preventDefault(); $("#fail").hidden = false; $("#fail").textContent = tr("The graphics chip stopped the live view. Reload the page to start again."); });
function tick(now) {
  requestAnimationFrame(tick); const real = (now - last) / 1000, dt = Math.min(real, .1); last = now; if (!S.k) return; move(dt); watch();
  if (S.white > 0 && S.ended) { S.fade = 0; S.white = Math.max(0, S.white - dt * .35); S.dirty = true; } else if (S.ended && !newton()) { if (S.fade > .12) { S.fade = Math.max(.12, S.fade - dt * .6); S.dirty = true; } }
  if (S.dirty) { view.draw(frame()); S.dirty = false; if (real < 2) { slow += real; n++; if (n >= 24 || n >= 6 && slow > 1) { const a = slow / n; S.fps = 1 / a; if (a > .030) view.scale = Math.max(a > .06 ? .12 : Math.min(.3, view.scale), view.scale * Math.max(a > .15 ? .45 : .75, .024 / a)); else if (a < .0235) view.scale = Math.min(1, view.scale * 1.08); n = slow = 0; } } }
  map(); if (now - lastUi > 150) { lastUi = now; dials(); if (S.tab === "lab") { runs(); chart(); } } }
const h = new URLSearchParams(location.hash.slice(1)), first = BH.IDEAS[h.get("idea")] ? h.get("idea") : "still", kn = first === "naked" ? "qn" : BH.IDEAS[first].knob, okay = (v, a, b, d) => v !== null && isFinite(v) ? clamp(+v, a, b) : d;
if (kn && h.has("knob")) S.knobs[kn] = okay(h.get("knob"), BH.KNOBS[kn].min, BH.KNOBS[kn].max, S.knobs[kn]);
S.level = Math.round(okay(h.get("level"), 0, 2, 0)); if (BH.HOLES.some(q => q.suns === +h.get("suns"))) $("#mass").value = S.suns = +h.get("suns");
resize(); setIdea(first); S.th = okay(h.get("th"), .03, 3.11, 1.36); if (h.has("r")) S.r = okay(h.get("r"), nearest(), 200, 20); else { S.r = 90; S.goal = { r: 23, th: 1.42 }; S.pace = .6; say("You are on your way to a black hole. Drag to look around."); }
/* the view in words, for people who can't see it */
function describe() { const out = [], add = (...a) => out.push(tr(...a)), U = P.units(S.suns), c = Math.cos(S.pitch) * Math.cos(S.yaw);
  if (worm()) { add(S.l >= 0 ? "You are {0} from a tunnel to another place." : "You came through the tunnel. It is {0} behind you.", length(Math.abs(S.l) * U.metres)); if (S.l >= 0 && c > .5) add("In front of you is a round window. It shows the stars of a different sky."); }
  else if (S.rh && S.r < S.rh && !newton()) { add("You are inside the black hole, {0} from the centre, and you are falling.", length(S.r * U.metres)); add("It is dark around you. The stars you can still see are behind you, on the way you came."); }
  else { add({ hover: "You stand still, {0} from the centre.", orbit: "You go around, {0} from the centre.", fall: "You are falling, {0} from the centre." }[S.mode], length(S.r * U.metres));
    if (S.rh) add("That is {0} times as far as the edge.", num(S.r / S.rh, 2)); add(c > .8 ? "You look straight at the hole: a black, round disk with stars around it." : c > .1 ? "The hole is at the side of your view." : "The hole is behind you.");
    if (c > .8 && S.mode === "hover" && S.rph && !S.k.a && !S.k.q && S.r > 3) add("The black disk is {0} degrees wide.", Math.round(2 * Math.asin(Math.min(1, Math.sqrt(27 * (1 - 2 / S.r)) / S.r)) * 180 / Math.PI));
    if (c > .8 && $("#gas").checked) { add("A flat ring of glowing gas goes around it. The far side of the ring looks bent up over the hole."); if (S.mode === "hover" && Math.abs(S.yaw) < .3 && $("#colour").checked && !newton() && S.th > .4) add("The left side of the ring is much brighter, because the gas there comes towards you."); } }
  const el = $("#say"), text = out.join(" "); el.textContent = ""; setTimeout(() => { el.textContent = text; el.classList.add("on"); clearTimeout(quiet); quiet = setTimeout(() => el.classList.remove("on"), 4000 + text.length * 55); }, 60); }
BH.describe = describe; BH.remember = () => { if (S.touring) return null; const q = view_(); q.set("tab", S.tab); return "#" + q; };
if (["travel", "ideas", "lab", "learn"].includes(h.get("tab"))) S.tab = h.get("tab");
if (worm()) { S.goal = null; S.l = okay(h.get("l"), -60, 60, Math.max(S.r, 6)); if (S.l < 0) S.yaw = Math.PI; }
missions(); tab(S.tab); paint(); requestAnimationFrame(t => { last = t; tick(t); });
Object.assign(BH, { nudge, goTo, aim: aimAt, inside, paint, fall, orbit, setIdea, launch, look, view, tab });
})();
