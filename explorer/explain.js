/* Hard words: a dotted line under them, one tap shows what they mean. The words are in words.js. Loaded right after lang.js, so its keys come before those of the labs. */
(function () {
"use strict";
const BH = window.BH, tr = BH.tr, make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text || "" }, more), entry = id => BH.GLOSSARY[id][BH.lang].map(BH.neat);
/* only running text gets the lines: no buttons, labels, formulas or numbers */
const PLACES = "#left .body p, #left .body li, #tour p, #task p, #card p", NOT = "a, button, label, .eq, .meta, .word, [aria-hidden=true]";
let word = null, id = "", back = null;

/* mark the words in one paragraph. The text itself stays the same. A paragraph that is done is not read again: in pieces, the edge of the shadow would look like the edge of the hole */
const done = new WeakMap(), count = p => p.querySelectorAll(".word").length;
function mark(p) {
  const d = done.get(p); if (d && d.text === p.textContent && d.n === count(p) || p.closest(NOT)) return; const had = new Set([...p.querySelectorAll(".word")].map(e => e.dataset.word)), walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) if (!walk.currentNode.parentElement.closest(NOT)) nodes.push(walk.currentNode);
  for (const node of nodes) { const text = node.data, found = BH.findWords(text, BH.lang).filter(f => !had.has(f.id)); if (!found.length) continue; const parts = []; let from = 0;
    for (const f of found) { had.add(f.id); const e = make("span", text.slice(f.at, f.end), { className: "word", tabIndex: 0 }); e.dataset.word = f.id; e.setAttribute("role", "button"); e.setAttribute("aria-haspopup", "dialog"); parts.push(text.slice(from, f.at), e); from = f.end; }
    node.replaceWith(...parts, text.slice(from)); }
  done.set(p, { text: p.textContent, n: count(p) }); }
const markIn = root => { if (root.matches(PLACES)) mark(root); else root.querySelectorAll(PLACES).forEach(mark); };
new MutationObserver(list => { const todo = new Set(); for (const m of list) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!t || !t.isConnected || box.contains(t) || all.contains(t)) continue; const p = t.closest(PLACES); if (p) todo.add(p); else for (const n of m.addedNodes) if (n.nodeType === 1 && n.isConnected) todo.add(n); }
  todo.forEach(markIn);
  if (word && !word.isConnected) { const same = [...document.querySelectorAll(`.word[data-word="${id}"]`)].find(e => e.getClientRects().length); if (same) { word = same; place(); } else close(false); }   // the text was written again, or it is gone
}).observe(document.body, { childList: true, subtree: true, characterData: true });

/* the small window beside the word */
const box = make("section", "", { id: "word", className: "panel", hidden: true, tabIndex: -1 }), name = make("h2", "", { id: "wordName" }), text = make("p", "", { id: "wordText" }), more = make("button", tr("All words"), { className: "quiet" }), cross = () => { const b = make("button", "", { className: "quiet cross" }); b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg>'; return b; }, shut = cross();
box.setAttribute("role", "dialog"); box.setAttribute("aria-labelledby", "wordName"); box.setAttribute("aria-describedby", "wordText"); shut.setAttribute("aria-label", tr("Close the explanation")); box.append(name, shut, text, more);
function place() { const lines = word.getClientRects(), q = lines[0], last = lines[lines.length - 1]; if (!q || last.bottom < 0 || q.top > innerHeight) return close(false); const w = box.offsetWidth, h = box.offsetHeight, below = last.bottom + 10;
  box.style.left = Math.max(12, Math.min(q.left - 16, innerWidth - w - 12)) + "px"; box.style.top = Math.max(12, below + h <= innerHeight - 12 ? below : q.top - 10 - h >= 12 ? q.top - 10 - h : innerHeight - h - 12) + "px"; }
function open(e) { if (word === e && !box.hidden) return close(true); if (word) word.setAttribute("aria-expanded", "false"); word = e; id = e.dataset.word; const [title, means] = entry(id); name.textContent = title; text.textContent = means; e.setAttribute("aria-expanded", "true"); box.hidden = false; place(); if (!box.hidden) box.focus({ preventScroll: true }); }
function close(focus) { if (word) word.setAttribute("aria-expanded", "false"); if (focus && word && word.isConnected) word.focus({ preventScroll: true }); word = null; box.hidden = true; }

/* the list with all words, from A to Z in the language of the page */
const all = make("dialog", "", { id: "words" }), top = make("div", "", { className: "top" }), title = make("h2", tr("Word list"), { id: "wordsName" }), end = cross(), rows = make("dl"); end.setAttribute("aria-label", tr("Close the word list")); all.setAttribute("aria-labelledby", "wordsName"); top.append(title, end);
for (const [k, t, m] of Object.keys(BH.GLOSSARY).map(k => [k, ...entry(k)]).sort((a, b) => a[1].localeCompare(b[1], BH.lang))) { const row = make("div"); row.dataset.word = k; row.append(make("dt", t), make("dd", m)); rows.append(row); }
all.append(top, make("p", tr("Tap a word with a dotted line to read what it means."), { className: "hint" }), rows);
const list = (from, at) => { back = from; const pages = document.querySelector("#pages"); if (pages) pages.open = false; all.showModal(); all.scrollTop = 0; rows.querySelectorAll(".now").forEach(e => e.classList.remove("now")); const row = at && rows.querySelector(`[data-word="${at}"]`); if (row) { row.classList.add("now"); row.scrollIntoView({ block: "center" }); } };
more.onclick = () => { const e = word, k = id; close(false); list(e, k); }; shut.onclick = () => close(true); end.onclick = () => all.close(); all.onclick = e => { if (e.target === all) all.close(); };
all.addEventListener("close", () => { if (back && back.isConnected && back.getClientRects().length) back.focus({ preventScroll: true }); back = null; });
document.body.append(box, all);
const nav = document.querySelector("#pages nav"); if (nav) { const b = make("button", tr("Word list"), { type: "button" }); b.onclick = () => list(document.querySelector("#pages summary")); nav.append(b); }

document.addEventListener("click", e => { const w = e.target.closest && e.target.closest(".word"); if (w) open(w); });
document.addEventListener("pointerdown", e => { if (word && !box.contains(e.target) && !e.target.closest(".word")) close(false); });
addEventListener("resize", () => { if (word) place(); }); document.addEventListener("scroll", e => { if (word && !box.contains(e.target)) place(); }, true);
addEventListener("keydown", e => {
  if (all.open) { e.stopImmediatePropagation(); if (e.key === "Escape") { e.preventDefault(); all.close(); } return; }   // the labs must not fly while you read
  if (e.key === "Escape" && word) { close(true); e.preventDefault(); e.stopImmediatePropagation(); }
  else if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("word")) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) open(e.target); }
  else if (word && box.contains(e.target) && !/^(Tab|Shift)$/.test(e.key)) e.stopImmediatePropagation(); }, true);
markIn(document.body); Object.assign(BH, { words: { open, close, list } });
})();
