/* The higher tones of two crashing black holes. A crash sounds like an instrument: a main tone and quieter, higher ones, which say how unequal the two holes are and how the orbit is tilted.
   The published formula "IMRPhenomHM", L. London and others (arXiv:1708.00404): every higher tone is the main tone (phenom.js), stretched so that it fits both the slow start and the ringing at the end.
   How the last hole rings: fits by L. London and E. Fauchon-Jones (arXiv:1810.03550). Units of the total mass. m1 must be the heavier hole. */
(function (root) {
"use strict";
const Math = (root.BH = root.BH || {}).exact || require("./exact.js");   // the same digits in every browser
const BH = root.BH = root.BH || {}, PI = Math.PI; if (!BH.phenom) require("./phenom.js");
/* tone and fading of the ringing: a sum of size * exp(i turn) * kappa^n, with n = 0, 1, 2 ... */
const RING = { "2,2": [[1, 0], [1.557847, 2.903124], [1.95097051, 5.92097], [2.09971716, 2.760585], [1.4109466, 5.91434], [.41063923, 2.795235]],
  "2,1": [[.589113, .043525], [.18896353, 2.289868], [1.15012965, 5.810057], [6.04585476, 2.741967], [11.12627777, 5.84413], [9.34711461, 2.669372], [3.03838318, 5.791518]],
  "3,3": [[1.5, 0], [2.095657, 2.964973], [2.46964352, 5.996734], [2.66552551, 2.817591], [1.75836443, 5.932693], [.49905688, 2.781658]],
  "4,4": [[2, 0], [2.658908, 3.002787], [2.97825567, 6.050955], [3.2184235, 2.877514], [2.12764967, 5.989669], [.60338186, 2.830031]] };
const PARTS = Object.fromEntries(Object.entries(RING).map(([k, l]) => [k, l.map(([a, g]) => [a * Math.cos(g), a * Math.sin(g)])]));
const ring = BH.ring = (l, m, spin) => { const u = Math.pow(Math.log(2 - spin) / Math.log(3), 1 / (2 + l - m)); let x = 0, y = 0; const P = PARTS[l + "," + m]; for (let i = P.length - 1; i >= 0; i--) { x = x * u + P[i][0]; y = y * u + P[i][1]; } return [x, y]; };
/* how loud a tone is at the start, compared with the main tone. v: speed of the holes at this tone */
const START = { "3,3": (v, e, d) => .75 * Math.sqrt(5 / 7) * d * v, "4,4": (v, e) => 4 / 9 * Math.sqrt(10 / 7) * (1 - 3 * e) * v * v,
  "2,1": (v, e, d, s, a) => { const w = v * v * v * v; return Math.sqrt(2) / 3 * Math.hypot(v * d - v * v * 1.5 * (a + d * s) + v * v * v * d * (335 / 672 + e * 117 / 56) + w * (a * (3427 / 1344 - e * 2101 / 336) + d * s * (3427 / 1344 - e * 965 / 336) - d * PI), w * d * (.5 + 2 * .69314718056)); } };
const TURN = { 1: PI / 2, 2: 0, 3: -PI / 2, 4: PI };
/* all tones of one crash. Each has size(f) and phase(f), wave = size * exp(-i phase), at its own tone f */
BH.tones = (hole, list = [[2, 2], [3, 3], [4, 4], [2, 1]]) => { const W = BH.phenom(hole), { m1, m2, s1, s2 } = hole, e = W.eta, d = Math.sqrt(Math.max(1 - 4 * e, 0)), sum = (s1 + s2) / 2, gap = (s1 - s2) / 2, last = 2 * PI * (1 - W.lost), [w2, y2] = ring(2, 2, W.spin), F2 = w2 / last;
  return { W, list: list.map(([l, m]) => { if (l === 2 && m === 2) return { l, m, size: W.size, phase: W.phase, top: 0 };
    const [w, y] = ring(l, m, W.spin), F = w / last, R = F2 / F, g = W.bent(R, y / y2), early = 2 / m, H = START[l + "," + m], speed = Math.cbrt(2 * PI / m), h = f => H(speed * Math.cbrt(f), e, d, sum, gap);
    const a0 = .014 / R, a1 = (F2 - early * a0) / (F - a0), a2 = early * a0 - a0 * a1, amp = f => f <= a0 ? early * f : f <= F ? a1 * f + a2 : f - F + F2;
    const p0 = .018 / R, p1 = (F2 - early * p0) / (F - p0), p2 = early * p0 - p0 * p1, one = g(early * p0) / early - g(p1 * p0 + p2) / p1, two = g(p1 * F + p2) / p1 + one - g(R * F) / R;
    return { l, m, ring: F, top: F - F2, size: f => { const b = amp(f), A = W.size(b); if (!A) return 0; const under = h(early * f); return under ? A * Math.abs(h(f) * h(b) / under) : 0; },
      phase: f => TURN[m] + (f <= p0 ? g(early * f) / early : f <= F ? g(p1 * f + p2) / p1 + one : g(R * f) / R + two) - W.t0 * f }; }) }; };
if (typeof module !== "undefined") module.exports = BH.tones;
})(typeof window !== "undefined" ? window : globalThis);
