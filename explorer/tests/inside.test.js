// What someone falling in sees: how big is the black part of the view? Compare the picture's method with the exact answer.
const P = require("../physics.js"); let bad = 0;
const k = { M: 1, a: 0, q: 0 };
for (const r of [6, 3, 2.2, 1.9, 1.2, .5]) {
  const x = [r, 0, 0], v = -Math.sqrt(2 / r), u = [1, v, 0, 0], g = P.metric(x, k);          // fell from rest very far away: dt/dtau = 1/(1+sqrt(2/r)) + ... in these coordinates
  const A = -1 + g.H, B = 2 * g.H * v, C = v * v * (1 + g.H) + 1; u[0] = (-B - Math.sqrt(B * B - 4 * A * C)) / (2 * A); if (!(u[0] > 0) || Math.abs(A) < 1e-9) u[0] = -C / B;
  const e = P.tetrad(x, u, k).e, dark = al => { const d = [-Math.cos(al), 0, Math.sin(al)], n = [0, 1, 2, 3].map(i => e[0][i] - d[0] * e[1][i] - d[1] * e[2][i] - d[2] * e[3][i]), p = P.lower(g, n); let s = [0, ...x, p[1], p[2], p[3]], inside = r < 2;
    if (inside && -p[0] <= 1e-6) return true; for (let i = 0; i < 6000; i++) { const w = P.flow(s, p[0], k), a = P.radius(s.slice(1, 4), 0), n = P.step(s, p[0], k, -.02 * a * (inside ? 1 : Math.min(1, Math.max(.05, (a - 2) / a * 2.5))) / Math.hypot(w[1], w[2], w[3])), b = P.radius(n.slice(1, 4), 0);
      if (inside && b > 2.003) inside = false; if (b < a && b < 2.06) return true; if (b > 60) return false; s = n; } return true; };
  let lo = 0, hi = Math.PI; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; dark(m) ? lo = m : hi = m; }
  // exact: for this observer E' = (1 - sqrt(2/r) cos) and L = r sin, black edge where L/E = sqrt(27)
  let a = 0, b = Math.PI; const V = Math.sqrt(2 / r), isDark = t => { const en = 1 - V * Math.cos(t), im = r * Math.sin(t); if (en <= 0) return true; return r > 3 ? Math.cos(t) > V && im / en < Math.sqrt(27) : !(im / en < Math.sqrt(27) && Math.cos(t) < V); };
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; isDark(m) ? a = m : b = m; } const got = lo * 180 / Math.PI, want = a * 180 / Math.PI, ok = Math.abs(got - want) < .3; if (!ok) bad++;
  let wrong = 0; for (let d = 1; d < 180; d++) if (Math.abs(d - want) > .5 && dark(d * Math.PI / 180) !== (d < want)) wrong++; if (wrong) bad++;
  console.log((ok ? "ok   " : "FAIL ") + `r = ${r}: dark part ends ${got.toFixed(2)}° from straight down, exact ${want.toFixed(2)}°, wrong angles ${wrong} of 179`); }
process.exit(bad ? 1 : 0);
