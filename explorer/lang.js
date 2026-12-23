/* Languages, calm mode, and help for people who use a keyboard or a screen reader. Loaded first, on all pages.
   The words are in lang/sv.js and lang/fr.js: the English text on the left, the translation on the right. */
(function () {
"use strict";
const BH = window.BH = window.BH || {}, NAMES = { en: "English", sv: "Svenska", fr: "Français" }, WORDS = window.BH_WORDS || {};
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const asked = new URLSearchParams(location.search).get("lang"), mine = (navigator.languages || [navigator.language || "en"]).map(l => l.slice(0, 2).toLowerCase()).find(l => NAMES[l]);
if (NAMES[asked]) keep.set("bh-lang", asked);
const lang = BH.lang = NAMES[asked] ? asked : NAMES[keep.get("bh-lang")] ? keep.get("bh-lang") : mine || "en", words = WORDS[lang] || {}, missing = BH.missing = new Set();
const calm = keep.get("bh-calm"); BH.calm = calm === null ? matchMedia("(prefers-reduced-motion:reduce)").matches : calm === "1";

/* decimal comma, and the small spaces that Swedish and French want */
const dec = BH.dec = s => lang === "en" ? String(s) : String(s).replace(/(\d)\.(?=\d)/g, "$1,").replace(/(\d) ?%/g, "$1\u00a0%");
const neat = BH.neat = s => lang === "fr" ? s.replace(/ ([?!:;»])/g, "\u202f$1").replace(/« /g, "«\u202f") : s;
/* tr("At r = {0} M", 3): the text in the chosen language, with the numbers put in */
const tr = BH.tr = (text, ...args) => { let s = text; if (lang !== "en" && text && text !== "{0}") { if (words[text] === undefined) missing.add(text); else s = neat(words[text]); } return args.length ? s.replace(/\{(\d)\}/g, (_, i) => dec(args[i])) : s; };

/* the fixed texts in the page */
document.documentElement.lang = lang;
if (lang !== "en") { document.title = tr(document.title); const m = document.querySelector("meta[name=description]"); m.content = tr(m.content);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, n => /SCRIPT|STYLE/.test(n.parentNode.tagName) || !/\p{L}{2}/u.test(n.data) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  while (walk.nextNode()) { const n = walk.currentNode, s = n.data.trim(); n.data = n.data.replace(s, () => tr(s)); }
  for (const e of document.querySelectorAll("[aria-label]")) e.setAttribute("aria-label", tr(e.getAttribute("aria-label"))); }

/* the ring at the top left goes to the home page. That page is not in the saved copy, so without internet the ring is not a link */
{ const home = document.createElement("a"), at = () => { if (navigator.onLine === false) home.removeAttribute("href"); else home.href = "../"; }; home.id = "home"; home.setAttribute("aria-label", tr("Home page"));
  home.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="9.5"/><path d="M1.5 19.5C8 22 24 18.5 30.5 12.5"/></svg>'; at(); addEventListener("online", at); addEventListener("offline", at); document.querySelector("header").prepend(home); }

/* language and movement: one button at the top, one small panel */
const make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text || "" }, more), open = make("button", "", { id: "lang", className: "quiet" }), box = make("section", "", { id: "settings", className: "panel", hidden: true });
open.append(make("span", NAMES[lang], { className: "long" }), make("span", lang.toUpperCase(), { className: "short" })); open.setAttribute("aria-label", tr("Language and movement") + ", " + NAMES[lang]); open.setAttribute("aria-expanded", "false"); box.setAttribute("aria-label", tr("Language and movement"));
const list = make("div", "", { className: "row" }); for (const [id, name] of Object.entries(NAMES)) { const b = make("button", name, { lang: id }); b.setAttribute("aria-pressed", id === lang); b.onclick = () => { keep.set("bh-lang", id); const u = new URL(location.href); u.searchParams.delete("lang"); if (BH.remember) { const h = BH.remember(); if (h) u.hash = h; } try { sessionStorage.setItem("bh-focus", "lang"); } catch {} history.replaceState(null, "", u); location.reload(); }; list.append(b); }
const tick = make("input", "", { type: "checkbox", id: "calm", checked: BH.calm }), label = make("label"), checks = make("div", "", { className: "checks" }); label.append(tick, " " + tr("Less movement")); checks.append(label); tick.onchange = () => { BH.calm = tick.checked; keep.set("bh-calm", tick.checked ? "1" : "0"); if (BH.state) BH.state.dirty = true; };
const tell = make("button", tr("Describe the view in words"), { id: "describe" }); tell.onclick = () => BH.describe();
box.append(make("h2", tr("Language and movement")), list, checks, make("p", tr("The camera jumps instead of flying, the gas has no moving clouds, and nothing flashes."), { className: "hint" }), tell, make("p", tr("Key I does the same."), { className: "hint", id: "describeHint" }), make("p", tr("After the first visit, all pages also open without internet."), { className: "hint" }));
const show = on => { box.hidden = !on; open.setAttribute("aria-expanded", on); tell.hidden = document.querySelector("#describeHint").hidden = !BH.describe; if (on) list.firstChild.focus(); };
document.querySelector("header").append(open); document.querySelector("header").after(box); open.onclick = () => show(box.hidden);
addEventListener("keydown", e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === "Escape" && !box.hidden) { show(false); open.focus(); e.stopImmediatePropagation(); } else if (e.key.toLowerCase() === "i" && BH.describe && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { BH.describe(); e.stopImmediatePropagation(); } }, true);
document.addEventListener("pointerdown", e => { if (!box.hidden && !box.contains(e.target) && !open.contains(e.target)) show(false); });
try { if (sessionStorage.getItem("bh-focus")) { sessionStorage.removeItem("bh-focus"); BH.focusLang = () => open.focus({ preventScroll: true }); } } catch {}

/* the menu with all pages closes when you click beside it or press Escape */
const pages = document.querySelector("#pages"); if (pages) { const book = pages.querySelector('a[href="lab.html"]'); book.addEventListener("click", () => { const page = location.pathname.split("/").pop() || "index.html", h = BH.remember && page === "index.html" ? BH.remember() : ""; try { if (page !== "lab.html") sessionStorage.setItem("bh-from", JSON.stringify([page, (h || "").replace(/^#/, "")])); } catch {} });
  document.addEventListener("pointerdown", e => { if (!pages.contains(e.target)) pages.open = false; }); pages.addEventListener("keydown", e => { if (e.key === "Escape" && pages.open) { pages.open = false; pages.firstElementChild.focus(); e.stopPropagation(); } }); }

/* a slider with its value beside it: the browser gives the name to the value, so the slider needs its own */
for (const f of document.querySelectorAll(".field")) { const i = f.querySelector("input"), o = f.querySelector("output"), n = f.querySelector("span[id]"); if (!i || !o) continue; if (n) i.setAttribute("aria-labelledby", n.id); else i.setAttribute("aria-label", f.firstChild.data.trim()); i.setAttribute("aria-describedby", o.id); }

/* tabs: arrow keys go from one to the next, as screen readers expect */
BH.tabs = () => { for (const bar of document.querySelectorAll("#tabs")) { const all = [...bar.querySelectorAll("[role=tab]")]; for (const b of all) { const p = document.querySelector(`[data-body="${b.dataset.tab}"]`); if (p) { b.id = "tab-" + b.dataset.tab; p.id = "body-" + b.dataset.tab; b.setAttribute("aria-controls", p.id); p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", b.id); } }
  bar.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = all[(all.indexOf(document.activeElement) + d + all.length) % all.length]; n.click(); n.focus(); e.preventDefault(); e.stopPropagation(); }); } };
BH.tabs();

if ("serviceWorker" in navigator && (location.protocol === "https:" || new URLSearchParams(location.search).has("offline"))) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));   // a copy for days without internet, see tools/offline.js
})();
