/* The physics of the eclipse page and the torn star. No drawing here, so that Node can test it. */
(function (root) {
"use strict";
if (typeof module !== "undefined") try { require("./data/star.js"); } catch {}
const G = 6.6743e-11, C = 2.99792458e8, SUN = 1.98841e30, R = 6.957e8, ARC = 180 / Math.PI * 3600, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647, normal = r => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());

/* ---------- light beside the Sun ---------- */
/* how far a star moves on the sky, in arc seconds. x: distance from the middle of the Sun, in radii of the Sun. how: 0 no bending, .5 Newton, 1 Einstein */
const EDGE = 4 * G * SUN / (C * C * R) * ARC, shift = (x, how = 1) => how * EDGE / x;
/* the same without the short formula: follow the light in small steps through Einstein's equation u'' + u = 3 m u² */
function follow(x) { const m = G * SUN / (C * C * R), h = 1e-3, f = u => 3 * m * u * u - u; let u = 1 / x, v = 0, a = 0; for (;;) { const k1 = v, l1 = f(u), k2 = v + h / 2 * l1, l2 = f(u + h / 2 * k1), k3 = v + h / 2 * l2, l3 = f(u + h / 2 * k2), k4 = v + h * l3, l4 = f(u + h * k3), n = u + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); if (n <= 0) { a += h * u / (u - n); break; } u = n; v += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); a += h; } return (2 * a - Math.PI) * ARC; }
/* seven stars on two photo plates. The plate is never perfect: every star has a small error */
const STARS = [[1.55, .7], [-1.15, 1.6], [-2.35, -.55], [.6, -2.6], [2.9, -1.35], [-1.7, -3.1], [1.35, 3.6]];
const plates = (seed, noise = .12) => { const r = random(seed); for (let i = 0; i < 5; i++) r(); return STARS.map(([x, y]) => { const d = Math.hypot(x, y); return { x, y, d, moved: shift(d) + noise * normal(r) }; }); };
/* the best shift at the edge from many stars: least squares for shift = E / x */
const edge = list => list.reduce((s, p) => s + p.moved / p.d, 0) / list.reduce((s, p) => s + 1 / p.d ** 2, 0);
const closest = e => [0, .5, 1].reduce((a, b) => Math.abs(b * EDGE - e) < Math.abs(a * EDGE - e) ? b : a);

/* ---------- a star near a black hole ---------- */
/* In here the star has mass 1 and radius 1, and gravity has strength 1. One unit of time is then 26.6 minutes for our Sun */
const UNIT = Math.sqrt(R ** 3 / (G * SUN)), tear = suns => Math.cbrt(suns), hole = suns => 2 * G * SUN * suns / (C * C) / R, whole = (R * C * C / (2 * G * SUN)) ** 1.5;
/* the first piece comes back after this many seconds, when the star passed at the distance rp */
const first = (suns, rp = tear(suns)) => 2 * Math.PI * suns / (2 * suns / rp ** 2) ** 1.5 * UNIT;

const N = 500, H = .28, K = .4242, KERNEL = 21 / (16 * Math.PI * H ** 3), A = new Float64Array(N * 3), rho = new Float64Array(N), P = new Float64Array(N), near = new Int32Array(N * N), dist = new Float64Array(N * N);
/* gas in 500 dots: they pull on each other, and where it is crowded the gas pushes back */
function forces(s, drag) { const { x, v } = s, m = 1 / N; let n = 0; A.fill(0); rho.fill(m * KERNEL);
  for (let i = 0; i < N; i++) { const a = i * 3, xi = x[a], yi = x[a + 1], zi = x[a + 2]; let ax = 0, ay = 0, az = 0; for (let j = i + 1; j < N; j++) { const b = j * 3, dx = x[b] - xi, dy = x[b + 1] - yi, dz = x[b + 2] - zi, r2 = dx * dx + dy * dy + dz * dz, e = r2 + .02, g = m / (e * Math.sqrt(e)); ax += g * dx; ay += g * dy; az += g * dz; A[b] -= g * dx; A[b + 1] -= g * dy; A[b + 2] -= g * dz;
      if (r2 < 4 * H * H) { const r = Math.sqrt(r2), q = r / H, w = KERNEL * m * (1 - q / 2) ** 4 * (2 * q + 1); rho[i] += w; rho[j] += w; near[n] = i * N + j; dist[n++] = r; } } A[a] += ax; A[a + 1] += ay; A[a + 2] += az; }
  for (let i = 0; i < N; i++) P[i] = K * rho[i] ** (-1 / 3);                         // pressure / density², for a gas with 5/3
  for (let k = 0; k < n; k++) { const i = near[k] / N | 0, j = near[k] % N, a = i * 3, b = j * 3, r = Math.max(dist[k], 1e-6), q = r / H, w = -KERNEL / H * 5 * q * (1 - q / 2) ** 3, dx = x[a] - x[b], dy = x[a + 1] - x[b + 1], dz = x[a + 2] - x[b + 2], vr = (v[a] - v[b]) * dx + (v[a + 1] - v[b + 1]) * dy + (v[a + 2] - v[b + 2]) * dz;
    let f = P[i] + P[j]; if (vr < 0) { const mu = H * vr / (r * r + .01 * H * H), ro = .5 * (rho[i] + rho[j]); f += (-.5 * mu * .8 + mu * mu) / ro; } f *= -m * w / r; A[a] += f * dx; A[a + 1] += f * dy; A[a + 2] += f * dz; A[b] -= f * dx; A[b + 1] -= f * dy; A[b + 2] -= f * dz; }
  if (s.suns) for (let i = 0; i < N; i++) { const a = i * 3, r2 = x[a] ** 2 + x[a + 1] ** 2 + x[a + 2] ** 2, g = -s.suns / (Math.max(r2, 1e-3) * Math.sqrt(Math.max(r2, 1e-3))); A[a] += g * x[a]; A[a + 1] += g * x[a + 1]; A[a + 2] += g * x[a + 2]; }
  if (drag) for (let i = 0; i < 3 * N; i++) A[i] -= drag * v[i]; }
function step(s, h, drag = 0) { const { x, v } = s; if (!s.ready) { forces(s, drag); s.a = A.slice(); s.ready = true; } for (let i = 0; i < 3 * N; i++) { v[i] += .5 * h * s.a[i]; x[i] += h * v[i]; } forces(s, drag); s.a.set(A); for (let i = 0; i < 3 * N; i++) v[i] += .5 * h * s.a[i]; s.t += h; }
/* a quiet star: start with dots on shells, then let them find their place. That takes a second, so the result is kept in data/star.js, see tools/star.js */
function make() { const x = new Float64Array(3 * N), v = new Float64Array(3 * N); for (let i = 0; i < N; i++) { const r = .95 * Math.pow((i + .5) / N, .55), z = 1 - 2 * ((i * .7548776662) % 1), f = 2 * Math.PI * ((i * .5698402910) % 1), q = Math.sqrt(1 - z * z); x.set([r * q * Math.cos(f), r * q * Math.sin(f), r * z], 3 * i); } const s = { x, v, t: 0, suns: 0 }; for (let i = 0; i < 500; i++) step(s, .04, i < 350 ? 1.5 : 4); return x; }
let quiet = null; const star = () => { quiet = quiet || (root.BH_STAR ? Float64Array.from(root.BH_STAR, v => v / 1000) : make()); return { x: quiet.slice(), v: new Float64Array(3 * N), t: 0, suns: 0 }; };
/* send the star towards the hole. rp: the closest distance. from: where it starts. rp = 0 means straight in. The speed is the speed of something that fell from far away */
function send(suns, rp, from) { const s = star(), u = Math.sqrt(2 * suns / from), side = rp ? Math.sqrt(2 * suns * rp) / from : 0, inwards = -Math.sqrt(Math.max(u * u - side * side, 0)), nu = rp ? -Math.acos(clamp(2 * rp / from - 1, -1, 1)) : 0, c = Math.cos(nu), n = Math.sin(nu); s.suns = suns; s.rp = rp; s.edge = hole(suns); s.gone = new Uint8Array(N); s.left = N; s.touch = 0;
  { const d = Math.tan(nu / 2); s.peri = rp ? -Math.sqrt(2 * rp ** 3 / suns) * (d + d ** 3 / 3) : Math.sqrt(2 / suns) / 3 * from ** 1.5; }              // when it is closest
  for (let i = 0; i < N; i++) { const a = 3 * i; s.x[a] += from * c; s.x[a + 1] += from * n; s.v[a] = inwards * c - side * n; s.v[a + 1] = inwards * n + side * c; } return s; }
/* what crosses the edge is gone. touch: how long the star was when its first dot arrived, compared with a quiet star */
function swallow(s) { let far = 0, close = 1e99; for (let i = 0; i < N; i++) { if (s.gone[i]) continue; const r = Math.hypot(s.x[3 * i], s.x[3 * i + 1], s.x[3 * i + 2]); far = Math.max(far, r); close = Math.min(close, r); } if (close > s.edge) return; if (!s.touch) s.touch = Math.max((far - close) / 1.58, 1);
  for (let i = 0; i < N; i++) if (!s.gone[i] && Math.hypot(s.x[3 * i], s.x[3 * i + 1], s.x[3 * i + 2]) < s.edge) { s.gone[i] = 1; s.left--; s.x.set([1e7 + 10 * i, 0, 0], 3 * i); s.v.fill(0, 3 * i, 3 * i + 3); } }
/* which dots still hold together? Start in the densest place, and keep what cannot fly away from it */
function kept(s) { const { x, v } = s, m = 1 / N; let best = 0; for (let i = 1; i < N; i++) if (rho[i] > rho[best]) best = i; let inside = new Uint8Array(N).fill(0), c = [x[3 * best], x[3 * best + 1], x[3 * best + 2]], w = [0, 0, 0], n = 0; for (let i = 0; i < N; i++) if (Math.hypot(x[3 * i] - c[0], x[3 * i + 1] - c[1], x[3 * i + 2] - c[2]) < .8) { inside[i] = 1; n++; for (let k = 0; k < 3; k++) w[k] += v[3 * i + k]; } w = w.map(q => q / n);
  for (let round = 0; round < 12; round++) { const next = new Uint8Array(N); let n2 = 0; const c2 = [0, 0, 0], w2 = [0, 0, 0]; for (let i = 0; i < N; i++) { let pot = 0; for (let j = 0; j < N; j++) if (inside[j] && j !== i) pot -= m / Math.sqrt((x[3 * i] - x[3 * j]) ** 2 + (x[3 * i + 1] - x[3 * j + 1]) ** 2 + (x[3 * i + 2] - x[3 * j + 2]) ** 2 + .02); if (.5 * ((v[3 * i] - w[0]) ** 2 + (v[3 * i + 1] - w[1]) ** 2 + (v[3 * i + 2] - w[2]) ** 2) + pot < 0) { next[i] = 1; n2++; for (let k = 0; k < 3; k++) { c2[k] += x[3 * i + k]; w2[k] += v[3 * i + k]; } } }
    const same = n2 === n; inside = next; n = n2; if (!n) break; w = w2.map(q => q / n); if (same) break; } return { list: inside, n, part: n / N }; }
/* energy of every dot in the pull of the hole: below zero it comes back */
const energy = s => Array.from({ length: N }, (_, i) => .5 * (s.v[3 * i] ** 2 + s.v[3 * i + 1] ** 2 + s.v[3 * i + 2] ** 2) - s.suns / Math.hypot(s.x[3 * i], s.x[3 * i + 1], s.x[3 * i + 2]));
/* when they come back, in days */
const back = (s, e = energy(s)) => e.filter(q => q < 0).map(q => 2 * Math.PI * s.suns / (-2 * q) ** 1.5 * UNIT / 86400).sort((a, b) => a - b);
/* how long the cloud is, in widths of the star when it was round */
function length(s) { let c = [0, 0, 0]; for (let i = 0; i < 3 * N; i++) c[i % 3] += s.x[i] / N; const d = Float64Array.from({ length: N }, (_, i) => Math.hypot(s.x[3 * i] - c[0], s.x[3 * i + 1] - c[1], s.x[3 * i + 2] - c[2])).sort(); return d[Math.floor(.95 * N)]; }
const api = { G, C, SUN, R, EDGE, shift, follow, STARS, plates, edge, closest, UNIT, tear, hole, whole, first, N, step, make, star, send, swallow, kept, energy, back, length, density: () => rho };
if (typeof module !== "undefined") module.exports = api; else root.BH = Object.assign(root.BH || {}, { sun: api });
})(typeof window === "undefined" ? globalThis : window);
