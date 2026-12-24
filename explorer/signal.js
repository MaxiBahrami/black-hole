/* The real recording: from noise to a black hole crash. The same steps as LIGO's own tutorials:
   measure the noise, make every tone equally loud, then slide the computed wave along the data ("matched filter"). */
(function (root) {
"use strict";
const Math = (root.BH = root.BH || {}).exact || require("./exact.js");   // the same digits in every browser
const BH = root.BH = root.BH || {}, M = BH.merge || require("./merge.js"), G = BH.signal = {}, PI = Math.PI;
G.RATE = 4096; G.N = 131072; G.START = 1126259447 - 1126259462.4;   // time 0 is 09:50:45.4 UTC on 14 September 2015
const N = G.N, RATE = G.RATE, HALF = N / 2, DF = RATE / N;

G.fft = BH.fft;
const ramp = (x, a, b) => { const u = Math.min(Math.max((x - a) / (b - a), 0), 1); return u * u * (3 - 2 * u); };
const band = (f, low, high) => ramp(f, low * .85, low * 1.1) * (1 - ramp(f, high * .92, high * 1.12));

/* one detector: the recording x, its tones, and how loud the noise is at every tone */
G.detector = text => { let x; if (typeof text === "string") { const s = atob(text), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); x = Float64Array.from(new Float32Array(b.buffer)); } else x = text;
  const n = 4 * RATE, segs = [], win = new Float64Array(n); let power = 0; for (let i = 0; i < n; i++) { win[i] = .5 - .5 * Math.cos(2 * PI * i / n); power += Math.pow(win[i], 2); }
  // the noise in pieces of 4 seconds. The two pieces with the crash (always between 14 and 16 seconds) don't count: otherwise the crash looks 5% weaker, because its own loud tones pass for noise
  for (let s = 0; s + n <= N; s += n / 2) { if (s < 16 * RATE && s + n > 14 * RATE) continue; const re = new Float64Array(n), im = new Float64Array(n); let mean = 0; for (let i = 0; i < n; i++) mean += x[s + i] / n; for (let i = 0; i < n; i++) re[i] = (x[s + i] - mean) * win[i]; G.fft(re, im); segs.push(Float64Array.from({ length: n / 2 + 1 }, (_, i) => (Math.pow(re[i], 2) + Math.pow(im[i], 2)) * 2 / RATE / power)); }
  // the middle value of the 13 other pieces, so a short disturbance hardly counts. The middle of random loudness is smaller than its mean: for an odd number of pieces by 1 - 1/2 + 1/3 - ... + 1/pieces (for very many this is ln 2)
  let small = 0; for (let i = 1; i <= segs.length; i++) small += (i % 2 ? 1 : -1) / i;
  const rough = Float64Array.from({ length: n / 2 + 1 }, (_, i) => { const v = segs.map(s => s[i]).sort((a, b) => a - b); return v[v.length >> 1] / small; });
  /* 13 pieces give a jagged line, and jagged noise makes the measurement 27% too sure of itself. Real noise is smooth, except for a few sharp tones. So take the mean of all neighbours within 2 Hz, but leave the sharp tones (3 times louder than the middle of their neighbours) as they are, and out of the mean */
  const mid = rough.map((v, i) => { const a = rough.slice(Math.max(0, i - 8), i + 9), top = 3 * a.slice().sort()[a.length >> 1]; if (v > top) return v; let sum = 0, count = 0; for (const u of a) if (u <= top) { sum += u; count++; } return sum / count; });
  const noise = new Float64Array(HALF + 1); for (let i = 0; i <= HALF; i++) { const u = i * n / N, k = Math.min(Math.floor(u), n / 2 - 1); noise[i] = mid[k] + (mid[k + 1] - mid[k]) * (u - k); }
  const re = Float64Array.from(x, (v, i) => v * ramp(Math.min(i, N - 1 - i), 0, RATE)), im = new Float64Array(N); G.fft(re, im);
  return { x, re, im, noise }; };

const back = (D, gain) => { const re = new Float64Array(N), im = new Float64Array(N); for (let k = 1; k < HALF; k++) { const g = gain(k * DF, k); if (!g) continue; re[k] = D.re[k] * g; im[k] = D.im[k] * g; re[N - k] = re[k]; im[N - k] = -im[k]; } G.fft(re, im, true); for (let i = 0; i < N; i++) re[i] /= N; return re; };
const spread = y => { let s = 0; const a = 2 * RATE, b = 12 * RATE; for (let i = a; i < b; i++) s += Math.pow(y[i], 2); return Math.sqrt(s / (b - a)); };
/* keep only the tones from low to high. white: make every tone of the noise equally loud first */
G.clean = (D, { low = 35, high = 350, white = true } = {}) => { const y = back(D, (f, k) => band(f, low, high) / (white ? Math.sqrt(D.noise[k] * RATE / 2) : 1)); return { y, spread: spread(y) }; };

/* the computed wave as LIGO would feel it, tone by tone, loudest moment at place 0 (it wraps around) */
G.template = (p0, mpc) => { const p = M.sort(p0), e = M.earth({ m: p.m1 + p.m2 }, mpc), W = BH.phenom(p), re = new Float64Array(N), im = new Float64Array(N), c = RATE / 2 * e.strain * e.second;
  for (let k = Math.ceil(18 / DF); k < HALF; k++) { const f = k * DF * e.second, a = W.size(f) * c; if (!a && f > .2) break; const q = W.phase(f); re[k] = a * Math.cos(q); im[k] = -a * Math.sin(q); }
  return { re, im, earth: e }; };

/* slide the wave along each recording: how many times louder than chance, and when */
G.fit = (Ds, p, mpc, { low = 30, high = 1000, near = .1 } = {}) => { const T = G.template(p, mpc), out = Ds.map(D => {
    const re = new Float64Array(N), im = new Float64Array(N); let own = 0; const a = Math.ceil(low / DF), b = Math.floor(high / DF);
    for (let k = a; k <= b; k++) { const w = 4 * DF / RATE / RATE / D.noise[k]; re[k] = w * (D.re[k] * T.re[k] + D.im[k] * T.im[k]); im[k] = w * (D.im[k] * T.re[k] - D.re[k] * T.im[k]); own += w * (Math.pow(T.re[k], 2) + Math.pow(T.im[k], 2)); }
    G.fft(re, im, true); const norm = Math.sqrt(own), c = Math.round((0 - G.START) * RATE), r = Math.round(near * RATE); let at = c, best = 0;
    for (let i = c - r; i <= c + r; i++) { const v = Math.hypot(re[i], im[i]) / norm; if (v > best) { best = v; at = i; } }
    return { snr: best, at, time: at / RATE + G.START, turn: Math.atan2(im[at], re[at]), size: best / norm, re, im, norm }; });
  return { T, out, net: Math.hypot(...out.map(o => o.snr)) }; };
/* the fitted wave, treated exactly like the recording, so the two can be laid on top of each other */
G.drawn = (D, F, i, { low = 35, high = 350, white = true } = {}) => { const { T } = F, o = F.out[i], W = { re: new Float64Array(N), im: new Float64Array(N) };
  for (let k = 1; k < HALF; k++) { const a = o.turn - 2 * PI * k * (o.at % N) / N, c = Math.cos(a) * o.size, s = Math.sin(a) * o.size; W.re[k] = T.re[k] * c - T.im[k] * s; W.im[k] = T.re[k] * s + T.im[k] * c; }
  return back(W, (f, k) => band(f, low, high) / (white ? Math.sqrt(D.noise[k] * RATE / 2) : 1)); };

/* how alike the two recordings are when Hanford's is moved earlier by ms and turned over */
G.alike = (h, l, ms, a = -.2, b = .05) => { let x = 0, p = 0, q = 0; for (let i = Math.round((a - G.START) * RATE); i < (b - G.START) * RATE; i++) { const j = i + ms / 1000 * RATE, k = Math.floor(j), u = j - k, A = -(h[k] * (1 - u) + h[k + 1] * u), B = l[i]; x += A * B; p += A * A; q += B * B; } return x / Math.sqrt(p * q); };

/* time and tone in one picture: loudness for each moment (columns) and tone (rows, low to high) */
G.picture = (y, a, b, cols, rows, low = 30, high = 400) => { const out = new Float32Array(cols * rows); for (let r = 0; r < rows; r++) { const f = low * Math.pow(high / low, r / (rows - 1)), w = 8 / (2 * PI * f), n = Math.ceil(3 * w * RATE / 1.414), step = 2 * PI * f / RATE; let s2 = 0; for (let i = -n; i <= n; i++) s2 += Math.exp(-(Math.pow(i / RATE / w, 2)) * 2); 
    const C = new Float64Array(2 * n + 1), Q = new Float64Array(2 * n + 1); for (let i = -n; i <= n; i++) { const g = Math.exp(-(Math.pow(i / RATE / w, 2))) / Math.sqrt(s2 / 2); C[i + n] = g * Math.cos(step * i); Q[i + n] = g * Math.sin(step * i); }
    for (let c = 0; c < cols; c++) { const m = Math.round((a + (b - a) * (c + .5) / cols - G.START) * RATE); let p = 0, q = 0; for (let i = -n; i <= n; i++) { const v = y[m + i] || 0; p += v * C[i + n]; q += v * Q[i + n]; } out[r * cols + c] = (p * p + q * q) / 2; } } return out; };

/* sound: up = how many hertz every tone is moved up (LIGO moves its own recordings up by 400) */
G.sound = (y, a, b, up = 0) => { const re = Float64Array.from(y), im = new Float64Array(N); if (up) { G.fft(re, im); for (let k = 1; k < HALF; k++) { re[k] *= 2 / N; im[k] *= 2 / N; } re[0] = im[0] = 0; for (let k = HALF; k < N; k++) re[k] = im[k] = 0; G.fft(re, im, true); }
  const i0 = Math.round((a - G.START) * RATE), n = Math.round((b - a) * RATE), out = new Float32Array(n); let top = 1e-300; for (let i = 0; i < n; i++) { const w = 2 * PI * up * i / RATE; out[i] = up ? re[i0 + i] * Math.cos(w) - im[i0 + i] * Math.sin(w) : re[i0 + i]; }
  for (const v of out) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) out[i] *= .8 / top * ramp(i, 0, RATE * .1) * ramp(n - 1 - i, 0, RATE * .1);
  const fine = new Float32Array(n * 8), taps = Array.from({ length: 8 }, (_, s) => Array.from({ length: 24 }, (_, j) => { const x = j - 11 - s / 8; return x ? Math.sin(PI * x) / (PI * x) * Math.pow(Math.cos(PI * x / 25), 2) : 1; }));   // 8 times more points, because phones refuse slow recordings
  for (let i = 0; i < n; i++) for (let s = 0; s < 8; s++) { let v = 0; for (let j = 0; j < 24; j++) v += (out[i + j - 11] || 0) * taps[s][j]; fine[i * 8 + s] = v; } return fine; };

if (typeof module !== "undefined") module.exports = G;
})(typeof window !== "undefined" ? window : globalThis);
