/* The wave of two crashing black holes with its higher tones: the published formula "IMRPhenomXHM".
   Main tone: G. Pratten and others (arXiv:2001.11412). Higher tones: C. Garcia-Quiros and others (arXiv:2001.10914). Fitted to supercomputer simulations of about 500 crashes.
   This file is made by a program (tools/wave) from the official source code in LIGO's LALSuite, so that no number was copied by hand. The names are the same as there. Please change the program, not this file.
   Copyright (C) 2018 Geraint Pratten, Sascha Husa; 2019 Marta Colleoni, Cecilio Garcia Quiros. Turned into JavaScript and shortened in December 2026 by Maximilian (github.com/MaxiBahrami/black-hole).
   Free software under the GNU General Public License, version 3 or (at your option) any later version. There is no warranty. See the file LICENSE.
   Units of the total mass. m1 must be the heavier hole. */
(function (root) {
"use strict";
const Math = (root.BH = root.BH || {}).exact || require("./exact.js"), X = Math, BH = root.BH;   // the same digits in every browser
const { pow, sqrt, cbrt, log, exp, floor, atan, atan2, sin, cos, abs } = X, tanh = x => x > 300 ? 1 : 1 - 2 / (exp(2 * x) + 1), fabs = abs, LAL_PI = X.PI, LAL_PI_4 = X.PI / 4, LAL_PI_2 = X.PI / 2, LAL_TWOPI = 2 * X.PI, LAL_GAMMA = 0.577215664901532860606512090082402431, LAL_LN2 = X.LN2, LAL_MSUN_SI = 1, LAL_MTSUN_SI = 1, LAL_MRSUN_SI = 1;
const NULL = null, TRUE = 1, FALSE = 0, XLAL_SUCCESS = 0, DEBUG = 0, NMAX_INSPIRAL_COEFFICIENTS = 15, FALSE_ZERO = 1e-15, N_MAX_COEFFICIENTS_PHASE_INS = 15, N_MAX_COEFFICIENTS_PHASE_INTER = 6, N_MAX_COEFFICIENTS_PHASE_RING = 8, N_MAX_COEFFICIENTS_AMPLITUDE_INS = 3, N_MAX_COEFFICIENTS_AMPLITUDE_INTER = 8, N_MAX_COEFFICIENTS_AMPLITUDE_RING = 6, N_MAX_COEFFICIENTS_AMPLITUDE_RDAUX = 4;
const XLAL_EINVAL = 1, XLAL_EDOM = 2, XLAL_EFUNC = 3, XLALPrintError = () => { throw new Error("IMRPhenomXHM: this wave is not possible"); }, XLAL_ERROR = XLALPrintError, XLAL_ERROR_REAL8 = XLALPrintError, cabs = XLALPrintError, gsl_fcmp = (a, b, e) => abs(a - b) > e * X.max(abs(a), abs(b)) ? 1 : 0, snprintf = (a, b, c, v) => String(v).length, fmod = (a, b) => a - b * X.trunc(a / b), round = x => X.sign(x) * floor(abs(x) + .5), isnan = x => x !== x;
const RE = z => typeof z === "number" ? z : z.re, IM = z => typeof z === "number" ? 0 : z.im, CPLX = f => { const p = f(0); return { re: p, im: f(1) - p }; };
/* a small set of equations with several unknowns */
const gsl_vector_alloc = n => new Float64Array(n), gsl_vector_set = (v, i, x) => { v[i] = x; }, gsl_vector_get = (v, i) => v[i], gsl_matrix_alloc = (n, m) => { const a = []; for (let i = 0; i < n; i++) a.push(new Float64Array(m)); return a; }, gsl_matrix_set = (a, i, j, x) => { a[i][j] = x; }, gsl_permutation_alloc = () => [];
const gsl_linalg_LU_decomp = (a, p) => { const n = a.length; for (let i = 0; i < n; i++) p[i] = i; for (let k = 0; k < n; k++) { let b = k; for (let i = k + 1; i < n; i++) if (abs(a[i][k]) > abs(a[b][k])) b = i; if (b !== k) { const r = a[k], o = p[k]; a[k] = a[b]; a[b] = r; p[k] = p[b]; p[b] = o; } for (let i = k + 1; i < n; i++) { const f = a[i][k] /= a[k][k]; for (let j = k + 1; j < n; j++) a[i][j] -= f * a[k][j]; } } };
const gsl_linalg_LU_solve = (a, p, b, x) => { const n = a.length; for (let i = 0; i < n; i++) { let v = b[p[i]]; for (let j = 0; j < i; j++) v -= a[i][j] * x[j]; x[i] = v; } for (let i = n - 1; i >= 0; i--) { let v = x[i]; for (let j = i + 1; j < n; j++) v -= a[i][j] * x[j]; x[i] = v / a[i][i]; } };
/*STRUCTS*/
const powers_of_lalpi = NEW.IMRPhenomX_UsefulPowers(), powers_of_lalpiHM = NEW.IMRPhenomX_UsefulPowers();
/* ---- from here on: made from the official source code ---- */
