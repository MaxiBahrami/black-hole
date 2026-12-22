/* All the words: ideas, places, missions and what you are told on the way, at three levels. */
(function () {
"use strict";
const BH = window.BH = window.BH || {};
BH.LEVELS = ["School", "College", "Master's"];

/* status: how sure science is */
BH.IDEAS = {
  still: { name: "No spin", who: "Schwarzschild, 1916", status: "Exact solution, tested", k: { M: 1, a: 0, q: 0 },
    text: ["The simplest black hole: a round hole in space that nothing can leave. Not even light.",
           "The exact solution of Einstein's equation around a mass that does not turn. Horizon at r = 2GM/c². Light can circle at 3, matter can orbit safely down to 6.",
           "Vacuum, static, spherical. Drawn in ingoing Kerr–Schild form, g = η + H l⊗l with H = 2M/r, so nothing blows up at the horizon. The only true singularity is r = 0, and inside it lies in your future, not at a place."] },
  spin: { name: "Spinning", who: "Kerr, 1963", status: "Exact solution, fits observations", k: { M: 1, a: 0.9, q: 0 }, knob: "a",
    text: ["Real black holes spin. They drag space around with them, so close by you have to turn too, whatever your rocket does.",
           "Spin squeezes the horizon and pulls the last stable orbit inwards, so falling gas gives off more energy: up to 42% of its mass, against 0.7% for the fusion in the Sun.",
           "Stationary, axisymmetric, a = J/M. Between the horizon and the ergosphere ∂ₜ is spacelike, so E = −pₜ can be negative: the Penrose process. The singularity is a ring."] },
  charge: { name: "Electric charge", who: "Reissner and Nordström, 1916–18", status: "Exact solution, not expected in nature", k: { M: 1, a: 0, q: 0.8 }, knob: "q",
    text: ["What if a black hole was charged like a balloon you rub on your hair? The hole gets smaller, and inside gravity starts to push back.",
           "Charge weakens the pull close in: H = 2M/r − Q²/r². There are now two horizons. Real holes lose their charge fast, because they pull in the opposite kind.",
           "f = 1 − 2M/r + Q²/r², with an inner Cauchy horizon at r₋ = M − √(M²−Q²). It is thought to be unstable (mass inflation), so the journey stops there. Probes here carry no charge."] },
  newton: { name: "Newton's gravity", who: "Newton, 1687", status: "Wrong here, good for planets", k: { M: 0, a: 0, q: 0 }, newton: true,
    text: ["The old idea: gravity pulls on things, but light goes straight and all clocks agree. See how much is missing.",
           "Matter falls with a = GM/r². Light is drawn straight and nothing changes colour. The black ball marks r = 2GM/c², where Newton's escape speed reaches the speed of light.",
           "Flat spacetime, universal time, Φ = −M/r for matter only. Newton's own light corpuscles would bend by 2M/b, half of Einstein's value; here light does not bend at all."] },
  wormhole: { name: "Wormhole", who: "Ellis, 1973 · Morris and Thorne, 1988", status: "Allowed by the maths, never seen", k: { M: 0, a: 0, q: 0 }, wormhole: true, knob: "b",
    text: ["A tunnel to another place. That ball in front of you is not an object. It is a window to a different sky. Fly through it!",
           "No horizon and no crushing centre. To hold the throat open you need matter with negative energy, and nobody has found enough of it.",
           "ds² = −dt² + dl² + (l² + b²)dΩ². The throat breaks the null energy condition. This one has zero tidal potential (gₜₜ = −1), so clocks agree and nothing pulls you; you coast."] },
  naked: { name: "No horizon", who: "Penrose's question, 1969", status: "Probably forbidden, not proven", k: { M: 1, a: 0, q: 1.04 }, knob: "q",
    text: ["What if the centre was not hidden? Then we could look right at the place where physics breaks. Most scientists think nature never lets this happen.",
           "Put in more charge than Q = M and the horizon disappears. Close to the centre gravity pushes, so a thrown stone comes back out.",
           "Superextremal Reissner–Nordström, a naked singularity that weak cosmic censorship is conjectured to forbid. Two light circles exist while Q² < 9/8 M²."] },
  fire: { name: "Wall of fire", who: "Almheiri, Marolf, Polchinski and Sully, 2012", status: "Speculation, under debate", k: { M: 1, a: 0, q: 0 }, fire: true,
    text: ["Einstein says you feel nothing when you cross the edge. Some scientists think you would burn up there. Fall in and compare.",
           "Quantum theory says information cannot be lost. One way to save it is that the horizon of an old hole is full of high-energy particles.",
           "Monogamy of entanglement: late Hawking radiation cannot be entangled both with early radiation and with the interior. Drop the smooth horizon and you get a firewall. Outside, this looks exactly like the hole with no spin."] }
};
BH.KNOBS = {
  a: { label: "Spin", min: 0, max: 0.998, step: 0.002 }, q: { label: "Charge", min: 0, max: 0.999, step: 0.001 },
  qn: { label: "Charge", min: 1.001, max: 1.5, step: 0.001 }, b: { label: "Throat size", min: 0.5, max: 6, step: 0.05 } };

BH.HOLES = [
  { name: "Small, 10 Suns", suns: 10 },
  { name: "Centre of our galaxy, 4.3 million Suns", suns: 4.3e6 },
  { name: "M87, 6.5 billion Suns", suns: 6.5e9 }];

BH.PLACES = [
  { id: "far", name: "Far away", about: "Safe. See the whole thing." },
  { id: "disk", name: "Above the glowing gas", about: "Hot gas going round at up to half the speed of light." },
  { id: "pole", name: "Over the top", about: "Look straight down at the hole." },
  { id: "isco", name: "Last safe orbit", about: "Closer than this, nothing can orbit for long." },
  { id: "light", name: "Where light goes in circles", about: "Look sideways: you could see the back of your own head." },
  { id: "ergo", name: "Where space is dragged", about: "Nobody can stand still here.", needs: "spin" },
  { id: "edge", name: "Just above the edge", about: "The whole sky shrinks to a bright circle above you." }];

/* told once, when it happens */
BH.STORY = {
  start: ["You are falling freely. You feel no weight at all.", "Free fall: no force on you, so an accelerometer reads zero.", "Timelike geodesic from rest. E = −uₜ is constant all the way."],
  isco: ["You passed the last safe orbit.", "Inside this radius no circular orbit is stable.", "d²V/dr² changed sign: no stable circular geodesics from here."],
  light: ["Here light itself can run in circles.", "The photon orbit. Light aimed sideways here goes around.", "The unstable null orbit that sets the size of the shadow."],
  cross: ["You just crossed the edge. Did you feel anything? No. But you can never go back.", "You crossed the horizon. Locally nothing changed, but every possible path now leads inwards.", "r is now timelike: dr/dτ < 0 for every future-directed worldline. The singularity is a moment, not a place."],
  half: ["Your feet are pulled much harder than your head. This is called spaghettification.", "Tides grow as 1/r³: stretched lengthwise, squeezed from the sides.", "Riemann components: +2M/r³ radial, −M/r³ across, in the freely falling frame."] };

BH.ENDINGS = {
  centre: { title: "The centre", text: ["This is where our knowledge ends. Einstein's equation gives “infinity” here, which means we need a new idea. Maybe yours.",
    "Density and tides go to infinity in Einstein's theory. A theory of quantum gravity should replace this moment, and we don't have one yet.",
    "Curvature RₐᵦᵧᵟRᵃᵇᵞᵟ = 48M²/r⁶ diverges in finite proper time. Classical general relativity is incomplete here."] },
  inner: { title: "The inner horizon", text: ["There is a second edge inside this hole. The maths says a tunnel to another universe. Most scientists think it is destroyed before you get there. Nobody knows.",
    "Here all the light that ever falls in catches up with you at once. The exact solution goes on, but it is probably not what nature does.",
    "The Cauchy horizon: infinite blueshift of infalling radiation leads to mass inflation. Beyond it, the future is not determined by initial data, so this simulation stops."] },
  fire: { title: "The wall of fire", text: ["If this idea is right, you burn up right at the edge. If Einstein is right, you would not even notice it. Try “No spin” to see the difference.",
    "The firewall idea says the horizon of an old black hole is violent. It conflicts with Einstein's rule that free fall always feels the same.",
    "AMPS: unitarity, effective field theory outside and a smooth horizon cannot all hold. Which one fails is still open."] },
  star: { title: "You reached r = 2", text: ["Newton has no point of no return here. With a strong enough rocket you could just fly out again. That is the big difference.",
    "In Newton's gravity escape speed is only for coasting. With an engine you can leave from anywhere.",
    "Michell's “dark star” (1784) needs vₑ = c, but has no causal horizon: powered escape stays possible."] } };

BH.MISSIONS = [
  { id: "clock", level: 0, title: "Slow your clock to half speed", how: "Fly closer and watch “Your clock runs at”.", learn: "Clocks run slower deep in gravity. On Earth it is tiny, but GPS has to correct for it every day." },
  { id: "caught", level: 0, title: "Get light caught", how: "Open Lab, choose Light, and throw it at the hole.", learn: "Light that comes too close never gets out. That is why the hole is black." },
  { id: "bent", level: 0, title: "Make light turn back", how: "Aim just beside the hole. The light has to turn more than 90° and still get away.", learn: "Gravity bends light. Nearly every bright line around the hole is light that turned like this." },
  { id: "cross", level: 0, title: "Fall through the edge", how: "Press Fall and wait.", learn: "Someone watching you from far away never sees you cross. You fade and turn red instead. Both are right." },
  { id: "through", level: 0, title: "Throw something through the wormhole", how: "Choose “Wormhole” in Ideas, open Lab, look at the round window and throw.", learn: "It went in on our side and came out in another place. Nothing pulled it: it just flew straight on." },
  { id: "limit", level: 1, title: "Find the exact limit for light", how: "With “No spin”, throw light that escapes with b less than 1% above the limit. Read b in the table.", learn: "The limit is b = √27 = 5.196 GM/c². The Event Horizon Telescope measured this shadow for M87." },
  { id: "orbit", level: 1, title: "Fly two rounds at the last safe orbit", how: "Go to “Last safe orbit”, press Orbit, and finish two rounds.", learn: "With no spin it is at r = 6. Matter that gets here has already given off 5.7% of its mass as energy." },
  { id: "swing", level: 1, title: "Turn light with an empty tunnel", how: "Throw light just beside the window of the wormhole. It must turn more than 90° and stay on our side.", learn: "A ray goes through when it is aimed closer than the throat size b, and misses when it is aimed wider. Close to that limit it goes around many times." },
  { id: "bounce", level: 1, title: "See gravity push", how: "Choose “No horizon” and drop matter near the centre.", learn: "The energy of the electric field makes the pull change sign close in. The stone comes back." },
  { id: "drag", level: 2, title: "Get dragged by space", how: "Spin above 0.5. Hover inside the ergosphere without falling in.", learn: "Even with no angular momentum you turn at ω = −gₜᵩ/gᵩᵩ. Gravity Probe B measured this effect around Earth." },
  { id: "penrose", level: 2, title: "Throw something with negative energy", how: "Hover inside the ergosphere, look against the spin and throw matter fast.", learn: "A particle with E < 0 makes the hole lose mass and spin. Up to 29% of a hole's mass can be taken out this way." },
  { id: "retro", level: 2, title: "Orbit against the spin", how: "Spin above 0.8. Find the last stable orbit against the spin and fly one round within 5% of it.", learn: "For a = 0.9 it is at 8.72, against 2.32 with the spin. This gap is how spin is measured from X-ray iron lines." }];
})();
