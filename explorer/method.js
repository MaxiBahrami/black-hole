/* The method page: our six results beside the published ones, as a picture and as a table. The numbers come from data/results.js (tools/results.js) and data/atlas.js, never by hand. */
(function () {
"use strict";
const W = window.RESULTS, LIST = BH.atlas.LIST, $ = q => document.querySelector(q), OURS = "#a8500a", THEIRS = "#2a6fc9", DIGITS = { m1: 1, m2: 1, mc: 1, chi: 2, d: 0 }, minus = s => String(s).replace("-", "−");
const read = all => Object.entries(all.list).map(([name, o]) => { const v = LIST.find(c => c.name === name).v; return { name, short: name.split("_")[0], ours: o.got, theirs: Object.fromEntries(Object.keys(o.got).map(k => [k, v[k] && [v[k][0], v[k][0] + v[k][1], v[k][0] + v[k][2], v[k][3]]])), agree: o.agree, snr: [Math.hypot(...o.snr).toFixed(1), v.snr[0].toFixed(v.snr[3])] }; }), events = read(W), T = window.TWENTY, newer = read(T);
const say = ([m, lo, hi], n) => `${minus(m.toFixed(n))} +${(hi - m).toFixed(n)} −${(m - lo).toFixed(n)}`;

/* ---------- the picture: four small graphs, one quantity each ---------- */
const svg = (tag, more, text) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const [k, v] of Object.entries(more)) e.setAttribute(k, v); if (text !== undefined) e.textContent = text; return e; };
const PANELS = [["m1", "Heavier mass m₁, Suns", 15, 150, [20, 50, 100], true], ["m2", "Lighter mass m₂, Suns", 1.8, 110, [2, 5, 10, 20, 50, 100], true], ["chi", "Spin along the orbit χeff", -.7, .7, [-.5, 0, .5], false], ["d", "Distance, Mpc", 130, 8000, [200, 500, 1000, 2000, 5000], true]];
const WIDE = 380, LEFT = 82, RIGHT = 12, TOP = 28, ROW = 34;
for (const [k, title, a, b, marks, log] of PANELS) { const h = TOP + events.length * ROW + 24, f = log ? Math.log : v => v, X = v => LEFT + (f(v) - f(a)) / (f(b) - f(a)) * (WIDE - LEFT - RIGHT), box = svg("svg", { viewBox: `0 0 ${WIDE} ${h}`, role: "img", "aria-label": `${title}. The numbers are in the table below.` }); box.append(svg("text", { x: 0, y: 14, class: "head" }, title));
  for (const v of marks) { box.append(svg("line", { x1: X(v), x2: X(v), y1: TOP, y2: h - 22, stroke: "#e4ddd2" }), svg("text", { x: X(v), y: h - 7, "text-anchor": "middle" }, minus(v))); }
  events.forEach((e, i) => { const y = TOP + i * ROW + ROW / 2, g = svg("g", {}); g.append(svg("title", {}, `${e.name}, ${title}. This lab: ${say(e.ours[k], DIGITS[k])}. Published: ${say(e.theirs[k], e.theirs[k][3])}`), svg("rect", { x: 0, y: y - ROW / 2, width: WIDE, height: ROW, fill: "transparent" }), svg("text", { x: 0, y: y + 4, class: "name" }, e.short));
    [[e.ours[k], OURS, y - 6], [e.theirs[k], THEIRS, y + 6]].forEach(([[m, lo, hi], c, at]) => g.append(svg("line", { x1: X(lo), x2: X(hi), y1: at, y2: at, stroke: c, "stroke-width": 3, "stroke-linecap": "round" }), svg("circle", { cx: X(m), cy: at, r: 4.5, fill: c, stroke: "#fff", "stroke-width": 2 }))); box.append(g); });
  $("#panels").append(box); }

/* ---------- the table ---------- */
const cell = (e, k) => { const td = document.createElement("td"); (k === "snr" ? e.snr : [say(e.ours[k], Math.max(DIGITS[k], e.theirs[k] ? e.theirs[k][3] : 0)), e.theirs[k] ? say(e.theirs[k], e.theirs[k][3]) : "not given"]).forEach(t => { const s = document.createElement("span"); s.className = "pm"; s.textContent = t; td.append(s); }); return td; };
for (const [id, l] of [["#numbers", events], ["#newer", newer]]) $(id + " tbody").append(...l.map(e => { const r = document.createElement("tr"), th = document.createElement("th"); th.scope = "row"; th.textContent = e.short; r.append(th, ...["m1", "m2", "mc", "chi", "d", "snr"].map(k => cell(e, k))); return r; }));
const outside = l => l.flatMap(e => Object.keys(e.ours).filter(k => e.theirs[k] && (e.theirs[k][0] < e.ours[k][1] || e.theirs[k][0] > e.ours[k][2])).map(k => `${e.short} (${k})`)), out = outside(events), all = events.length * Object.keys(events[0].ours).length;
$("#inside").textContent = out.length ? `${all - out.length} of ${all} published medians lie inside our 90% intervals. Outside: ${out.join(", ")}.` : `All ${all} published medians (eight quantities for each of the six events) lie inside our 90% intervals.`;
$("#version").textContent = W.method; $("#steps").textContent = W.steps.toLocaleString("en"); $("#seed").textContent = W.seed; $("#agree").textContent = Math.max(...events.map(e => e.agree)).toFixed(3);
{ const n = newer.reduce((s, e) => s + Object.values(e.theirs).filter(Boolean).length, 0), o = outside(newer); $("#inside2").textContent = `${n - o.length} of ${n} published medians lie inside our 90% intervals. The other ${o.length} belong to ${new Set(o.map(t => t.split(" ")[0])).size} events: ${o.join(", ")}.`; $("#agree2").textContent = Math.max(...newer.map(e => e.agree)).toFixed(3); T.apart.forEach((v, i) => $("#apart" + (2 + i)).textContent = Math.round(100 * v)); }
$("#print").onclick = () => print();
})();
