// Makes data/star.js: 500 dots of gas at rest, and the same star after it was torn apart.  node tools/star.js
const fs = require("fs"), path = require("path"), F = require("../sun.js"), quiet = Array.from(F.make(), v => Math.round(v * 1000)); globalThis.BH_STAR = quiet;
const s = F.send(1e6, .9 * F.tear(1e6), 4 * F.tear(1e6)); while (s.t < s.peri + 9) F.step(s, .03);
const c = [0, 1].map(k => { let q = 0; for (let i = 0; i < F.N; i++) q += s.x[3 * i + k] / F.N; return q; }), e = F.energy(s), torn = [], days = [];
for (let i = 0; i < F.N; i++) { torn.push(Math.round((s.x[3 * i] - c[0]) * 100), Math.round((s.x[3 * i + 1] - c[1]) * 100)); days.push(e[i] < 0 ? Math.round(F.back(s, [e[i]])[0] * 10) : 0); }
fs.writeFileSync(path.join(__dirname, "../data/star.js"), `/* Made by tools/star.js. STAR: 500 dots of a quiet star, in thousandths of its radius. TORN: the same dots after passing a hole of a million Suns, seen from above, in hundredths. BACK: when each dot comes back, in tenths of a day, 0 is never */
(function (w) { w.BH_STAR = [${quiet}]; w.BH_TORN = [${torn}]; w.BH_BACK = [${days}]; })(typeof window === "undefined" ? globalThis : window);\n`);
console.log("back:", days.filter(d => d).length, "first", Math.min(...days.filter(d => d)) / 10, "days");
