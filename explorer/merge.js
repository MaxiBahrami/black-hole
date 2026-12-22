/* Two black holes: how they spiral in, crash and ring. Units of the total mass (G = c = M = 1).
   Far apart:  post-Newtonian formula "TaylorT4", 3.5 order, with aligned spins.
   The crash:  the published formula "IMRPhenomD" (see phenom.js), joined without a jump.
   What is left: fits to supercomputer simulations, from the same paper; its ringing from Berti and others 2006. */
(function (root) {
"use strict";
const BH = root.BH = root.BH || {}, P = BH.physics || require("./physics.js"), W = BH.phenom || require("./phenom.js"), M = BH.merge = {}, PI = Math.PI;

/* p = {m1, m2, s1, s2}: masses in Suns, spins from -1 to 1 along the orbit. m1 is the heavier one here. */
M.sort = p => p.m1 >= p.m2 ? p : { ...p, m1: p.m2, m2: p.m1, s1: p.s2, s2: p.s1 };
M.remnant = q0 => { const p = M.sort(q0), m = p.m1 + p.m2, { eta, spin, lost, tone, damp } = W(p); return { eta, spin, mass: 1 - lost, lost, tone, damp, chirp: m * eta ** .6 }; };

/* how fast the orbit speeds up: v = (orbit rate)^(1/3) */
M.rate = (v, eta, b, s) => { const v2 = v * v, v3 = v2 * v;
  const c = 1 - (743 / 336 + 11 / 4 * eta) * v2 + (4 * PI - b) * v3 + (34103 / 18144 + 13661 / 2016 * eta + 59 / 18 * eta * eta + s) * v2 * v2 - PI * (4159 / 672 + 189 / 8 * eta) * v2 * v3
    + (16447322263 / 139708800 - 1712 / 105 * .5772156649 + 16 * PI * PI / 3 - 856 / 105 * Math.log(16 * v2) + (-56198689 / 217728 + 451 * PI * PI / 48) * eta + 541 / 896 * eta * eta - 5605 / 2592 * eta ** 3) * v3 * v3
    + PI * (-4415 / 4032 + 358675 / 6048 * eta + 91495 / 1512 * eta * eta) * v3 * v3 * v;
  return 32 / 5 * eta * v ** 9 * Math.max(c, .1); };
M.apart = (v, eta) => { const x = v * v; return 1 / x * (1 - (1 - eta / 3) * x + (19 / 4 * eta + eta * eta / 9) * x * x); };
/* the last moments, from the tones back to a wave in time: orbit rate and strength from -600 to 120 */
M.crash = (p, wr, tau) => { const H = W(p), n = 8192, step = .5, re = new Float64Array(n), im = new Float64Array(n), arrive = f => (H.phase(f * 1.0005) - H.phase(f * .9995)) / (f * .002 * PI);
  for (let k = 1; k < n / 2; k++) { const f = k / n / step, z = H.size(f) / n / step; if (!z) continue; const u = Math.min(Math.max((arrive(f) + 2600) / 1200, 0), 1), a = z * u * u * (3 - 2 * u), q = H.phase(f); re[k] = a * Math.cos(q); im[k] = -a * Math.sin(q); }   // the slow start is faded out
  BH.fft(re, im, true); const loud = i => { i = (i + n) % n; return Math.hypot(re[i], im[i]); }; let top = -100; for (let i = -100; i < 60; i++) if (loud(i) > loud(top)) top = i;
  const y0 = loud(top - 1), y1 = loud(top), y2 = loud(top + 1), peak = top + (y0 - y2) / 2 / (y0 - 2 * y1 + y2), from = -600, N = 1441, w = new Float64Array(N), amp = new Float64Array(N), mix = (g, x) => { const i = Math.floor(x); return g(i) + (g(i + 1) - g(i)) * (x - i); };
  const rate = i => { const a = (i - 1 + n) % n, b = (i + 1 + n) % n; return Math.atan2(im[b] * re[a] - re[b] * im[a], re[a] * re[b] + im[a] * im[b]) / (4 * step); };
  let last = 0; for (let i = 0; i < N; i++) { const t = from + i * step, x = peak + t / step, u = Math.min(Math.max((t - 15) / 20, 0), 1), s = u * u * (3 - 2 * u); last = w[i] = Math.max(last, Math.min(mix(rate, x) * (1 - s) + wr * s, wr)); amp[i] = t <= 35 ? mix(loud, x) : amp[i - 1] * Math.exp(-step / tau); }   // at the end: the pure tone of the last hole
  return { from, step, w, amp }; };
/* the whole story. Time 0 is the loudest moment. start: distance where the table begins, or longest time */
M.solve = (p0, start = 12, longest = 4e7) => {
  const p = M.sort(p0), R = M.remnant(p), { eta } = R, m = p.m1 + p.m2, x1 = p.m1 / m, x2 = p.m2 / m;
  const b = (113 / 12 * x1 * x1 + 25 / 4 * eta) * p.s1 + (113 / 12 * x2 * x2 + 25 / 4 * eta) * p.s2, ss = 474 / 48 * eta * p.s1 * p.s2;
  const k = { M: 1, a: Math.abs(R.spin), q: 0 }, dir = R.spin < 0 ? -1 : 1, wr = R.tone / 2, tau = R.damp, C = M.crash(p, wr, tau), t0 = C.from, cell = t => { const q = Math.min(Math.max((t - t0) / C.step, 0), C.w.length - 1.000001), i = Math.floor(q); return [i, q - i]; };
  const late = t => { const [i, u] = cell(t); return C.w[i] + (C.w[i + 1] - C.w[i]) * u; }, w0 = C.w[0], v0 = Math.cbrt(w0), wp = late(0);
  // strength h22 (r/M) before the joint: the post-Newtonian start, bent so that height and slope fit at the joint
  const lead = 8 * Math.sqrt(PI / 5) * eta, c1 = -107 / 42 + 55 / 42 * eta, x0 = w0 ** (2 / 3), xb = late(t0 + 60) ** (2 / 3), need = (x, a) => (a / lead / x - 1 - c1 * x) / (x * x), n0 = need(x0, C.amp[0]), l3 = (need(xb, C.amp[Math.round(60 / C.step)]) - n0) / (xb - x0), k2 = n0 - l3 * x0;
  const strength = w => { const x = w ** (2 / 3); return lead * x * (1 + c1 * x + k2 * x * x + l3 * x ** 3); };
  // the orbit is followed until the last stable circle of the new hole; from there they plunge
  const wj = Math.max(Math.min(1 / (P.isco(k, dir) ** 1.5 + dir * k.a) / R.mass, .6 * wp), w0 * 1.02); let tj = t0; while (late(tj) < wj) tj += C.step / 2;
  const tab = []; let t = t0, v = v0, f = 0, d = M.apart(v, eta);          // back in time from the joint
  while (tab.length < 60000) { tab.push([t, v, f]); if (d > start || t < -longest) break; const h = -.004 * v / M.rate(v, eta, b, ss), g = u => M.rate(u, eta, b, ss), a = g(v), c = g(v + h * a / 2), e = g(v + h * c / 2), q = g(v + h * e), vm = v + h * c / 2, n = v + h / 6 * (a + 2 * c + 2 * e + q);
    f += h / 6 * (v ** 3 + 4 * vm ** 3 + n ** 3); v = n; t += h; d = M.apart(v, eta); }
  tab.reverse(); const tEnd = Math.max(12 * tau, 80), turn = [0]; for (let i = 0; i + 1 < C.w.length; i++) turn.push(turn[i] + (C.w[i] + C.w[i + 1]) / 2 * C.step);
  const near = t => M.apart(Math.cbrt(late(t)), eta), d0 = near(tj), dd0 = (d0 - near(tj - 2)) / 2, fall = 14 - tj;
  const at0 = s => { let a, w, phase, gap, vv;
    if (s <= t0) { let i = 0, j = tab.length - 1; if (s <= tab[0][0]) { vv = tab[0][1]; phase = tab[0][2] + (s - tab[0][0]) * vv ** 3; } else { while (j - i > 1) { const c = (i + j) >> 1; tab[c][0] <= s ? i = c : j = c; } const [ta, va, fa] = tab[i], [tb, vb, fb] = tab[j], h = tb - ta, u = (s - ta) / h, wa = va ** 3, wb = vb ** 3; vv = va + (vb - va) * u;
        phase = fa * (1 + 2 * u) * (1 - u) ** 2 + h * wa * u * (1 - u) ** 2 + fb * u * u * (3 - 2 * u) + h * wb * u * u * (u - 1); } w = vv ** 3; a = strength(w); gap = M.apart(vv, eta); }
    else { const [i, u] = cell(s), over = Math.max(0, s - t0 - (C.w.length - 1) * C.step); w = late(s); a = (C.amp[i] + (C.amp[i + 1] - C.amp[i]) * u) * Math.exp(-over / tau); phase = turn[i] + (C.w[i] * u + (C.w[i + 1] - C.w[i]) * u * u / 2) * C.step + over * w;
      if (s <= tj) gap = near(s); else { const q = Math.min((s - tj) / fall, 1); gap = Math.max(0, d0 * (1 - q) ** 2 * (1 + 2 * q) + dd0 * fall * q * (1 - q) ** 2); } }
    return { w, amp: a, phase, gap }; };
  const f0 = at0(0).phase, at = s => { const o = at0(s); o.phase -= f0; return o; };
  let sum = 0; const heat = [[tab[0][0], 0]], power = s => { const o = at(s); return (2 * o.w) ** 2 * o.amp ** 2 / (8 * PI); };
  for (const r of tab.slice(1)) { const s0 = heat[heat.length - 1][0], s = r[0]; sum += (s - s0) * power((s + s0) / 2); heat.push([s, sum]); } for (let s = t0; s < tEnd; s += .5) { sum += .5 * power(s + .25); heat.push([s + .5, sum]); }
  const lostBy = s => { if (s >= heat[heat.length - 1][0]) return R.lost; let i = 0, j = heat.length - 1; if (s <= heat[0][0]) return 0; while (j - i > 1) { const c = (i + j) >> 1; heat[c][0] <= s ? i = c : j = c; } return R.lost * (heat[i][1] / sum); };
  return { ...R, p, m, x1, x2, at, power, lostBy, tStart: tab[0][0], tEnd, tMeet: t0, tJoin: tj, tTouch: tj + fall, computedLoss: sum }; };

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
