// The crash, against supercomputer results and against what LIGO and Virgo measured.
globalThis.BH = {}; const P = require("../physics.js"); globalThis.BH.physics = P; const M = require("../merge.js"); let bad = 0;
const check = (n, got, want, tol, u = "") => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log((ok ? "ok   " : "FAIL ") + n.padEnd(60) + String(+got.toPrecision(4)).padStart(10) + "  known " + want + " ± " + tol + " " + u); };
const S = (m1, m2, s1 = 0, s2 = 0, d = 12) => M.solve({ m1, m2, s1, s2 }, d);
const before = s => { const x = s.at(s.tStart).w ** (2 / 3), { x1, x2, p } = s, a = x1 * x1 * p.s1 + x2 * x2 * p.s2, b = (x1 - x2) * (x2 * p.s2 - x1 * p.s1); return s.eta / 2 * x * (1 - (9 + s.eta) / 12 * x + (14 / 3 * a + 2 * b) * x ** 1.5); };   // energy already lost where the table begins (post-Newtonian)
const e = S(30, 30);
check("equal holes, no spin: spin left", e.spin, .6864, .005); check("equal holes, no spin: mass left", e.mass, .9516, .002);
check("equal holes: ringing tone", e.tone, .5535, .01); check("equal holes: loudest strength h22", e.at(0).amp, .39, .05); check("equal holes: wave rate at the loudest moment", 2 * e.at(0).w, .36, .04);
for (const [n, s] of [["1 to 1", e], ["3 to 1", S(30, 10)], ["10 to 1", S(50, 5)], ["both spins 0.8", S(30, 30, .8, .8)], ["both spins -0.8", S(30, 30, -.8, -.8)]])   // the rest is in weaker overtones, which are not drawn; very unequal holes have more of them
  check("energy in the drawn wave / simulations, " + n, (s.computedLoss + before(s)) / s.lost, n === "10 to 1" ? .88 : .95, .06);
const q3 = S(30, 10); check("3 to 1: spin left", q3.spin, .5406, .01); check("3 to 1: mass left", q3.mass, .9713, .003);
const up = S(30, 30, .8, .8); check("both spins 0.8: spin left", up.spin, .9075, .015); check("both spins 0.8: mass left", up.mass, .9114, .006);
{ const o = S(1, 1, 0, 0, 60), T = -o.tStart, d = o.at(o.tStart).gap; check("far apart: time to crash / Peters' formula", T / (5 / 256 * d ** 4 / .25), 1, .12); }
let j = 0; for (const s of [e, q3, up, S(23.3, 2.6), S(60, 40, -.6, .3)]) for (const dt of [1e-3]) { for (const w of [s.tMeet, s.tJoin]) { const a = s.at(w - dt), b = s.at(w + dt); for (const k of ["w", "amp", "phase", "gap"]) j = Math.max(j, Math.abs(a[k] - b[k])); } }
check("no jump where the two formulas join", j, 0, 3e-3);
const g = S(34.6, 30), E = M.earth(g, 470); check("GW150914: mass left", g.m * g.mass, 61.5, 2, "Suns"); check("GW150914: chirp mass", g.chirp, 27.9, .5, "Suns"); check("GW150914: spin left", g.spin, .68, .03);
check("GW150914: redshift from its distance", E.z, .1, .01); check("GW150914: greatest power", Math.max(...Array.from({ length: 40 }, (_, i) => g.power(i - 10))) * E.watts / 1e49, 3.6, .8, "x 10^49 W"); check("GW150914: wave at the loudest moment", 2 * g.at(0).w / (2 * Math.PI) * E.hertz, 150, 30, "Hz");
check("GW150914: greatest strain, best angle", g.at(0).amp * E.strain * 1e21, 1.7, .7, "x 10^-21");
const l = S(23.3, 2.6); check("GW190814: mass left", l.m * l.mass, 25.7, .6, "Suns"); check("GW190814: spin left", l.spin, .28, .03);
const c = S(10.6, 7.8); check("GW170608: mass left", c.m * c.mass, 17.7, .6, "Suns"); check("GW170608: chirp mass", c.chirp, 7.9, .1, "Suns");
check("a wave compared with itself", M.match(g, E, g, E), 1, 1e-9);
let odd = 0; for (const a of [-.9, -.5, 0, .5, .9]) for (const b of [-.9, 0, .9]) for (const q of [1, 2, 5, 10]) { const s = S(50, 50 / q, a, b); let last = 0; for (let t = s.tStart; t < 60; t += 2) { const o = s.at(t); if (!(o.w > 0) || !(o.amp >= 0) || !(o.gap >= 0) || !isFinite(o.phase) || o.w < last - 1e-6) odd++; last = o.w; } if (s.lost <= 0 || s.lost > .12) odd++; }
check("60 mixes of mass and spin: strange values", odd, 0, 0);
console.log(bad ? `\n${bad} FAILED` : "\nall crash checks passed"); process.exit(bad ? 1 : 0);
