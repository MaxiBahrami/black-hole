/* The atlas: what the list of all crashes means, and everything one can do with it: filter, sort, count, download, compare with the official list. No drawing here, so the tests can use it. The data is in data/atlas.js */
(function () {
"use strict";
const W = typeof window === "undefined" ? globalThis : window, BH = W.BH = W.BH || {}, D = W.BH_ATLAS || require("./data/atlas.js") && W.BH_ATLAS, N = D.names;
/* The quantities. at: the place in the official list. made: computed here, from the middle values. log: steps of ×10 suit it better */
const Q = {
  m1: { at: 0, name: "Heavier object", unit: "Suns", log: true, about: "Mass of the heavier object before the crash." },
  m2: { at: 1, name: "Lighter object", unit: "Suns", log: true, about: "Mass of the lighter object before the crash." },
  mt: { at: 2, name: "Both together", unit: "Suns", log: true, about: "Mass of both objects together before the crash." },
  mc: { at: 3, name: "Chirp mass", unit: "Suns", log: true, about: "One number made from both masses. The wave shows it best, so its error is small." },
  mf: { at: 4, name: "After the crash", unit: "Suns", log: true, about: "Mass of the object that is left after the crash." },
  chi: { at: 5, name: "Spin along the orbit", unit: "", about: "Do the objects turn in the same direction as their orbit? 1 is fully with it, −1 fully against it. Scientists call it effective spin, χeff." },
  d: { at: 6, name: "Distance", unit: "Mpc", log: true, about: "How far away it was, judged by how weak the wave arrived (luminosity distance). 1 Mpc is one million parsec, or 3.26 million light years." },
  z: { at: 7, name: "Redshift", unit: "", about: "How much the wave was stretched on its way to us." },
  snr: { at: 8, name: "Signal strength", unit: "", log: true, about: "How loud the signal is compared with the noise. Scientists write SNR." },
  far: { at: 9, name: "False alarms per year", unit: "", log: true, about: "How often noise alone would look this good. A smaller number is better." },
  p: { at: 10, name: "Chance that it is real", unit: "", about: "The chance that the signal came from space, and not from noise in the detector." },
  t: { name: "Date", unit: "", about: "When the wave passed the Earth." },
  q: { name: "Lighter divided by heavier", unit: "", made: true, about: "1 means that both are equally heavy. Computed here from the two middle values, so it has no error bar." },
  e: { name: "Mass turned into waves", unit: "Suns", made: true, about: "Both together, minus what is left. Computed here from the two middle values, so it is rough and has no error bar." }
};
/* GPS time has no leap seconds: 17 until the end of 2016, 18 since then */
const utc = gps => new Date((gps + 315964800 - (gps < 1167264018 ? 17 : 18)) * 1000), year = gps => { const d = utc(gps), y = d.getUTCFullYear(), a = Date.UTC(y, 0, 1); return y + (d - a) / (Date.UTC(y + 1, 0, 1) - a); };
const round = (v, n) => +v.toFixed(n);
const LIST = D.rows.map((r, i) => { const v = r.slice(5), c = { i, name: r[0], version: r[1], from: r[2], seen: r[3], gps: r[4], v: {} }; for (const [k, q] of Object.entries(Q)) if (q.at !== undefined) c.v[k] = v[q.at];
  c.v.t = [year(c.gps), null, null, 2, 0]; c.v.q = c.v.m1 && c.v.m2 ? [round(c.v.m2[0] / c.v.m1[0], 2), null, null, 2, 0] : null; c.v.e = c.v.mt && c.v.mf && !c.v.mf[4] ? [round(c.v.mt[0] - c.v.mf[0], 1), null, null, 1, 0] : null;
  c.kind = !c.v.m2 ? "none" : c.v.m2[0] < 3 ? "light" : "holes"; return c; });
const KINDS = { holes: "Both above 3 Suns: black holes", light: "One below 3 Suns: maybe a neutron star", none: "Masses not published" }, LISTS = [...new Set(LIST.map(c => c.from))];
/* The filter: only what is set counts. A crash without a value can't pass a filter on that value */
const EMPTY = { find: "", kind: "", from: "", snr: 0, far: 0, lo: 0, hi: 0 };
const pass = (c, f) => (!f.find || c.name.toLowerCase().includes(f.find.trim().toLowerCase())) && (!f.kind || c.kind === f.kind) && (!f.from || c.from === f.from) && (!f.snr || c.v.snr && c.v.snr[0] >= f.snr) && (!f.far || !!c.v.far && c.v.far[0] <= f.far) && (!f.lo || !!c.v.mt && c.v.mt[0] >= f.lo) && (!f.hi || !!c.v.mt && c.v.mt[0] <= f.hi);
const filter = (f, list = LIST) => list.filter(c => pass(c, { ...EMPTY, ...f }));
/* sort by one quantity; crashes without it always come last */
const sort = (list, k, up) => { const g = c => k === "name" ? c.name : c.v[k] && c.v[k][0]; return [...list].sort((a, b) => { const x = g(a), y = g(b); if (x === null || y === null) return (x === null) - (y === null) || a.gps - b.gps; return (x < y ? -1 : x > y ? 1 : 0) * (up ? 1 : -1) || a.gps - b.gps; }); };
/* the ends of an axis, from all crashes, so that it stays the same while you filter */
const ends = (k, log) => { const v = LIST.map(c => c.v[k] && c.v[k][0]).filter(x => x !== null && (!log || x > 0)), a = Math.min(...v), b = Math.max(...v); if (log) { const r = Math.pow(b / a, .04); return [a / r, b * r]; } const r = (b - a) * .04; return [a >= 0 ? Math.max(0, a - r) : a - r, b + r]; };
const canLog = k => k !== "t" && LIST.every(c => !c.v[k] || c.v[k][0] > 0);
/* how many crashes in each step. A value on a border belongs to the step above it */
const bins = (list, k, log, n = 24) => { const [a, b] = ends(k, log), at = v => log ? Math.log(v / a) / Math.log(b / a) : (v - a) / (b - a), back = x => log ? a * Math.pow(b / a, x) : a + (b - a) * x, out = [...Array(n)].map((_, i) => ({ from: back(i / n), to: back((i + 1) / n), holes: 0, light: 0, none: 0 })); let left = 0; for (const c of list) { const v = c.v[k]; if (!v) { left++; continue; } out[Math.min(n - 1, Math.floor(at(v[0]) * n))][c.kind]++; } return { out, left }; };
/* marks for an axis */
const marks = (a, b, log, most = 7) => { const out = []; if (log) { const all = []; for (let e = Math.floor(Math.log10(a)); e <= Math.ceil(Math.log10(b)); e++) for (const m of [1, 2, 5]) all.push([+(m * Math.pow(10, e)).toPrecision(1), m]); const ok = all.filter(([v]) => v >= a && v <= b), tens = ok.filter(([, m]) => m === 1); if (ok.length <= most) return ok.map(q => q[0]); const s = Math.ceil(tens.length / most); return tens.filter((_, i) => i % s === 0).map(q => q[0]); }
  const raw = (b - a) / most, p = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 5, 10].map(m => m * p).find(s => s >= raw); for (let v = Math.ceil(a / step) * step; v <= b + step * 1e-9; v += step) out.push(+v.toPrecision(12)); return out; };
/* the table for other programs. The columns have the official names; what we computed says so. Lines with # are notes: pandas.read_csv(file, comment="#") */
const csv = (list, note) => { const cell = v => v === null || v === undefined ? "" : /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v), limit = ["", "<=", ">="], keys = Object.keys(Q).filter(k => Q[k].at !== undefined);
  const head = ["name", "version", "catalog", "detectors", "gps", "utc", ...keys.flatMap(k => [N[Q[k].at], N[Q[k].at] + "_lower", N[Q[k].at] + "_upper", N[Q[k].at] + "_limit"]), "mass_ratio_computed", "radiated_mass_computed", "url"];
  const rows = list.map(c => [c.name, c.version, c.from, c.seen, c.gps, utc(c.gps).toISOString(), ...keys.flatMap(k => c.v[k] ? [c.v[k][0], c.v[k][1], c.v[k][2], limit[c.v[k][4]]] : [null, null, null, ""]), c.v.q && c.v.q[0], c.v.e && c.v.e[0], url(c)]);
  return [`# Crashes from GWTC, saved from gwosc.org on ${D.day}. ${list.length} of ${LIST.length}. Filter: ${note || "none"}`, "# Licence: CC BY 4.0. This research has made use of data or software obtained from the Gravitational Wave Open Science Center (gwosc.org), a service of the LIGO Scientific Collaboration, the Virgo Collaboration, and KAGRA.", "# Masses in solar masses (source frame), distance in Mpc, false alarm rate per year. _lower and _upper are 90% credible intervals. Empty: not published. Columns that end with _computed come from the middle values and are not official.", head.join(","), ...rows.map(r => r.map(cell).join(","))].join("\n") + "\n"; };
const url = c => `https://gwosc.org/eventapi/html/${c.from}/${c.name}/v${c.version}/`;
/* our copy against the official list (https://gwosc.org/eventapi/json/GWTC/), value by value */
const OFFICIAL = "https://gwosc.org/eventapi/json/GWTC/";
const compare = events => { const theirs = new Map(Object.values(events).map(e => [e.commonName, e])), out = { values: 0, added: [], gone: [], changed: [] }, mine = new Set(LIST.map(c => c.name)), same = (a, b) => (a ?? null) === (b ?? null); for (const n of theirs.keys()) if (!mine.has(n)) out.added.push(n);
  for (const c of LIST) { const e = theirs.get(c.name); if (!e) { out.gone.push(c.name); continue; } let ok = same(e.version, c.version) && same(e.GPS, c.gps) && same(e["catalog.shortName"], c.from); for (const q of Object.values(Q)) if (q.at !== undefined) { const n = N[q.at], v = c.v[Object.keys(Q).find(k => Q[k] === q)]; if (v) out.values++; if (!same(e[n], v && v[0]) || !same(e[n + "_lower"], v && v[1]) || !same(e[n + "_upper"], v && v[2])) ok = false; } if (!ok) out.changed.push(c.name); } return out; };
/* everything you chose, in a link: only what is not the usual */
const USUAL = { view: "plot", x: "m1", y: "m2", lx: 1, ly: 1, bars: 1, by: "t", up: 0, pick: "", ...EMPTY };
const steps = k => k !== "count" && Q[k].log && canLog(k) ? 1 : 0;   // the usual kind of axis for a quantity
const pack = s => { const q = new URLSearchParams(), usual = { ...USUAL, lx: steps(s.x), ly: steps(s.y) }; for (const [k, v] of Object.entries(usual)) if (s[k] !== v) q.set(k, s[k]); q.set("data", D.day); return "#" + q; };
const unpack = hash => { const q = new URLSearchParams(hash.replace(/^#/, "")), s = { ...USUAL }, one = (k, ok) => { const v = q.get(k); if (v !== null && ok(v)) s[k] = typeof USUAL[k] === "number" ? +v : v; }, number = v => v !== "" && isFinite(v) && +v >= 0 && +v < 1e6, bit = v => v === "0" || v === "1", has = (o, v) => Object.prototype.hasOwnProperty.call(o, v), known = v => has(Q, v); one("view", v => v === "table"); one("x", known); one("y", v => known(v) || v === "count"); s.lx = steps(s.x); s.ly = steps(s.y); ["lx", "ly", "bars", "up"].forEach(k => one(k, bit)); one("by", v => known(v) || v === "name"); one("pick", v => LIST.some(c => c.name === v)); one("find", v => v.length < 40); one("kind", v => has(KINDS, v)); one("from", v => LISTS.includes(v)); ["snr", "far", "lo", "hi"].forEach(k => one(k, number)); if (!canLog(s.x)) s.lx = 0; if (s.y === "count" || !canLog(s.y)) s.ly = 0; return { s, data: q.get("data") }; };
/* the crashes that anybody can measure on the page "Measure a crash": the first six, and the 20 newer ones of tools/twenty.txt */
const KNOWN = ["GW150914", "GW190412", "GW190521", "GW190814", "GW200129_065458", "GW250114_082203"], NEWER = ["GW230627_015337", "GW230927_153832", "GW231028_153006", "GW231123_135430", "GW231206_233901", "GW231226_101520", "GW240615_113620", "GW240621_195059", "GW240920_124024", "GW240925_005809", "GW241011_233834", "GW241102_124058", "GW241127_061008", "GW250119_190238", "GW250207_115645", "GW250328_054027", "GW250331_013448", "GW250813_021200", "GW250830_102418", "GW251014_113323"];
BH.atlas = { KNOWN, NEWER, Q, LIST, KINDS, LISTS, EMPTY, USUAL, OFFICIAL, day: D.day, utc, filter, sort, ends, canLog, steps, bins, marks, csv, url, compare, pack, unpack };
if (typeof module !== "undefined") module.exports = BH.atlas;
})();
