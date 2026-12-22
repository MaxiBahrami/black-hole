/* Small drawing tools for the pages with graphs. */
(function () {
"use strict";
const INK = "#f3ede4", SOFT = "#b9b0a4", L = 56, R = 16, T = 12, B = 34;
const crisp = c => { const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width), h = Math.round(r.height); if (c.width !== w * d || c.height !== h * d) { c.width = w * d; c.height = h * d; } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.font = "12px " + getComputedStyle(document.body).fontFamily; g.lineCap = g.lineJoin = "round"; return { g, w, h }; };
function axes(q, xs, ys, X, Y, name) { const { g, w, h } = q; g.strokeStyle = "#ffffff1f"; g.fillStyle = SOFT; g.lineWidth = 1; g.textAlign = "center"; for (const [v, s] of xs) { g.beginPath(); g.moveTo(X(v), T); g.lineTo(X(v), h - B); g.stroke(); g.fillText(s, Math.min(X(v), w - 24), h - B + 14); } g.fillText(name, (L + w - R) / 2, h - 5); g.textAlign = "right"; for (const [v, s] of ys) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - R, Y(v)); g.stroke(); g.fillText(s, L - 7, Y(v) + 4); } g.textAlign = "left"; }
const dot = (g, x, y, c, r = 5.5) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = "#0d0c0f"; g.lineWidth = 2; g.stroke(); };
const line = (g, c, pts, wide = 2, dash = []) => { g.strokeStyle = c; g.lineWidth = wide; g.setLineDash(dash); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]); };
function glow(g, x, y, r, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r * 4); q.addColorStop(0, `rgba(255,250,240,${a})`); q.addColorStop(.22, `rgba(255,240,215,${a * .8})`); q.addColorStop(.4, `rgba(180,200,255,${a * .18})`); q.addColorStop(1, "rgba(180,200,255,0)"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill(); }
Object.assign(window.BH = window.BH || {}, { draw: { INK, SOFT, HOT: "#ffb45e", BLUE: "#6fb1ff", L, R, T, B, crisp, axes, dot, line, glow } });
})();
