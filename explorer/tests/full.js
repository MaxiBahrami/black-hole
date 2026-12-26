// How well does a wave fit a recording, summed over every tone and without any shortcut? Slow, but there is nothing to go wrong. The tests compare the quick way of measure.js (Z.likely) with it:   const full = require("./full.js")(G, Z);   full(Ds, x)
module.exports = (G, Z) => {
const DF = G.RATE / G.N, ka = 640, n = 31361, tones = Float64Array.from({ length: n }, (_, i) => (ka + i) * DF);
const full = (Ds, v) => { const W = Z.parts(Math.exp(v[0]), v[1], v[2], v[3], tones), F = Z.feel(v[7], v[8], v[6]), L = Z.lean(v[5]); if (v.length > 10) L[1] = L[1].map(q => q * v[10]); const J = W.length, x = new Float64Array(5), y = new Float64Array(5);
  for (const D of Ds) { const s = D.site, t = v[9] - Z.early(s, v[7], v[8]), o = W.map((w, j) => { const a = F[s][0] * L[j][0] / v[4], b = -F[s][1] * L[j][1] / v[4]; return { re: w.re.map((r, i) => r * a - w.im[i] * b), im: w.re.map((r, i) => r * b + w.im[i] * a) }; });
    for (let i = 0; i < n; i++) { const c = 4 * DF / D.noise[ka + i], g = 2 * Math.PI * tones[i] * t, cs = Math.cos(g), sn = Math.sin(g), dr = (D.re[ka + i] * cs - D.im[ka + i] * sn) / G.RATE, di = (D.re[ka + i] * sn + D.im[ka + i] * cs) / G.RATE;
      for (let j = 0; j < J; j++) { const p = o[j].re[i], q = o[j].im[i], m = W[j].m; x[m] += c * (dr * p + di * q); y[m] += c * (di * p - dr * q); for (let k = j; k < J; k++) { const u = o[k].re[i], w = o[k].im[i], r = c * (p * u + q * w), e = c * (q * u - p * w), d = m - W[k].m; if (j === k) x[0] -= r / 2; else if (d < 0) { x[-d] -= r; y[-d] -= e; } else { x[d] -= r; y[d] += e; } } } } }
  return x[0] + Z.circle(x, y); };
return full; };
