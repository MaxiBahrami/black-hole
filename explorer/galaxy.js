/* The stars at the centre of our galaxy, and the black hole they go around. No drawing here, so that Node can test it. */
(function (root) {
"use strict";
const DEG = Math.PI / 180, AU = 1.495978707e11, YEAR = 3.15576e7, SUN = 1.32712440018e20, C = 2.99792458e8, FAR = 8246.7, MASS = 4.261e6;                 // distance in parsec: one arc second is then FAR astronomical units
/* a: half the long axis in arc seconds, e: shape, i, node, peri: how it lies, in degrees, t: when it is closest, P: years for one round.
   S2: GRAVITY collaboration 2020 (arXiv 2004.07187). The others: Gillessen and others 2017 (arXiv 1611.09144) */
const STARS = [{ id: "S2", a: .125058, e: .884649, i: 134.567, node: 228.171, peri: 66.263, t: 2018.379, P: 16.0455 }, { id: "S55", a: .1078, e: .7209, i: 150.1, node: 325.5, peri: 331.5, t: 2009.34, P: 12.8 }, { id: "S38", a: .1416, e: .8201, i: 171.1, node: 101.06, peri: 17.99, t: 2003.19, P: 19.2 },
  { id: "S14", a: .2863, e: .9761, i: 100.59, node: 226.38, peri: 334.59, t: 2000.12, P: 55.3 }, { id: "S12", a: .2987, e: .8883, i: 33.56, node: 230.1, peri: 317.9, t: 1995.59, P: 58.9 }];
const au = s => s.a * FAR, weigh = (halfAxis, years) => halfAxis ** 3 / years ** 2;                                    // Kepler's third law: AU, years, Suns
/* where the star is on its orbit: angle from the closest point, and distance in half long axes */
function place(s, year) { const m = 2 * Math.PI * (((year - s.t) / s.P % 1 + 1) % 1); let E = m + s.e * Math.sin(m) + (s.e > .8 ? .3 * Math.sin(m) : 0); for (let k = 0; k < 60; k++) { const d = (E - s.e * Math.sin(E) - m) / (1 - s.e * Math.cos(E)); E -= Math.max(-.5, Math.min(.5, d)); if (Math.abs(d) < 1e-13) break; } return { v: 2 * Math.atan2(Math.sqrt(1 + s.e) * Math.sin(E / 2), Math.sqrt(1 - s.e) * Math.cos(E / 2)), r: 1 - s.e * Math.cos(E) }; }
/* on the sky, in arc seconds: east and north */
function sky(s, v, r = (1 - s.e ** 2) / (1 + s.e * Math.cos(v))) { const u = v + s.peri * DEG, n = s.node * DEG, c = Math.cos(s.i * DEG); return [s.a * r * (Math.sin(n) * Math.cos(u) + Math.cos(n) * Math.sin(u) * c), s.a * r * (Math.cos(n) * Math.cos(u) - Math.sin(n) * Math.sin(u) * c)]; }
/* seen straight from above, in AU: the closest point is to the right */
const flat = (s, v, r = (1 - s.e ** 2) / (1 + s.e * Math.cos(v)), turn = 0) => [au(s) * r * Math.cos(v + turn), au(s) * r * Math.sin(v + turn)];
const speed = (s, r) => Math.sqrt(SUN * MASS * (2 / (r * au(s)) - 1 / au(s)) / AU) / 1000;                             // km/s
const nearest = s => au(s) * (1 - s.e), edge = 2 * SUN * MASS / C ** 2 / AU, ring = Math.sqrt(27) / 2 * edge;                 // in AU
/* how much the orbit turns per round, in arc minutes: Einstein's formula, and the same by following the star step by step */
const turn = (s, mass = MASS) => 6 * Math.PI * SUN * mass / (C ** 2 * au(s) * AU * (1 - s.e ** 2)) / DEG * 60;
function follow(s) { const m = SUN * MASS / C ** 2 / AU, p = au(s) * (1 - s.e ** 2), h = 1e-3, f = w => 1 / p - w + 3 * m * w * w; let w = (1 + s.e) / p, d = 0, a = 0, last = 0; for (;;) { last = d; const w0 = w, k1 = d, l1 = f(w), k2 = d + h / 2 * l1, l2 = f(w + h / 2 * k1), k3 = d + h / 2 * l2, l3 = f(w + h / 2 * k2), k4 = d + h * l3, l4 = f(w + h * k3); w = w0 + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); d += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); a += h; if (a > 4 && last > 0 && d <= 0) return (a - h * d / (d - last) - 2 * Math.PI) / DEG * 60; } }

/* ---------- the crashes ---------- */
/* a short sound of a crash: the pitch climbs, then it rings and fades. m1, m2 in Suns, z: how much the universe has stretched the wave */
const T = 4.925491e-6;
/* two neutron stars touch before they get as close as two black holes would, near the last stable orbit */
function pitch(m1, m2, z = 0) { const m = m1 + m2; if (m1 < 3) return 6 ** -1.5 / (Math.PI * m * T * (1 + z)); const eta = m1 * m2 / m ** 2, spin = Math.min(.95, 2 * Math.sqrt(3) * eta - 3.87 * eta * eta); return (1.5251 - 1.1568 * (1 - spin) ** .1292) / (2 * Math.PI * m * T * (1 + z)); }
function sound(c, rate, up = 1) { const { m1, m2, z } = c, chirp = (m1 * m2) ** .6 / (m1 + m2) ** .2 * T * (1 + z), top = pitch(m1, m2, z), long = 1.1, n = Math.round(rate * 1.7), out = new Float32Array(n); let ph = 0; const fade = Math.max(.05, 6 / (top * up)); for (let i = 0; i < n; i++) { const t = i / rate - long, tau = Math.max(-t, 0) / up; let f = tau > 0 ? (5 / (256 * tau)) ** .375 * chirp ** -.625 / Math.PI : top; f = Math.min(f, top); const a = t < 0 ? (f / top) ** (2 / 3) : Math.exp(-t / fade); ph += 2 * Math.PI * f * up / rate; out[i] = .6 * a * Math.sin(ph) * Math.min(1, i / rate / .05) * Math.min(1, (n - i) / rate / .05); } return out; }
const api = { AU, YEAR, SUN, C, FAR, MASS, STARS, au, weigh, place, sky, flat, speed, nearest, edge, ring, turn, follow, pitch, sound };
if (typeof module !== "undefined") module.exports = api; else root.BH = Object.assign(root.BH || {}, { galaxy: api });
})(typeof window === "undefined" ? globalThis : window);
