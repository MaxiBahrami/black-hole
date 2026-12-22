/* The guide: moves you from stop to stop, asks, and explains. The tours themselves are in tours.js. */
(function () {
"use strict";
const S = BH.state, tr = BH.tr, $ = q => document.querySelector(q), box = $("#tour"), make = (tag, words, cls, ...args) => { const e = document.createElement(tag), text = words && tr(words, ...args); if (text) text.split(/_(\p{L}+)/u).forEach((t, i) => e.append(i % 2 ? Object.assign(document.createElement("sub"), { textContent: t }) : t)); if (cls) e.className = cls; return e; };
const formula = eq => { const p = make("p", "", "eq"); p.append(...make("p", "{0}", "", eq.replace("for every future path", tr("for every future path"))).childNodes); return p; };
const closeWelcome = () => { $("#welcome").hidden = true; document.body.classList.remove("welcoming"); };
let T = null, at = 0, given = [], before = null;
const link = t => location.href.split(/[?#]/)[0] + (BH.lang === "en" ? "" : "?lang=" + BH.lang) + "#tour=" + t.id;
function place(g) {
  $("#gas").checked = g.gas !== false; if (g.inside) { if (!(S.idea === "still" && S.mode === "fall" && S.r < S.rh && !S.ended)) { if (S.idea !== "still") BH.setIdea("still"); BH.inside(); } S.yaw = 2.7; S.pitch = 0; return; }
  const idea = g.idea || "still"; if (g.a) S.knobs.a = g.a; if (g.q) S.knobs.qn = g.q; if (S.idea !== idea || g.a || g.q) BH.setIdea(idea); S.paused = false;
  if (g.l !== undefined) { S.l = 26; BH.aim({ l: g.l, th: g.th, yaw: 0, pitch: 0 }); return; }
  if (g.fall || g.orbit) { BH.aim({ r: g.r, th: g.th, yaw: g.yaw || 0, pitch: 0 }); S.then = g.fall ? BH.fall : BH.orbit; } else BH.aim({ r: g.r, th: g.th, yaw: g.yaw || 0, pitch: 0 }); }
function show(focus) {
  const s = T.stops[at], done = given[at], head = make("div", "", "tourhead"), h = make("h2", s.title), row = make("div", "", "row"); h.tabIndex = -1;
  head.append(make("span", "{0}, stop {1} of {2}", "hint", tr(T.name + " tour"), at + 1, T.stops.length)); const x = make("button", "End tour", "quiet"); x.onclick = () => stop(); head.append(x);
  const bar = make("div", "", "steps"); T.stops.forEach((_, i) => bar.append(make("i", "", i <= at ? "on" : ""))); bar.setAttribute("aria-hidden", "true");
  const list = make("div", "", "answers"); s.answers.forEach((a, i) => { const b = make("button", a); if (done !== undefined) { b.disabled = true; if (i === s.right) { b.className = "good"; b.textContent = "✓ " + tr(a); } else if (i === done) { b.className = "bad"; b.textContent = "✗ " + tr(a); } } else b.onclick = () => answer(i); list.append(b); });
  const back = make("button", "Back"), next = make("button", at + 1 < T.stops.length ? "Next" : "Finish", done !== undefined ? "main" : ""); back.disabled = !at; back.onclick = () => go(at - 1); next.onclick = () => go(at + 1); row.append(back, next);
  const why = make("p", done === undefined ? "" : done === s.right ? "Right! {0}" : "Not quite. {0}", "why", done === undefined ? "" : tr(s.why)), text = make("p", s.text); text.id = "tourtext"; h.setAttribute("aria-describedby", "tourtext"); why.setAttribute("role", "status");
  box.replaceChildren(head, bar, h, text, ...(s.eq ? [formula(s.eq)] : []), make("p", s.ask, "ask"), list, why, row); if (focus) h.focus({ preventScroll: true }); box.scrollTop = focus ? 0 : box.scrollHeight; }
function answer(i) { given[at] = i; const s = T.stops[at]; if (s.then && s.then.fall) BH.fall(); show(); [...box.querySelectorAll(".row button")].at(-1).focus({ preventScroll: true }); }
function go(i) { if (i < 0) return; if (i >= T.stops.length) return finish(); at = i; S.then = null; place(T.stops[i].go); show(true); }
function finish() { const right = T.stops.filter((s, i) => given[i] === s.right).length, n = BH.TOURS.indexOf(T), more = BH.TOURS[n + 1], h = make("h2", "You made it!"), row = make("div", "", "row"); h.tabIndex = -1; S.then = null;
  const free = make("button", "Explore on my own", "main"); free.onclick = () => stop(); row.append(free); if (more) { const b = make("button", "Next: {0}", "", tr(more.name + " tour")); b.onclick = () => start(n + 1); row.append(b); } const c = make("button", "Copy link to this tour"); c.onclick = () => copy(T, c); row.append(c); const f = make("button", "Take its photo"); f.onclick = () => location.href = "photo.html"; row.append(f);
  box.replaceChildren(h, make("p", "You got {0} of {1} questions right. {2}", "", right, T.stops.length, tr(right > 6 ? "Excellent!" : right > 3 ? "Well done!" : "Take it again, it is short.")), make("p", "Now try your own ideas: throw light at the hole, make it spin, or watch two of them crash."), row); h.focus({ preventScroll: true }); }
async function copy(t, b) { try { await navigator.clipboard.writeText(link(t)); b.textContent = tr("Link copied"); } catch { b.textContent = link(t); } }
function start(n, first) { T = BH.TOURS[n]; given = []; before = before || { suns: S.suns, level: S.level, gas: $("#gas").checked, rate: S.rate, slide: $("#rate").value }; S.touring = true; S.suns = 4.3e6; S.level = n; S.rate = 4; $("#rate").value = 2; document.body.classList.add("touring"); closeWelcome(); box.hidden = false; $("#say").classList.remove("on"); go(first || 0); }
function stop() { S.then = null; S.touring = false; T = null; box.hidden = true; document.body.classList.remove("touring"); if (before) { S.suns = before.suns; S.rate = before.rate; $("#rate").value = before.slide; $("#gas").checked = before.gas; before = null; } if (location.hash.startsWith("#tour")) history.replaceState(null, "", location.pathname + location.search);
  if (S.ended || S.rh && S.r < S.rh || S.idea !== "still") { BH.setIdea("still"); BH.goTo("disk"); } $("#tours").focus({ preventScroll: true }); BH.paint(); }
const sunny = () => { const b = make("button", "From the Sun to a torn star"); b.append(make("small", "Test Einstein, then watch a black hole tear a star apart.")); b.onclick = () => location.href = "sun.html"; return b; };
function welcome() { const w = $("#welcome"), list = w.querySelector(".list"); list.replaceChildren(...BH.TOURS.map((t, i) => { const b = make("button", t.name + " tour"); b.append(make("small", t.about)); b.onclick = () => start(i); return b; }), sunny()); w.hidden = false; document.body.classList.add("welcoming"); if (!BH.focusLang) list.firstChild.focus({ preventScroll: true }); }
$("#tours").onclick = () => T ? stop() : $("#welcome").hidden ? welcome() : (closeWelcome()); $("#free").onclick = () => closeWelcome();
addEventListener("keydown", e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (!$("#welcome").hidden && e.key === "Escape") { closeWelcome(); return; } if (!T) return; if (e.key === "Escape") stop(); else if (e.key === "ArrowRight") { if (at + 1 < T.stops.length || given[at] !== undefined) go(at + 1); } else if (e.key === "ArrowLeft") go(at - 1); else if (/^[a-z ]$/i.test(e.key) && e.key.toLowerCase() !== "i") { if (e.target.tagName === "BUTTON") e.stopPropagation(); else { e.stopPropagation(); if (e.key === " ") e.preventDefault(); } return; } else return; e.preventDefault(); e.stopPropagation(); }, true);
const asked = new URLSearchParams(location.hash.slice(1)).get("tour"), n = BH.TOURS.findIndex(t => t.id === asked); if (n >= 0) start(n, Math.min(Math.max(new URLSearchParams(location.hash.slice(1)).get("stop") - 1 || 0, 0), 7)); else if (!location.hash) welcome();
const plain = BH.remember; BH.remember = () => T ? `#tour=${T.id}&stop=${at + 1}` : $("#welcome").hidden ? plain() : ""; if (BH.focusLang) { BH.focusLang(); BH.focusLang = null; }
addEventListener("hashchange", () => { const m = BH.TOURS.findIndex(t => location.hash === "#tour=" + t.id); if (m >= 0) start(m); });
Object.assign(BH, { tour: { start, stop, go, answer, where: () => ({ at, given: [...given], on: !!T }) } });
})();
