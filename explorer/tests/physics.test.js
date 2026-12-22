// Compare the code with results that are known exactly.   node tests/physics.test.js
const P = require("../physics.js");
let bad = 0;
const check = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++;
  console.log((ok ? "ok   " : "FAIL ") + name.padEnd(58) + got.toFixed(6).padStart(12) + "  known " + want.toFixed(6)); };
const S = { M: 1, a: 0, q: 0 }, K = a => ({ M: 1, a, q: 0 }), Q = q => ({ M: 1, a: 0, q });
check("horizon, no spin", P.horizon(S), 2, 1e-12);
check("horizon, spin 0.9", P.horizon(K(.9)), 1 + Math.sqrt(.19), 1e-12);
check("light circle, no spin", P.photonOrbit(S), 3, 1e-6);
for (const a of [.5, .9]) { check(`light circle with the spin ${a}`, P.photonOrbit(K(a)), 2 * (1 + Math.cos(2 / 3 * Math.acos(-a))), 1e-5);
  check(`light circle against the spin ${a}`, P.photonOrbit(K(a), -1), 2 * (1 + Math.cos(2 / 3 * Math.acos(a))), 1e-5); }
const isco = a => { const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a)), z2 = Math.sqrt(3 * a * a + z1 * z1); return s => 3 + z2 - s * Math.sqrt((3 - z1) * (3 + z1 + 2 * z2)); };
check("last stable orbit, no spin", P.isco(S), 6, 1e-4);
for (const a of [.5, .9, .98]) check(`last stable orbit, spin ${a}`, P.isco(K(a)), isco(a)(1), 1e-3);
check("last stable orbit against spin 0.9", P.isco(K(.9), -1), isco(.9)(-1), 1e-3);
check("last stable orbit, full charge", P.isco(Q(1)), 4, 1e-3);
check("light circle, charge 0.8", P.photonOrbit(Q(.8)), (3 + Math.sqrt(9 - 8 * .64)) / 2, 1e-5);
check("energy released at last orbit (percent)", 100 * (1 - P.circular(P.isco(S), S).E), 100 * (1 - Math.sqrt(8 / 9)), 1e-5);
check("clock at r = 3", P.lapse([3, 0, 0], S), Math.sqrt(1 / 3), 1e-9);
check("rocket needed at r = 4", P.thrust([4, 0, 0], S), 1 / 16 / Math.sqrt(.5), 1e-6);

// fall from rest at r = 10 to the centre: exact proper time
{ let o = P.launch([10, 0, 0], [0, 0, 0], 0, S), s = o.s, tau = 0, cross = 0;
  while (P.radius(s.slice(1, 4), 0) > .01) { const r = P.radius(s.slice(1, 4), 0), h = Math.min(.01, r * .004) ; s = P.step(s, o.pt, S, h); tau += h; if (!cross && P.radius(s.slice(1, 4), 0) < 2) cross = tau; }
  check("time to fall from r = 10 to the centre", tau, Math.PI / 2 * Math.sqrt(1000 / 2), 5e-3);
  const eta = Math.acos(2 * 2 / 10 - 1); check("time to reach the horizon", cross, Math.sqrt(1000 / 8) * (eta + Math.sin(eta)), 2e-2); }

// light: bending angle, and the exact distance at which it is lost
const shoot = (b, k, R = 4000) => { let o = P.launch([-R, b, 0], [1, 0, 0], 0, { M: 0, a: 0, q: 0 }, true);
  const x = [-R, b, 0], g = P.metric(x, k); let lo = [1, 1, 0, 0];           // make it exactly light-like
  let s = 1; for (let i = 0; i < 60; i++) { const f = P.dot(g, [s, 1, 0, 0], [s, 1, 0, 0]); s += f / 2; } lo = [s, 1, 0, 0];
  const p = P.lower(g, lo); let q = [0, ...x, p[1], p[2], p[3]]; const E = -p[0], L = x[0] * p[2] - x[1] * p[1];
  for (let i = 0; i < 40000; i++) { const r = P.radius(q.slice(1, 4), k.a); if (r < P.horizon(k) * 1.0005) return { lost: true, b: L / E };
    if (r > R * 1.01) break; q = P.step(q, p[0], k, r * .02); }
  const v = P.flow(q, p[0], k); const c = P.dot(P.metric(q.slice(1, 4), k), v.slice(0, 4), v.slice(0, 4));
  return { angle: Math.abs(Math.atan2(v[2], v[1])), b: Math.abs(L / E), norm: c, L: q[1] * q[5] - q[2] * q[4], L0: L }; };
{ const o = shoot(100, S, 4e5), b = o.b; check("light bending at b = 100", o.angle, 4 / b + 15 * Math.PI / 4 / b ** 2 + 128 / 3 / b ** 3, 2e-5);
  let lo = 4, hi = 7; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, o = shoot(m, S); if (o.lost) lo = m; else hi = m; }
  check("light is lost when aimed closer than", Math.abs(shoot(hi, S).b), Math.sqrt(27), 2e-3); }
{ const a = .9, k = K(a); for (const [side, d] of [[1, 1], [-1, -1]]) { // with the spin / against it
    let lo = 1.5, hi = 9; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, o = shoot(-side * m, k); if (o.lost) lo = m; else hi = m; }
    const r = P.photonOrbit(k, d), g = P.plane(r, k), w = P.orbitRate(r, k, d), known = Math.abs((g.tp + w * g.pp) / -(g.tt + w * g.tp));
    check(`spin 0.9, light lost ${d > 0 ? "with" : "against"} the spin`, shoot(-side * hi, k).b, known, 4e-3); } }
check("turning of light at b = 50 (P.deflect)", P.deflect(50, S), 4 / 50 + 15 * Math.PI / 4 / 2500 + 128 / 3 / 125000 + 3465 * Math.PI / 64 / 50 ** 4, 3e-4);
{ let s = [0, 8, 0, 0, 0, Math.sqrt(1 / 8), 0]; const T = 2 * Math.PI * 8 ** 1.5; for (let i = 0; i < 2000; i++) s = P.newtonStep(s, T / 2000);
  check("Newton: circle at r = 8 closes after one year", s[1], 8, 1e-6); }
// start a circular orbit the way the explorer does, just outside the last stable one: it has to stay there
for (const [a, d] of [[0, 1], [.9, 1], [.9, -1], [.99, -1]]) { const k = K(a), r = P.isco(k, d) * 1.03, c = P.circular(r, k, d), y = [Math.sqrt(r * r + a * a), 0, 0], g = P.metric(y, k);
  const gam = -P.dot(g, P.hover(y, k), [c.ut, 0, c.ut * c.w * y[0], 0]), o = P.launch(P.place(r, Math.PI / 2 - .018, 0, k), [0, 0, d], Math.sqrt(1 - 1 / gam ** 2), k); let s = o.s, far = 0;
  for (let i = 0; i < 12000; i++) { s = P.step(s, o.pt, k, .1); far = Math.max(far, Math.abs(P.radius(s.slice(1, 4), a) / r - 1)); }
  check(`orbit, spin ${a}, ${d > 0 ? "with" : "against"}: drifts away by (share)`, far, 0, .02); }
// free throw around a spinning, charged hole: conserved numbers stay constant
{ const k = { M: 1, a: .7, q: .3 }; let o = P.launch(P.place(9, 1.2, .3, k), [-.2, .3, 1], .38, k), s = o.s;
  for (let i = 0; i < 20000; i++) s = P.step(s, o.pt, k, .05);
  const v = P.flow(s, o.pt, k).slice(0, 4), g = P.metric(s.slice(1, 4), k);
  check("throw, 1000 time units: speed stays correct", P.dot(g, v, v), -1, 1e-5);
  check("throw, 1000 time units: turning stays constant", s[1] * s[5] - s[2] * s[4], o.L, 1e-6); }
// the wormhole: 100 throws from both sides. Speed never changes, and only what is aimed closer than the throat goes through
{ const T = P.tunnel; let seed = 7, drift = 0, wrong = 0, through = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 100; i++) { const b = .5 + 5 * rnd(), l = (rnd() < .5 ? -1 : 1) * (3 + 20 * rnd()), v = rnd() < .4 ? 1 : .1 + .85 * rnd(), w = b / Math.hypot(l, b) * 2.4, o = T.launch(l, [1, 0, 0], [-Math.sign(l), (rnd() - .5) * w, (rnd() - .5) * w], v, b);
    for (let j = 0; j < 40000 && Math.abs(o.s[1]) < 80; j++) { o.s = T.step(o, .03 * Math.hypot(o.s[1], b) / v); drift = Math.max(drift, Math.abs(T.speed(o) / v - 1)); } const went = o.s[1] * l < 0; if (went) through++; if (went !== o.L / v < b) wrong++; }
  check("wormhole, 100 throws: speed changes by", drift, 0, 1e-6); check("wormhole, 100 throws: on the wrong side", wrong, 0, 0); console.log(`     ${through} went through, ${100 - through} missed`); check("wormhole: both kinds are tested well", Math.min(through, 100 - through) >= 15 ? 1 : 0, 1, 0);
  const o = T.launch(10, [0, 0, 1], [0, 0, -1], .5, 2); for (let i = 0; i < 4000; i++) o.s = T.step(o, .01); check("wormhole: straight through at half light speed, after 40", o.s[1], -10, 1e-9);
  // a ray that misses turns as the exact integral says
  const b = 2, aim = 3, far = 4000, r = T.launch(far, [1, 0, 0], [-Math.sqrt(1 - aim * aim / (far * far + b * b)), aim / Math.hypot(far, b), 0], 1, b); for (let j = 0; j < 90000 && r.s[1] <= far; j++) r.s = T.step(r, .01 * Math.hypot(r.s[1], b));
  check("wormhole: the same turning from the graph's formula", P.tunnel.turn(aim, b) + Math.PI, r.s[3] + 2 * aim / far, 2e-5); let sum = 0; const N = 4000, m = b / aim; for (let i = 0; i < N; i++) sum += 1 / Math.sqrt(1 - (m * Math.sin((i + .5) / N * Math.PI / 2)) ** 2) * Math.PI / 2 / N; check("wormhole: light aimed at 1.5 throats turns by", r.s[3] + 2 * aim / far, 2 * sum, 2e-5); }
console.log(bad ? `\n${bad} FAILED` : "\nall physics checks passed"); process.exit(bad ? 1 : 0);
