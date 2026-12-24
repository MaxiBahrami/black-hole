/* Sines, logarithms and powers that give the same digits in every browser.
   JavaScript promises exact rounding only for + - * / (and all browsers do it for square roots too). Math.sin, Math.exp and the others may differ in the last digit from browser to browser,
   and after thousands of steps of a walk one last digit changes everything. So here they are built from + - * / and square roots only.
   Method and constants: fdlibm, "Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved. Developed at SunPro, a Sun Microsystems, Inc. business. Permission to use, copy, modify, and distribute this software is freely granted, provided that this notice is preserved." */
(function (root) {
"use strict";
const BH = root.BH = root.BH || {}, X = BH.exact = {}, M = root.Math;
/* these are the same everywhere already. What is not in this list or below does not exist here, so nobody uses it by accident */
for (const k of ["PI", "LN2", "abs", "ceil", "floor", "round", "trunc", "sign", "max", "min", "sqrt", "imul", "clz32"]) X[k] = M[k];
const floor = M.floor, abs = M.abs, sqrt = M.sqrt, F = new Float64Array(1), B = new Uint32Array(F.buffer), LITTLE = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1, HI = LITTLE ? 1 : 0, LN_HI = 6.93147180369123816490e-01, LN_LO = 1.90821492927058770002e-10;
/* 2 to a whole power */
const two = k => { if (k < -1022) return two(k + 1000) * two(-1000); if (k > 1023) return two(k - 1000) * two(1000); F[0] = 0; B[HI] = (k + 1023) << 20; return F[0]; };

/* sine and cosine: turn the angle into a quarter circle (r + t, t is the tiny rest), then a short sum */
const sine = (r, t) => { const z = r * r, v = z * r; return r - ((z * (.5 * t - v * (8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))))) - t) - v * -1.66666666666666324348e-01); };
const cosine = (r, t) => { const z = r * r, h = .5 * z, w = 1 - h; return w + (((1 - w) - h) + (z * z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11))))) - r * t)); };
const turn = (x, quarter) => { if (!(abs(x) < 1e15)) return NaN; const n = floor(x * 6.36619772367581382433e-01 + .5); if (n > 524288 || n < -524288) x -= floor(x / 6.28318530717958647693) * 6.28318530717958647693; const k = n > 524288 || n < -524288 ? floor(x * 6.36619772367581382433e-01 + .5) : n;
  let a = x - k * 1.57079632673412561417e+00, w = k * 6.07710050630396597660e-11, b = a; a = b - w; w = k * 2.02226624879595063154e-21 - ((b - a) - w); const r = a - w, t = (a - r) - w; switch ((k + quarter) & 3) { case 0: return sine(r, t); case 1: return cosine(r, t); case 2: return -sine(r, t); default: return -cosine(r, t); } };
X.sin = x => turn(x, 0); X.cos = x => turn(x, 1);

X.exp = x => { if (x !== x) return NaN; if (x > 709.78) return Infinity; if (x < -745.2) return 0; const k = floor(x * 1.44269504088896338700 + .5), hi = x - k * LN_HI, lo = k * LN_LO, r = hi - lo, z = r * r, c = r - z * (1.66666666666666019037e-01 + z * (-2.77777777770155933842e-03 + z * (6.61375632143793436117e-05 + z * (-1.65339022054652515390e-06 + z * 4.13813679705723846039e-08)))); return (1 - ((lo - r * c / (2 - c)) - hi)) * two(k); };
X.log = x => { if (x !== x || x < 0) return NaN; if (x === 0) return -Infinity; if (x === Infinity) return x; let k = 0; if (x < 2.2250738585072014e-308) { x *= 18014398509481984; k = -54; } F[0] = x; let h = B[HI]; k += (h >>> 20) - 1023; h &= 0xfffff; const i = (h + 0x95f64) & 0x100000; B[HI] = h | (i ^ 0x3ff00000); k += i >>> 20;
  const f = F[0] - 1, s = f / (2 + f), z = s * s, R = z * (6.666666666666735130e-01 + z * (3.999999999940941908e-01 + z * (2.857142874366239149e-01 + z * (2.222219843214978396e-01 + z * (1.818357216161805012e-01 + z * (1.531383769920937332e-01 + z * 1.479819860511658591e-01)))))), q = .5 * f * f; return k * LN_HI - ((q - (s * (q + R) + k * LN_LO)) - f); };
/* whole powers by multiplying, the others with exp and log */
X.pow = (a, b) => { if (b === 2) return a * a; if (floor(b) === b && abs(b) <= 64) { let n = abs(b), p = 1, s = a; while (n) { if (n & 1) p *= s; s *= s; n >>= 1; } return b < 0 ? 1 / p : p; } if (b === .5) return sqrt(a); return a === 0 ? (b > 0 ? 0 : Infinity) : X.exp(b * X.log(a)); };
/* the third root: a good guess, then Newton makes it exact */
X.cbrt = a => { if (a === 0 || a !== a || abs(a) === Infinity) return a; const x = abs(a); let y = X.exp(X.log(x) / 3); y -= (y - x / (y * y)) / 3; return a < 0 ? -y : y; };
X.log2 = x => { F[0] = x; const k = (B[HI] >>> 20) - 1023; return x === two(k) ? k : X.log(x) / M.LN2; };
X.hypot = (a, b = 0, c = 0, d = 0) => sqrt(a * a + b * b + c * c + d * d);   // four numbers at most

const ANGLE = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800e+00], REST = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
X.atan = v => { if (v !== v) return v; let x = abs(v), i = -1; if (x > 1e17) return v > 0 ? ANGLE[3] : -ANGLE[3]; if (x >= .4375) { if (x < 1.1875) { if (x < .6875) { i = 0; x = (2 * x - 1) / (2 + x); } else { i = 1; x = (x - 1) / (x + 1); } } else if (x < 2.4375) { i = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { i = 3; x = -1 / x; } }
  const z = x * x, w = z * z, a = z * (3.33333333333329318027e-01 + w * (1.42857142725034663711e-01 + w * (9.09088713343650656196e-02 + w * (6.66107313738753120669e-02 + w * (4.97687799461593236017e-02 + w * 1.62858201153657823623e-02))))), b = w * (-1.99999999998764832476e-01 + w * (-1.11111104054623557880e-01 + w * (-7.69187620504482999495e-02 + w * (-5.83357013379057348645e-02 + w * -3.65315727442169155270e-02)))), y = i < 0 ? x - x * (a + b) : ANGLE[i] - ((x * (a + b) - REST[i]) - x); return v < 0 ? -y : y; };
X.atan2 = (y, x) => { if (x > 0) return X.atan(y / x); if (x < 0) return y < 0 ? X.atan(y / x) - M.PI : X.atan(y / x) + M.PI; return y > 0 ? M.PI / 2 : y < 0 ? -M.PI / 2 : 0; };
if (typeof module !== "undefined") module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);
