/* Repeat a measurement: a link carries the settings, the version of the method, a code for the recording and the result. Whoever opens it can measure again and compare. Only logic, no page. */
(function (root) {
"use strict";
const BH = root.BH = root.BH || {}, R = BH.repeat = {};
/* raise this number whenever measure.js, signal.js, phenom.js, tones.js or exact.js change what comes out (tests/repeat.test.js finds out). The README says what changed */
R.METHOD = 5;
/* the values that travel in the link: middle, lower end and upper end of each */
R.KEYS = ["m1", "m2", "chi", "d"];

/* a code of 16 signs for a list of bytes (FNV-1a, twice with another start). One other digit anywhere gives another code. It finds differences, it is no protection against cheating */
const code = R.code = feed => { let a = 0x811c9dc5, b = 0x1b873593; feed(v => { a = Math.imul(a ^ v, 0x01000193); b = Math.imul(b ^ v, 0x01000193) ^ (b >>> 15); }); return [a, b].map(v => (v >>> 0).toString(16).padStart(8, "0")).join(""); };
/* the recording: its times and the text of every detector, as they lie in the data file */
R.recording = (E, sites) => code(put => { for (const c of `${E.start} ${E.gps}`) put(c.charCodeAt(0)); for (const k of sites) if (E[k]) { put(k.charCodeAt(0)); for (let i = 0; i < E[k].length; i++) put(E[k].charCodeAt(i)); } });
/* the result: every number of every walker, to the last bit */
R.result = out => code(put => { for (const team of out) for (const x of team) for (const v of new Uint8Array(Float64Array.from(x).buffer)) put(v); });

const short = v => +(+v.toPrecision(7)).toFixed(6) || 0;
/* write a result into the parts of a link, and read it again. Whatever does not look exactly right counts as no result */
R.put = (q, c) => { q.set("method", c.method); q.set("rec", c.rec); q.set("code", c.code); q.set("got", R.KEYS.flatMap(k => c.got[k].map(short)).join("_")); return q; };
R.take = q => { const method = q.get("method") || "", rec = q.get("rec") || "", c = q.get("code") || "", got = (q.get("got") || "").split("_"); if (!/^[1-9]\d{0,3}$/.test(method) || !/^[0-9a-f]{16}$/.test(rec) || !/^[0-9a-f]{16}$/.test(c) || got.length !== 3 * R.KEYS.length || !got.every(v => /^-?\d{1,6}(\.\d{1,8})?$/.test(v))) return null;
  const o = {}; for (let i = 0; i < R.KEYS.length; i++) { const [m, lo, hi] = o[R.KEYS[i]] = got.slice(3 * i, 3 * i + 3).map(Number); if (lo > m || m > hi) return null; } return { method: +method, rec, code: c, got: o }; };

/* same: every bit is the same. close: middle and ends differ by less than NEAR of the length of the error bar, as two walks with other chance numbers do (we saw up to .15). far: more than that */
R.NEAR = .2;
R.compare = (theirs, mine) => { let off = 0, same = theirs.code === mine.code; for (const k of R.KEYS) { const a = theirs.got[k], b = mine.got[k], wide = Math.max(a[2] - a[1], b[2] - b[1]); a.forEach((v, i) => { const w = Math.abs(v - short(b[i])); if (w) { same = false; off = Math.max(off, wide ? w / wide : Infinity); } }); }
  return { answer: same ? "same" : off < R.NEAR ? "close" : "far", off, method: theirs.method === mine.method, rec: theirs.rec === mine.rec }; };
if (typeof module !== "undefined") module.exports = R;
})(typeof window !== "undefined" ? window : globalThis);
