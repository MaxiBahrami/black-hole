/* Two black holes: how they spiral in, crash and ring. Units of the total mass (G = c = M = 1).
   Far apart:  post-Newtonian formula "TaylorT4", 3.5 order, with aligned spins.
   The crash:  "backwards one body" formula (McWilliams 2019), joined without a jump.
   What is left: fits to supercomputer simulations (Barausse and others 2009, 2012; Berti and others 2006). */
(function (root) {
"use strict";
const BH = root.BH = root.BH || {}, P = BH.physics || require("./physics.js"), M = BH.merge = {}, PI = Math.PI;

/* p = {m1, m2, s1, s2}: masses in Suns, spins from -1 to 1 along the orbit. m1 is the heavier one here. */
M.sort = p => p.m1 >= p.m2 ? p : { ...p, m1: p.m2, m2: p.m1, s1: p.s2, s2: p.s1 };
M.remnant = q0 => {
  const { m1, m2, s1, s2 } = M.sort(q0), m = m1 + m2, eta = m1 * m2 / (m * m), q = m2 / m1, w = 1 + q * q;
  const l = 2 * Math.sqrt(3) - 3.5171 * eta + 2.5763 * eta * eta - .1229 / (w * w) * (s1 + s2 * q * q) ** 2 + (.4537 * eta - 2.8904 + 2) / w * (s1 + s2 * q * q);
  const spin = Math.max(-.98, Math.min(.98, (s1 + s2 * q * q + l * q) / (1 + q) ** 2)), a = (s1 + s2 * q * q) / (1 + q) ** 2;
  const k = { M: 1, a: Math.abs(a), q: 0 }, dir = a < 0 ? -1 : 1, Ei = P.circular(P.isco(k, dir), k, dir).E;
  const lost = (1 - Ei) * eta + 4 * eta * eta * (4 * .04827 + 16 * .01707 * a * (a + 1) + Ei - 1), mass = 1 - lost, j = Math.abs(spin);
  const f = (spin < 0 ? .2951 + .0785 * (1 - j) ** 1.17 : 1.5251 - 1.1568 * (1 - j) ** .1292) / mass, Q = .7 + 1.4187 * (1 - j) ** -.499;   // tone and damping of the ringing
  return { eta, spin, mass, lost, tone: f, damp: 2 * Q / f, chirp: m * eta ** .6 }; };

/* how fast the orbit speeds up: v = (orbit rate)^(1/3) */
M.rate = (v, eta, b, s) => { const v2 = v * v, v3 = v2 * v;
  const c = 1 - (743 / 336 + 11 / 4 * eta) * v2 + (4 * PI - b) * v3 + (34103 / 18144 + 13661 / 2016 * eta + 59 / 18 * eta * eta + s) * v2 * v2 - PI * (4159 / 672 + 189 / 8 * eta) * v2 * v3
    + (16447322263 / 139708800 - 1712 / 105 * .5772156649 + 16 * PI * PI / 3 - 856 / 105 * Math.log(16 * v2) + (-56198689 / 217728 + 451 * PI * PI / 48) * eta + 541 / 896 * eta * eta - 5605 / 2592 * eta ** 3) * v3 * v3
    + PI * (-4415 / 4032 + 358675 / 6048 * eta + 91495 / 1512 * eta * eta) * v3 * v3 * v;
  return 32 / 5 * eta * v ** 9 * Math.max(c, .1); };
M.apart = (v, eta) => { const x = v * v; return 1 / x * (1 - (1 - eta / 3) * x + (19 / 4 * eta + eta * eta / 9) * x * x); };
/* the whole story. Time 0 is the loudest moment. start: distance where the table begins, or longest time */
M.solve = (p0, start = 12, longest = 4e7) => {
  const p = M.sort(p0), R = M.remnant(p), { eta } = R, m = p.m1 + p.m2, x1 = p.m1 / m, x2 = p.m2 / m;
  const b = (113 / 12 * x1 * x1 + 25 / 4 * eta) * p.s1 + (113 / 12 * x2 * x2 + 25 / 4 * eta) * p.s2, ss = 474 / 48 * eta * p.s1 * p.s2;
  const k = { M: 1, a: Math.abs(R.spin), q: 0 }, dir = R.spin < 0 ? -1 : 1, wr = R.tone / 2, tau = R.damp, wp = wr * (.73 - .32 * eta);   // wp: orbit rate at the loudest moment, from simulations
  const w0 = Math.min(1 / (P.isco(k, dir) ** 1.5 + dir * k.a) / R.mass, .6 * wp), v0 = Math.cbrt(w0), dw0 = 3 * v0 * v0 * M.rate(v0, eta, b, ss);
  // the crash: rate^4 follows a tanh, with the value and slope of the spiral at the joint and the tone of the last hole at the end
  const D = wr ** 4 - w0 ** 4, B = D / Math.max(2 - 4 * w0 ** 3 * dw0 * tau / D, .05), when = w => tau * Math.atanh(Math.max(-1 + 1e-9, 1 - (wr ** 4 - w ** 4) / B)), tc = -when(wp), t0 = tc + when(w0);
  const late = t => Math.sqrt(Math.sqrt(Math.max(wr ** 4 - B * (1 - Math.tanh((t - tc) / tau)), 0)));
  // strength h22 (r/M): first post-Newtonian terms, bent so that the peak has the height seen in simulations
  const lead = 8 * Math.sqrt(PI / 5) * eta, top = eta * (1.453 + .5 * eta), c1 = -107 / 42 + 55 / 42 * eta, xp = wp ** (2 / 3), f1 = top / lead / xp - 1 - c1 * xp, f2 = -1 - 2 * c1 * xp, l3 = (f2 - 3 * f1) / xp ** 3, k2 = (f1 - l3 * xp ** 3) / xp ** 2;
  const strength = (t, w) => { if (t >= 0) return top * Math.cosh(1.87 * t / tau) ** -.535; const x = w ** (2 / 3); return lead * x * (1 + c1 * x + k2 * x * x + l3 * x ** 3); };
  const tab = []; let t = t0, v = v0, f = 0, d = M.apart(v, eta);          // back in time from the joint
  while (tab.length < 60000) { tab.push([t, v, f]); if (d > start || t < -longest) break; const h = -.004 * v / M.rate(v, eta, b, ss), g = u => M.rate(u, eta, b, ss), a = g(v), c = g(v + h * a / 2), e = g(v + h * c / 2), q = g(v + h * e), vm = v + h * c / 2, n = v + h / 6 * (a + 2 * c + 2 * e + q);
    f += h / 6 * (v ** 3 + 4 * vm ** 3 + n ** 3); v = n; t += h; d = M.apart(v, eta); }
  tab.reverse(); const tEnd = Math.max(12 * tau, 80), N = Math.ceil((tEnd - t0) / .25), tail = [0]; for (let i = 0; i < N; i++) { const s = t0 + i * .25; tail.push(tail[i] + .25 / 6 * (late(s) + 4 * late(s + .125) + late(s + .25))); }
  const d0 = M.apart(v0, eta), dd0 = (M.apart(v0 * 1.001, eta) - d0) / (.001 * v0) * M.rate(v0, eta, b, ss), fall = -t0 + 14;
  const at0 = s => { let a, w, phase, gap, vv;
    if (s <= t0) { let i = 0, j = tab.length - 1; if (s <= tab[0][0]) { vv = tab[0][1]; phase = tab[0][2] + (s - tab[0][0]) * vv ** 3; } else { while (j - i > 1) { const c = (i + j) >> 1; tab[c][0] <= s ? i = c : j = c; } const [ta, va, fa] = tab[i], [tb, vb, fb] = tab[j], h = tb - ta, u = (s - ta) / h, wa = va ** 3, wb = vb ** 3; vv = va + (vb - va) * u;
        phase = fa * (1 + 2 * u) * (1 - u) ** 2 + h * wa * u * (1 - u) ** 2 + fb * u * u * (3 - 2 * u) + h * wb * u * u * (u - 1); } w = vv ** 3; a = strength(s, w); gap = M.apart(vv, eta); }
    else { w = late(s); a = strength(s, w); const q = Math.min((s - t0) / .25, N - 1e-6), i = Math.floor(q); phase = tail[i] + (tail[i + 1] - tail[i]) * (q - i) + Math.max(0, s - t0 - N * .25) * w; const u = Math.min((s - t0) / fall, 1); gap = Math.max(0, d0 * (1 - u) ** 2 * (1 + 2 * u) + dd0 * fall * u * (1 - u) ** 2); }
    return { w, amp: a, phase, gap }; };
  const f0 = at0(0).phase, at = s => { const o = at0(s); o.phase -= f0; return o; };
  let sum = 0; const heat = [[tab[0][0], 0]], power = s => { const o = at(s); return (2 * o.w) ** 2 * o.amp ** 2 / (8 * PI); };
  for (const r of tab.slice(1)) { const s0 = heat[heat.length - 1][0], s = r[0]; sum += (s - s0) * power((s + s0) / 2); heat.push([s, sum]); } for (let s = t0; s < tEnd; s += .5) { sum += .5 * power(s + .25); heat.push([s + .5, sum]); }
  const lostBy = s => { if (s >= heat[heat.length - 1][0]) return R.lost; let i = 0, j = heat.length - 1; if (s <= heat[0][0]) return 0; while (j - i > 1) { const c = (i + j) >> 1; heat[c][0] <= s ? i = c : j = c; } return R.lost * (heat[i][1] / sum); };
  return { ...R, p, m, x1, x2, at, power, lostBy, tStart: tab[0][0], tEnd, tJoin: t0, tTouch: t0 + fall, computedLoss: sum }; };

/* ---------- on Earth ---------- */
M.redshift = mpc => { const H = 67.7, Om = .311, c = 299792.458; let z = 0, chi = 0; const dz = .0005; while (z < 20 && chi * (1 + z) < mpc) { chi += dz * c / H / Math.sqrt(Om * (1 + z + dz / 2) ** 3 + 1 - Om); z += dz; } return z; };
M.MPC = 3.0857e22;
M.earth = (S, mpc) => { const z = M.redshift(mpc), u = P.units(S.m * (1 + z)); return { z, second: u.seconds, strain: Math.sqrt(5 / (4 * PI)) * u.metres / (mpc * M.MPC), hertz: 1 / u.seconds, watts: 3.6283e52 }; };  // strain: best case, seen from above
/* how alike two waves are, 0 to 1, best over shift in time and phase */
M.match = (A, ea, B, eb, from = 30) => { const n = 700, T = .5, dt = T / n, z = (S, e, s) => { const o = S.at(s / e.second); return o.w / PI * e.hertz < from ? [0, 0] : [o.amp * Math.cos(2 * o.phase), o.amp * Math.sin(2 * o.phase)]; };
  const a = [], b = [], off = 40; for (let i = 0; i < n; i++) a.push(z(A, ea, (i - n * .9) * dt)); for (let i = -off; i < n + off; i++) b.push(z(B, eb, (i - n * .9) * dt)); let na = 0, best = 0; for (const c of a) na += c[0] ** 2 + c[1] ** 2;
  for (let s = 0; s <= 2 * off; s++) { let x = 0, y = 0, nb = 0; for (let i = 0; i < n; i++) { const c = a[i], d = b[i + s]; x += c[0] * d[0] + c[1] * d[1]; y += c[1] * d[0] - c[0] * d[1]; nb += d[0] ** 2 + d[1] ** 2; } best = Math.max(best, Math.hypot(x, y) / Math.sqrt(na * nb || 1)); } return best; };

if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
