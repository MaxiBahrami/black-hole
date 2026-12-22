# Black Hole Explorer

**[Open it now](https://maxibahrami.github.io/black-hole/explorer/)**

Fly to a black hole, orbit it, fall in, and test ideas about it. It runs live in the browser, with nothing to install.

- **Travel:** seven places, from far away to just above the edge, and all the way inside
- **Ideas:** no spin, spin, electric charge, Newton's gravity, a wormhole, no horizon, a wall of fire. Each one says how sure science is about it.
- **Lab:** throw light and matter, see the exact paths, compare graphs, save the data as CSV
- **Three levels:** School, College and Master's, with ten missions

## Two black holes

A second page shows two black holes that crash:

- **See** both holes bend the starlight, and the gravitational waves they send out
- **Hear** the wave as sound, at its real pitch
- **Compare** with five crashes that LIGO and Virgo measured
- **Solve** a mystery signal: find the masses from the wave, like scientists do

## Start it on your computer

Double-click `index.html`. If your browser refuses to start it that way, use a small local server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome, Edge, Firefox or Safari.

## How it works

For every pixel, a ray of light is followed backwards from your eye through curved spacetime. The rays and everything you throw follow Hamilton's equations in the Kerr–Newman metric, written in ingoing Kerr–Schild coordinates, so the same equations work outside and inside the horizon.

| File | What it does |
|---|---|
| `physics.js` | metric, orbits, falling, observers, real units |
| `render.js` | the live picture, on the graphics chip |
| `app.js` | travel, lab, map, graphs, missions |
| `content.js` | all texts of the first page, at three levels |
| `merge.js` | how two holes spiral in, crash and ring |
| `render2.js`, `app2.js` | picture and controls of the second page |

## Is it right?

```bash
node tests/physics.test.js
```

```bash
node tests/inside.test.js
```

```bash
node tests/merge.test.js
```

The tests compare the code with results that are known exactly: light circles, last stable orbits, light bending, the time to fall in, how the sky looks from inside, and what LIGO and Virgo measured.

`tests/light-check.js` runs in the browser. It compares the picture of two holes with a separate, slower program.

## What is simplified

- The gas disk is thin, and its clouds are an artist's texture. Its speed, colour shift and brightness shift are computed.
- The stars are invented.
- Light bent by the wormhole is exact, but you cannot throw things there yet.
- With spin or charge the journey stops at the inner horizon, because nobody knows what is really there.
- **Two holes:** a perfect answer needs a supercomputer. The spiral uses the post-Newtonian formula TaylorT4, the crash the "backwards one body" formula, and the last hole fits to supercomputer results. The wave is only its main tone, so it carries 65 to 95% of the full energy.
- The picture of two holes adds two exact holes together. That solves Einstein's equation when they are far apart and after they have become one, but not during the crash.
- Colours far outside what eyes can see are shown as the nearest visible colour.

## Sources

Measured events: [Gravitational Wave Open Science Center](https://gwosc.org), and for GW250114 [arXiv:2509.08054](https://arxiv.org/abs/2509.08054) (its distance here is approximate).
