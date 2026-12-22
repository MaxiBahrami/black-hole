/* How sharp the live view is: automatic, beautiful or fast. And a small speed meter. Used by index.html and merger.html. */
(function () {
"use strict";
const BH = window.BH, tr = BH.tr, get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const MODES = { auto: "Automatic", fine: "Beautiful", fast: "Fast" }, asked = new URLSearchParams(location.search), kept = get("bh-picture"); let mode = MODES[asked.get("picture")] ? asked.get("picture") : MODES[kept] ? kept : "auto", meter = asked.has("speed") || get("bh-speed") === "1";
let sum = 0, n = 0, drawn = 0, since = 0, view = null, last = 0; try { last = +sessionStorage.getItem("bh-scale"); } catch {}
 const top = () => mode === "fast" ? .6 : 1;

BH.speed = {
  /* the size of one step along the light, compared with the distance. Small steps are exact, large steps are fast */
  step: spin => mode === "fine" ? .08 : mode === "fast" ? .16 : view && view.scale < .5 ? .15 : spin ? .13 : .1,
  /* after every drawn picture: real is the time since the last one, in seconds. Slow chip: fewer pixels. Fast chip: more */
  drawn(v, real) { if (!view && last > 0) v.scale = Math.min(v.scale, last); view = v; drawn++; if (mode === "fine") { v.scale = 1; return; } if (v.scale > top()) v.scale = top(); if (real >= 2) return;   // a pause, not a slow picture
    sum += real; n++; if (n < 24 && !(n >= 6 && sum > 1)) return; const a = sum / n; n = sum = 0; 
    if (a > .030) v.scale = Math.max(a > .06 ? .12 : Math.min(.3, v.scale), v.scale * Math.max(a > .15 ? .45 : .75, .024 / a)); else if (a < .0235) v.scale = Math.min(top(), v.scale * 1.08);
    try { sessionStorage.setItem("bh-scale", v.scale); } catch {} },   // the next page starts where this one ended
  get mode() { return mode; }, set mode(m) { mode = m; set("bh-picture", m); sum = n = 0; if (view) view.scale = m === "fast" ? .6 : 1; if (BH.state) BH.state.dirty = true; paint(); } };

/* the choice, in the panel with language and movement */
const make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text || "" }, more), row = make("div", "", { className: "row" }), box = document.querySelector("#settings"), buttons = {};
row.setAttribute("role", "group"); row.setAttribute("aria-label", tr("Picture")); for (const [id, name] of Object.entries(MODES)) { const b = buttons[id] = make("button", tr(name)); b.onclick = () => { BH.speed.mode = id; }; row.append(b); }
const tick = make("input", "", { type: "checkbox", id: "meterOn", checked: meter }), label = make("label"), checks = make("div", "", { className: "checks" }), out = make("div", "", { id: "meter", hidden: !meter }); label.append(tick, " " + tr("Show the speed")); checks.append(label); out.setAttribute("aria-hidden", "true"); document.body.append(out);
tick.onchange = () => { meter = tick.checked; out.hidden = !meter; set("bh-speed", meter ? "1" : "0"); };
box.querySelector("#describe").before(make("h2", tr("Picture")), row, checks);
function paint() { for (const [id, b] of Object.entries(buttons)) b.setAttribute("aria-pressed", id === mode); } paint();
setInterval(() => { const now = performance.now(), per = drawn / (now - since) * 1000; since = now; drawn = 0; if (meter && view) out.textContent = tr("{0} pictures per second, {1}% of full size", Math.round(per), Math.round(view.scale * 100)); }, 1000);
})();
