/* Class mode: the tasks. One at a time, with only the buttons that the task needs.
   kind: "number" (right, near), "choice" (answers, right), "do" (goal: what has to happen in the view) or "text".
   place: where the task starts. tools: buttons under the text. live: numbers shown large in the panel. */
(function (root) {
"use strict";
const BH = root.BH = root.BH || {};
BH.CLASS = [
  { id: "school", name: "School", tasks: [
    { title: "Your clock", place: { r: 60, th: 1.4 }, tools: ["far", "edge"], live: ["clock"], kind: "number", unit: "%", right: 12.6, near: 1,
      text: "Time does not run the same everywhere. Go close to the edge of the black hole and look at your clock.",
      ask: "What does your clock run at, just above the edge?", hint: "Press “Just above the edge”, wait until you are there, and read the big number.", answer: "About 13%" },
    { title: "Half speed", place: { r: 9, th: 1.36, yaw: 1.7 }, tools: ["closer", "away"], live: ["clock", "ratio"], kind: "do", goal: "half",
      text: "Now find the place where your clock runs at exactly half speed: 50%.",
      ask: "Move closer or away until your clock shows 50%, and stay there.", hint: "Hold the button down to move faster. Tap it for small steps near the end.", answer: "1.33 times as far as the edge" },
    { title: "Coming home", place: { r: 8 / 3, th: 1.36, yaw: 1.7 }, tools: [], live: ["clock"], kind: "number", unit: "years", right: 6, near: .01,
      text: "You stay at this place for 3 years on your own clock. It runs at half speed. Then you fly home.",
      ask: "How many years have passed at home?", hint: "At home the clocks run twice as fast as yours.", answer: "6 years" },
    { title: "The bright side", place: { r: 52, th: 1.38 }, tools: [], live: [], kind: "choice", right: 0,
      text: "Hot gas races around the hole. Look at both sides of it.",
      ask: "Which side is brighter, and why?", answers: ["The left side, because the gas there comes towards me", "The right side, because it is closer to me", "Both are the same"], hint: "Think of a fast car: it matters if it comes towards you or drives away.", answer: "The left side: the gas there comes towards you, and that makes its light stronger" },
    { title: "Throw light", place: { r: 14, th: 1.36 }, tools: ["left", "right", "light"], live: [], aim: true, step: .05, kind: "do", goal: "bent",
      text: "Throw light at the hole. In the middle it gets caught. Turn a little and try again.",
      ask: "Throw light that passes close to the hole, gets bent, and still gets away.", hint: "Put the cross just outside the black disk, then throw.", answer: "Light that passes just outside the black disk is bent, but gets away" },
    { title: "Fall in", place: { r: 7, th: 1.3, yaw: 2.3 }, tools: ["fall", "out"], live: ["ratio"], kind: "do", goal: "inside",
      text: "Switch off your rocket. Watch the stars, and the number that shows how far you are from the edge.",
      ask: "Fall through the edge. What do you notice there?", hint: "Press “Fall” and wait. At 1× you are at the edge.", answer: "Nothing special happens at the edge. You just can't get out any more" },
    { title: "Your turn", place: { r: 23, th: 1.42 }, tools: [], live: [], kind: "text",
      text: "You have been closer to a black hole than any human.",
      ask: "What surprised you most? Write one sentence, or a question you still have.", hint: "", answer: "Your own words" }] },
  { id: "college", name: "College", tasks: [
    { title: "Where is the edge?", place: { r: 34, th: 1.42 }, tools: [], live: [], kind: "number", unit: "million km", right: 12.7, near: .15, eq: "r = 2GM/c²",
      text: "This black hole has the mass of 4.3 million Suns. Use G = 6.67 × 10⁻¹¹ N m²/kg², c = 3.00 × 10⁸ m/s and 1.99 × 10³⁰ kg for the Sun.",
      ask: "How far is the edge from the centre?", hint: "First the mass in kg: 8.56 × 10³⁶. The answer comes in metres. One million km is 10⁹ m.", answer: "12.7 million km" },
    { title: "The slow clock", place: { r: 12, th: 1.36 }, tools: ["closer", "away"], live: ["ratio", "clock"], kind: "number", unit: "%", right: 70.7, near: 1, eq: "√(1 − R/r)",
      text: "When you hover at distance r, your clock runs this many times as fast as one far away. R is the edge.",
      ask: "Calculate it for r = 2R. Then fly there and check.", hint: "R/r is one half. The live numbers show the same when you are 2× as far as the edge.", answer: "71%" },
    { title: "One round", place: { r: 6.18, th: 1.36, yaw: 1 }, tools: [], live: [], kind: "number", unit: "minutes", right: 32.5, near: 1, eq: "T = 2π√(r³/GM)",
      text: "The last stable orbit is three times as far out as the edge: r = 3.80 × 10¹⁰ m. For circles this old formula is still exact, for a clock far away.",
      ask: "How long does one round take?", hint: "GM is 5.71 × 10²⁶ m³/s². The formula gives seconds.", answer: "33 minutes" },
    { title: "Half the speed of light", place: { r: 6.18, th: 1.36, yaw: 1 }, tools: ["orbit"], live: ["speed"], kind: "number", unit: "", right: 1.15, near: .012, eq: "γ = 1/√(1 − v²/c²)",
      text: "Start the orbit and read your speed. Einstein's γ tells how much slower a fast clock runs.",
      ask: "What is γ at this speed?", hint: "At 49% of the speed of light, v²/c² is 0.24.", answer: "1.15" },
    { title: "The limit for light", place: { r: 14, th: 1.36 }, tools: ["left", "right", "light"], live: ["b"], aim: true, step: .01, kind: "do", goal: "limit",
      text: "Light with a small aim distance b is caught. Light with a large b gets away. In between there is an exact limit.",
      ask: "Throw light that gets away with b below 5.5.", hint: "b grows when you turn away from the middle. If the light is caught, turn a little more.", answer: "The limit is b = √27 = 5.196, in units of GM/c²" },
    { title: "Weigh the giant", place: { r: 40, th: .3 }, tools: [], live: [], kind: "number", unit: "billion Suns", right: 6.9, near: .4, eq: "M = θDc² / (10.4 G)",
      text: "The photo of the black hole in M87 shows a ring with the angle θ = 2.04 × 10⁻¹⁰ radians. It is D = 5.2 × 10²³ m away. The ring is 10.4 GM/c² wide.",
      ask: "How heavy is it, in Suns?", hint: "θ times D gives the width of the ring: 1.06 × 10¹⁴ m.", answer: "6.9 billion Suns. The 2019 team found 6.5 ± 0.7 billion" },
    { title: "Where Newton fails", place: { r: 20, th: 1.36 }, tools: ["newton", "einstein"], live: ["clock"], kind: "text",
      text: "Switch between Newton's gravity and Einstein's, and compare what you see.",
      ask: "Name two things that are different. Why do we still use Newton for planets?", hint: "", answer: "For example: clocks don't slow down, light goes straight, and the gas keeps its colour. For planets the difference is tiny" }] }];
if (typeof module !== "undefined") module.exports = BH.CLASS;
})(typeof window !== "undefined" ? window : globalThis);
