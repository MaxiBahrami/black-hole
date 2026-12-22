/* The physics. Distances and times are in units of the black hole's mass (G = c = M = 1),
   so a black hole that does not spin has its horizon at r = 2.

   One metric covers every black hole here: Kerr-Newman in ingoing Kerr-Schild coordinates,
       g = flat + H (dt + l.dx)^2
   These coordinates have no problem at the horizon, so the same equations work outside and inside. */
(function (root) {
"use strict";
const BH = root.BH = root.BH || {};
const P = BH.physics = {};

/* k = {M, a, q}: mass (0 switches gravity off), spin, charge */
P.radius = (x, a) => {
  const w = x[0] * x[0] + x[1] * x[1] + x[2] * x[2] - a * a;
  return Math.sqrt(Math.max(0.5 * (w + Math.sqrt(w * w + 4 * a * a * x[2] * x[2])), 1e-12));
};
P.metric = (x, k) => {
  const r = P.radius(x, k.a), W = r * r + k.a * k.a, D = r ** 4 + k.a * k.a * x[2] * x[2];
  return { r, H: (2 * k.M * r ** 3 - k.M * k.q * k.q * r * r) / D,
           l: [(r * x[0] + k.a * x[1]) / W, (r * x[1] - k.a * x[0]) / W, x[2] / r] };
};
P.dot = (g, u, v) => -u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3] +
  g.H * (u[0] + g.l[0] * u[1] + g.l[1] * u[2] + g.l[2] * u[3]) * (v[0] + g.l[0] * v[1] + g.l[1] * v[2] + g.l[2] * v[3]);
P.lower = (g, u) => {
  const s = g.H * (u[0] + g.l[0] * u[1] + g.l[1] * u[2] + g.l[2] * u[3]);
  return [-u[0] + s, u[1] + s * g.l[0], u[2] + s * g.l[1], u[3] + s * g.l[2]];
};

/* Hamilton's equations for a free particle or a ray of light. s = [t, x, y, z, px, py, pz], pt is constant. */
P.flow = (s, pt, k) => {
  const x = s[1], y = s[2], z = s[3], a = k.a, px = s[4], py = s[5], pz = s[6];
  const r = P.radius([x, y, z], a), r2 = r * r, W = r2 + a * a, D = r2 * r2 + a * a * z * z;
  const q2 = k.q * k.q, H = k.M * (2 * r2 * r - q2 * r2) / D;
  const lx = (r * x + a * y) / W, ly = (r * y - a * x) / W, lz = z / r, S = lx * px + ly * py + lz * pz - pt;
  const N = r * (x * px + y * py) + a * (y * px - x * py);
  const Hr = k.M * (6 * r2 - 2 * q2 * r) / D - H * 4 * r2 * r / D, Hz = -2 * H * a * a * z / D;
  const Sr = (x * px + y * py) / W - 2 * r * N / (W * W) - z * pz / r2;
  const A = 0.5 * S * S * Hr + H * S * Sr, rx = r2 * r / D, rz = z * r * W / D;
  return [-pt + H * S, px - H * S * lx, py - H * S * ly, pz - H * S * lz,
          A * x * rx + H * S * (r * px - a * py) / W, A * y * rx + H * S * (r * py + a * px) / W,
          A * rz + 0.5 * S * S * Hz + H * S * pz / r];
};
P.step = (s, pt, k, h) => {
  const add = (b, c) => s.map((v, i) => v + b[i] * c);
  const k1 = P.flow(s, pt, k), k2 = P.flow(add(k1, h / 2), pt, k), k3 = P.flow(add(k2, h / 2), pt, k), k4 = P.flow(add(k3, h), pt, k);
  return s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
};

/* ---------- special places ---------- */
P.horizon = k => { const d = 1 - k.a * k.a - k.q * k.q; return d >= 0 ? 1 + Math.sqrt(d) : 0; };
P.innerHorizon = k => { const d = 1 - k.a * k.a - k.q * k.q; return d >= 0 ? 1 - Math.sqrt(d) : 0; };
P.ergosphere = (k, th) => 1 + Math.sqrt(Math.max(1 - k.q * k.q - (k.a * Math.cos(th)) ** 2, 0));
/* metric in the plane of the disk */
P.plane = (r, k) => { const w = (2 * r - k.q * k.q) / (r * r) * k.M;
  return { tt: -1 + w, tp: -k.a * w, pp: r * r + k.a * k.a * (1 + w), D: r * r + k.a * k.a - w * r * r }; };
P.orbitRate = (r, k, dir = 1) => { const s = Math.sqrt(Math.max(r - k.q * k.q, 0)); return dir * s / (r * r + dir * k.a * s); };
P.circular = (r, k, dir = 1) => {               // null when no such orbit exists
  if (r <= P.horizon(k) || r <= k.q * k.q) return null;
  const g = P.plane(r, k), w = P.orbitRate(r, k, dir), n = -(g.tt + 2 * w * g.tp + w * w * g.pp);
  if (n <= 0) return null;
  const ut = 1 / Math.sqrt(n);
  return { w, ut, E: -(g.tt + w * g.tp) * ut, L: (g.tp + w * g.pp) * ut };
};
P.photonOrbit = (k, dir = 1) => {               // innermost circular orbit for light, in the plane
  let hi = 12; const lo = Math.max(P.horizon(k), 0.02);
  while (hi > lo && P.circular(hi, k, dir)) hi -= 0.01;
  if (hi <= lo) return 0;
  let a = hi, b = hi + 0.01;
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (P.circular(m, k, dir)) b = m; else a = m; }
  return b;
};
P.isco = (k, dir = 1) => {                      // last stable orbit: where the energy is lowest
  let best = 1e9, at = 6;
  for (let r = 14; r > Math.max(P.horizon(k), 0.05); r -= 0.01) {
    const c = P.circular(r, k, dir); if (!c) break;
    if (c.E < best) { best = c.E; at = r; } else break;
  }
  let a = at - 0.02, b = at + 0.02; const f = r => { const c = P.circular(r, k, dir); return c ? c.E : 1e9; };
  for (let i = 0; i < 60; i++) { const m = a + (b - a) * 0.382, n = a + (b - a) * 0.618; if (f(m) < f(n)) b = n; else a = m; }
  return (a + b) / 2;
};
/* lowest energy a particle with angular momentum L can have at r (mu = 1 matter, 0 light) */
P.potential = (r, L, mu, k) => { const g = P.plane(r, k); if (g.D <= 0) return NaN;
  return -g.tp / g.pp * L + Math.sqrt(g.D / g.pp * (mu + L * L / g.pp)); };

/* ---------- observers ---------- */
P.place = (r, th, ph, k) => { const w = Math.sqrt(r * r + k.a * k.a) * Math.sin(th); return [w * Math.cos(ph), w * Math.sin(ph), r * Math.cos(th)]; };
P.spin = (x, w) => [1, -w * x[1], w * x[0], 0];
P.normal = (g, u) => { const n = Math.sqrt(Math.max(-P.dot(g, u, u), 1e-9)); return u.map(v => v / n); };
P.hover = (x, k) => {                           // holds its place with a rocket (carried round by the spin)
  const g = P.metric(x, k), f = [0, -x[1], x[0], 0], t = [1, 0, 0, 0], ff = P.dot(g, f, f);
  return P.normal(g, P.spin(x, ff > 1e-9 ? -P.dot(g, t, f) / ff : 0));
};
P.lapse = (x, k) => 1 / P.hover(x, k)[0];
P.thrust = (x, k) => {                          // acceleration needed to hover
  const g = P.metric(x, k), h = 1e-4 * g.r, d = [0, 1, 2].map(i => { const p = [...x], m = [...x]; p[i] += h; m[i] -= h;
    return (Math.log(P.lapse(p, k)) - Math.log(P.lapse(m, k))) / (2 * h); });
  const s = d[0] * g.l[0] + d[1] * g.l[1] + d[2] * g.l[2];
  return Math.sqrt(Math.max(d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - g.H * s * s, 0));
};
/* four directions of a small laboratory that moves with velocity u: time, outwards, down, along the spin */
P.tetrad = (x, u, k) => {
  const g = P.metric(x, k), n = Math.hypot(...x), rho = Math.hypot(x[0], x[1]);
  const R = x.map(v => v / n), F = rho > 1e-6 ? [-x[1] / rho, x[0] / rho, 0] : [0, 1, 0];
  const T = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]];
  const out = [u];
  for (const s of [F, R, T]) {                  // sideways first: then it is exactly along the turning
    let v = [0, ...s];
    out.forEach((e, i) => { const c = P.dot(g, v, e) * (i ? 1 : -1); v = v.map((q, j) => q - c * e[j]); });
    const m = Math.sqrt(P.dot(g, v, v)); out.push(v.map(q => q / m));
  }
  return { e: [out[0], out[2], out[3], out[1]], flat: [R, T, F] };
};
/* start of a free fall, or of a throw: speed v (0..1) in direction [out, down, along] of the hovering laboratory */
P.launch = (x, dir, v, k, light, u0) => {   // u0: velocity of the laboratory, when it is not hovering
  const g = P.metric(x, k), t = P.tetrad(x, u0 || P.hover(x, k), k).e, c = light ? 1 : 1 / Math.sqrt(1 - v * v), w = light ? 1 : v * c;
  const n = Math.hypot(...dir) || 1, u = [0, 1, 2, 3].map(i => c * t[0][i] + w * (dir[0] * t[1][i] + dir[1] * t[2][i] + dir[2] * t[3][i]) / n);
  const p = P.lower(g, u);
  return { s: [0, ...x, p[1], p[2], p[3]], pt: p[0], E: -p[0], L: x[0] * p[2] - x[1] * p[1], light: !!light, tau: 0 };
};

/* total turning of light that comes from very far away and passes at distance b, in the plane. NaN: caught */
P.deflect = (b, k, dir = 1) => {
  const x = [-2e4, -dir * b, 0], g = P.metric(x, k); let e = 1;
  for (let i = 0; i < 30; i++) e += P.dot(g, [e, 1, 0, 0], [e, 1, 0, 0]) / 2;
  const p = P.lower(g, [e, 1, 0, 0]); let s = [0, ...x, p[1], p[2], p[3]], turn = 0, last = null; const rh = P.horizon(k);
  for (let i = 0; i < 6000; i++) { const r = P.radius(s.slice(1, 4), k.a); if (r < Math.max(rh * 1.001, 0.02)) return NaN; if (r > 2.1e4) return turn;
    const v = P.flow(s, p[0], k), at = Math.atan2(v[2], v[1]); if (last !== null) turn += Math.atan2(Math.sin(at - last), Math.cos(at - last)) * dir; last = at;
    s = P.step(s, p[0], k, 0.04 * r / Math.hypot(v[1], v[2])); }
  return NaN;
};
/* Newton: pull 1/r^2, one clock for everybody. s = [t, x, y, z, vx, vy, vz] */
P.newtonStep = (s, h) => {
  const f = q => { const r3 = Math.hypot(q[1], q[2], q[3]) ** 3; return [1, q[4], q[5], q[6], -q[1] / r3, -q[2] / r3, -q[3] / r3]; };
  const add = (b, c) => s.map((v, i) => v + b[i] * c), a = f(s), b = f(add(a, h / 2)), c = f(add(b, h / 2)), d = f(add(c, h));
  return s.map((v, i) => v + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
};

/* ---------- the wormhole ---------- */
/* Ellis: ds2 = -dt2 + dl2 + (l2 + b2) dO2. l is the place along the tunnel, negative on the other side.
   Nothing pulls, so the speed v never changes. A path stays in one plane: n is where it starts, m is the way it turns. */
P.tunnel = {
  launch(l, n, dir, v, b) {                      // dir: three numbers in flat axes, n: unit vector from the centre
    const m0 = Math.hypot(...dir) || 1, d = dir.map(c => c / m0), out = d[0] * n[0] + d[1] * n[1] + d[2] * n[2], side = d.map((c, i) => c - out * n[i]), q = Math.hypot(...side);
    return { s: [0, l, out * v, 0], n, m: q > 1e-9 ? side.map(c => c / q) : [0, 0, 0], L: Math.sqrt(l * l + b * b) * q * v, v, b }; },
  step(o, h) {                                   // s = [t, l, speed along l, angle]
    const { L, b } = o, f = s => { const R2 = s[1] * s[1] + b * b; return [1, s[2], L * L * s[1] / (R2 * R2), L / R2]; }, add = (q, c) => o.s.map((v, i) => v + q[i] * c);
    const k1 = f(o.s), k2 = f(add(k1, h / 2)), k3 = f(add(k2, h / 2)), k4 = f(add(k3, h)); return o.s.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); },
  place(o, s = o.s) { const R = Math.sqrt(s[1] * s[1] + o.b * o.b), c = Math.cos(s[3]), q = Math.sin(s[3]); return o.n.map((v, i) => R * (c * v + q * o.m[i])); },
  /* total turning of light aimed at a distance from the middle: closer than b it goes through, wider it misses. An exact elliptic integral */
  turn(aim, b) { const m = Math.min(aim, b) / Math.max(aim, b); let x = 1, y = Math.sqrt(1 - m * m); if (!y) return Infinity; for (let i = 0; i < 30; i++) [x, y] = [(x + y) / 2, Math.sqrt(x * y)]; const K = Math.PI / 2 / x; return aim < b ? 2 * m * K : 2 * K - Math.PI; },
  speed(o, s = o.s) { return Math.sqrt(s[2] ** 2 + o.L ** 2 / (s[1] ** 2 + o.b ** 2)); }
};

/* ---------- real units ---------- */
const G = 6.6743e-11, C = 299792458, SUN = 1.98847e30;
P.units = suns => { const m = G * SUN * suns / (C * C); return {
  metres: m, seconds: m / C, gees: C * C / m / 9.80665, tide: C * C / (m * m) / 9.80665,
  hawking: 6.17e-8 / suns }; };

if (typeof module !== "undefined") module.exports = P;
})(typeof window !== "undefined" ? window : globalThis);
