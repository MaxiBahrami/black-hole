/* A photo of a black hole, as the Event Horizon Telescope takes it at a wavelength of 1.3 mm.
   Light is followed exactly around a hole without spin (u'' = 3u2 - u) to a flat disk of thin, glowing gas.
   The gas circles down to r = 6 and spirals in from there. How brightly it glows at each distance is our own simple choice.
   Lengths are in units of GM/c2, angles on the sky in microarcseconds. */
(function (root) {
"use strict";
const BH = root.BH = root.BH || {}, F = BH.photo = {}, UAS = Math.PI / 180 / 3600 / 1e6, WAVE = 1.3e-3, GMC = 1476.625, PC = 3.0857e16, EARTH = 12742;
F.EARTH = EARTH;
/* mass in Suns, distance in parsec, ring: measured width with its error. EHT 2019 and 2022; mass and distance of our own hole: GRAVITY 2019-2022 */
F.HOLES = { m87: { suns: 6.5e9, far: 16.8e6, tilt: 17, turn: 270, ring: 42, err: 3 }, sgr: { suns: 4.3e6, far: 8277, tilt: 20, turn: 200, ring: 51.8, err: 2.3 } };
F.unit = (suns, far) => GMC * suns / (far * PC) / UAS;                   // GM/c2, seen from here
F.blur = km => WAVE / (km * 1e3) / UAS;                                  // the smallest thing a telescope of this size can show
F.round = suns => 2 * Math.PI * 6 ** 1.5 * GMC * suns / 299792458;       // seconds for one round at r = 6
F.mass = (ring, far, times) => ring * UAS * far * PC / times / GMC;      // the other way: from the ring to Suns

/* one ray for every aim distance: 1/r as a function of the angle travelled */
const STEP = .01, TURN = 960, BS = 1200, BMAX = 40; let rays = null;
const bAt = i => BMAX * (i / BS) ** 2;
function trace() { rays = new Float32Array(BS * TURN);
  for (let i = 1; i < BS; i++) { let u = 1e-9, w = 1 / bAt(i); const f = u => 3 * u * u - u;
    for (let j = 0; j < TURN; j++) { rays[i * TURN + j] = u; if (u < 0 || u > .5) { for (; j < TURN; j++) rays[i * TURN + j] = u < 0 ? -1 : 9; break; }
      const h = STEP, a1 = f(u), a2 = f(u + h / 2 * w), a3 = f(u + h / 2 * w + h * h / 4 * a1), a4 = f(u + h * w + h * h / 2 * a2), u1 = u + h * w + h * h / 6 * (a1 + a2 + a3); w += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); u = u1; } } }
const E6 = Math.sqrt(8 / 9), L6 = Math.sqrt(12);
/* light and colour shift of the gas: frequency here / frequency there. Lz: of the light, out: is the light on its way out? */
F.shift = (r, b, Lz, out) => { const f = 1 - 2 / r; let ut, up, ur = 0; if (r >= 6) { ut = 1 / Math.sqrt(1 - 3 / r); up = ut * r ** -1.5; } else { ut = E6 / f; up = L6 / r / r; ur = -Math.sqrt(Math.max(E6 * E6 - f * (1 + L6 * L6 / r / r), 0)); }
  return 1 / (ut - Lz * up - (out ? 1 : -1) * Math.sqrt(Math.max(1 - f * b * b / r / r, 0)) / f * ur); };
F.glow = r => Math.exp(-(((Math.log(r) - Math.log(F.peak)) / (r < F.peak ? .32 : .42)) ** 2)); F.peak = 3.4;

/* everything the picture needs, once for each hole: where each pixel's light left the gas (up to three times), and how strong it arrives */
F.scene = (hole, n = 192, wide = 160) => {
  if (!rays) trace(); const M = F.unit(hole.suns, hole.far), i0 = hole.tilt * Math.PI / 180, ci = Math.cos(i0), si = Math.sin(i0), rot = hole.turn * Math.PI / 180, R = new Float32Array(n * n * 3), A = new Float32Array(n * n * 3), W = new Float32Array(n * n * 3);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = ((x + .5) / n - .5) * wide / M, Y = (.5 - (y + .5) / n) * wide / M, b = Math.hypot(X, Y), al = Math.atan2(Y, X) + rot, ca = Math.cos(al), sa = Math.sin(al), q = Math.sqrt(b / BMAX) * BS, i = Math.floor(q), e = q - i; if (i < 1 || i > BS - 2) continue;
    let ph = Math.atan2(ci, -sa * si); if (ph < 0) ph += Math.PI;
    for (let c = 0; c < 3; c++, ph += Math.PI) { const s = ph / STEP, j = Math.floor(s), d = s - j; if (j > TURN - 3) break; const at = (k, m) => rays[(i + k) * TURN + j + m], u00 = at(0, 0), u10 = at(1, 0), u01 = at(0, 1), u11 = at(1, 1); if (Math.max(u00, u10, u01, u11) > .5 || Math.min(u00, u10, u01, u11) <= 0) break;
      const u = (u00 * (1 - e) + u10 * e) * (1 - d) + (u01 * (1 - e) + u11 * e) * d, r = 1 / u, out = u01 + u11 > u00 + u10, k = (y * n + x) * 3 + c, cp = Math.cos(ph), sp = Math.sin(ph);
      R[k] = r; A[k] = Math.atan2(sp * ca, cp * si - sp * sa * ci); W[k] = F.glow(r) * F.shift(r, b, -b * si * ca, out) ** 3; } }
  return { n, wide, M, R, A, W, hole }; };
/* brightness, when a brighter cloud stands at angle a and moves on by "sweep" while the shutter is open */
F.expose = (s, a = 0, sweep = 0, strength = 1.6) => { const N = s.n * s.n, out = new Float32Array(N), full = Math.min(Math.abs(sweep), 2 * Math.PI), m = Math.max(1, Math.ceil(full / .25)), T = 256, table = new Float32Array(T);
  for (let i = 0; i < T; i++) { let v = 0; for (let j = 0; j < m; j++) { const d = i / T * 2 * Math.PI - a - (j + .5) / m * full, w = Math.atan2(Math.sin(d), Math.cos(d)); v += Math.exp(-w * w / .5) / m; } table[i] = v; }
  for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) { const w = s.W[i * 3 + c]; if (!w) continue; const r = s.R[i * 3 + c], k = Math.floor((s.A[i * 3 + c] / 2 / Math.PI + 1) * T) % T; out[i] += w * (1 + strength * table[k] * Math.exp(-(((r - 6) / 2) ** 2))); } return out; };
/* the blur of a telescope: a bell curve, "fwhm" microarcseconds wide */
F.smooth = (img, n, wide, fwhm) => { const s = fwhm / 2.3548 * n / wide; if (s < .3) return img.slice(); const m = Math.min(Math.ceil(3 * s), 3 * n), k = Array.from({ length: 2 * m + 1 }, (_, i) => Math.exp(-.5 * ((i - m) / s) ** 2)), sum = k.reduce((a, b) => a + b); let a = img;
  for (const across of [true, false]) { const o = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; const p = across ? x : y; for (let i = Math.max(0, p - m); i <= Math.min(n - 1, p + m); i++) v += k[i - p + m] * a[across ? y * n + i : i * n + x]; o[y * n + x] = v / sum; } a = o; } return a; };
/* faint blotches that every real photo has; "seed" makes them the same again */
F.blotches = (n, wide, fwhm, seed) => { let s = seed; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, a = Float32Array.from({ length: n * n }, () => rnd() + rnd() + rnd() - 1.5), o = F.smooth(a, n, wide, fwhm); let q = 0; for (const v of o) q += v * v / o.length; q = Math.sqrt(q); return o.map(v => v / q); };
F.take = (img, n, wide, fwhm, seed, noise = .035) => { const o = F.smooth(img, n, wide, fwhm); let top = 0; for (const v of o) top = Math.max(top, v); const z = noise ? F.blotches(n, wide, fwhm, seed) : null; return o.map((v, i) => Math.max(0, v / top + (z ? noise * z[i] : 0))); };
/* width of the ring: brightest distance from the middle in 72 directions, averaged */
F.ring = (img, n, wide) => { const get = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (img[j * n + i] * (1 - a) + img[j * n + i + 1] * a) * (1 - b) + (img[(j + 1) * n + i] * (1 - a) + img[(j + 1) * n + i + 1] * a) * b; }; let cx = n / 2 - .5, cy = cx, r = 0;
  for (let k = 0; k < 6; k++) { let sx = 0, sy = 0; r = 0; for (let a = 0; a < 72; a++) { const c = Math.cos(a / 36 * Math.PI), s = Math.sin(a / 36 * Math.PI); let best = -1, at = 0; for (let q = n * .05; q < n * .4; q += .25) { const v = get(cx + q * c, cy + q * s); if (v > best) { best = v; at = q; } } r += at / 72; sx += at * c / 36; sy += at * s / 36; } cx += sx / 2; cy += sy / 2; } return { width: 2 * r * wide / n, x: (cx + .5) / n, y: (cy + .5) / n }; };
F.width = (img, n, wide) => F.ring(img, n, wide).width;
/* how dark the middle is, compared with the ring: 1 = no hole to be seen */
F.dip = (img, n, wide) => { const w = F.width(img, n, wide) * n / wide / 2, c = n / 2 | 0; if (w < 2) return 1; let s = 0; for (let a = 0; a < 72; a++) s += img[Math.round(c + w * Math.sin(a / 36 * Math.PI)) * n + Math.round(c + w * Math.cos(a / 36 * Math.PI))] / 72; return img[c * n + c] / s; };
/* what two telescopes at distance km measure together: the strength of one wave in the picture, averaged over all directions */
F.pair = (img, n, wide, kms) => { let all = 0; for (const v of img) all += v; const px = wide / n * UAS; return kms.map(km => { let q = 0; for (let d = 0; d < 6; d++) { const u = km * 1e3 / WAVE * 2 * Math.PI * px, a = Math.cos(d / 6 * Math.PI) * u, b = Math.sin(d / 6 * Math.PI) * u; let re = 0, im = 0; for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) { const v = img[y * n + x]; if (v) { const p = a * x + b * y; re += v * Math.cos(p); im += v * Math.sin(p); } } q += Math.hypot(re, im) / 6; } return q / all; }); };
if (typeof module !== "undefined") module.exports = F;
})(typeof window !== "undefined" ? window : globalThis);
