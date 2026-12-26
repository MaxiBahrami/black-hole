# Black Hole Explorer

**[Open it now](https://maxibahrami.github.io/black-hole/explorer/)**

Fly to a black hole, orbit it, fall in, and test ideas about it. It runs live in the browser, with nothing to install.

- **Travel:** seven places, from far away to just above the edge, and all the way inside
- **Ideas:** no spin, spin, electric charge, Newton's gravity, a wormhole, no horizon, a wall of fire. Each one says how sure science is about it.
- **Lab:** throw light and matter, see the exact paths, compare graphs, save the data as CSV
- **Guided tours:** three tours of about 5 minutes with eight stops and eight questions each, so a class can start without any explanation
- **Three languages:** English, Swedish and French. The button at the top right changes the language and remembers it
- **For everybody:** works with only a keyboard, has names and descriptions for screen readers, and a calm mode with less movement
- **Slow phone or fast computer:** the page measures its own speed and picks the sharpness that keeps it smooth. Or choose *Beautiful* or *Fast* yourself, under the language button
- **No internet:** after the first visit all pages open in flight mode, and you can put it on your home screen like an app
- **Three levels:** School, College and Master's, with twelve missions

## For teachers

**[A ready lesson of 45 minutes](https://maxibahrami.github.io/black-hole/explorer/teachers.html)**, in English and [Swedish](https://maxibahrami.github.io/black-hole/explorer/teachers.html?lang=sv): a one-page guide, two worksheets and the answers, ready to print.

Class mode shows one task at a time in big text and ends with a page to print or save as a PDF: [School](https://maxibahrami.github.io/black-hole/explorer/#class=school) or [College](https://maxibahrami.github.io/black-hole/explorer/#class=college). The name and the answers stay in the open tab.

These links open a tour directly:

- [School tour](https://maxibahrami.github.io/black-hole/explorer/#tour=school)
- [College tour](https://maxibahrami.github.io/black-hole/explorer/#tour=college)
- [Master's tour](https://maxibahrami.github.io/black-hole/explorer/#tour=master)

For Swedish or French, put `?lang=sv` or `?lang=fr` before the `#`, for example [the School tour in Swedish](https://maxibahrami.github.io/black-hole/explorer/?lang=sv#tour=school).

Nothing has to be installed, there are no accounts, and answers are not saved or sent anywhere. The arrow keys go to the next stop and back.

## Two black holes

A second page shows two black holes that crash:

- **See** both holes bend the starlight, and the gravitational waves they send out
- **Hear** the wave as sound, at its real pitch
- **Compare** with five crashes that LIGO and Virgo measured
- **Solve** a mystery signal: find the masses from the wave, like scientists do

## Through the wormhole

Choose **Wormhole** in Ideas, then open **Lab**. Throw light or matter into the round window and follow it on the map. The button "Go to the other side" shows the same throw from there. What is aimed closer than the size of the throat goes through. The rest misses and flies on.

## Take the photo

The fourth page takes a photo of a black hole like the one from 2019. In five steps you find its mass:

1. Make the telescope bigger, until you see the dark middle
2. Measure the ring with a circle, on several noisy photos
3. Turn the ring into a mass, step by step
4. Open the camera longer, and see our own galaxy's black hole get smeared
5. Find out which film shows our own galaxy

A careful measurement gives about 6.4 billion Suns for M87. The 2019 team found 6.5 ± 0.7 billion.

## From the Sun to a torn star

The fifth page has six steps:

1. Switch gravity on during an eclipse, and see the stars move away from the Sun
2. Find the rule: twice as far, half as much
3. Be Eddington: measure seven stars on a plate like in 1919, and choose between no bending, Newton and Einstein
4. Send a star of 500 dots past a black hole, and find where it is torn apart
5. Follow the light of the torn star, which fades as time to the power of −5/3
6. Find how heavy a hole must be to swallow a star whole: about 110 million Suns

The star is real gas physics, with its own gravity and pressure. The tests compare it with the known answers.

## Our own black hole

The sixth page has five steps:

1. Follow five real stars at the centre of our galaxy from 1995 to 2030, and find when S2 is closest
2. Measure its orbit and its time, and weigh what it goes around: about 4.3 million Suns
3. Make a ball with that mass small enough, and find out why it must be a black hole
4. See the orbit turn, as Einstein says: about 12 arc minutes per round (drawn 50 times too big)
5. Hear 350 measured crashes, and learn to hear which one is heavier

The orbits are from GRAVITY 2020 and Gillessen and others 2017. The crashes are from gwosc.org. `node tools/crashes.js file.json` makes a new list.

## The lab book

The seventh page is for your own research:

- **Eight challenges**, a new one every Monday. You measure in a lab, write the numbers down, and the page tells you if a number does not fit
- **My experiment**: your own question, what you did, your numbers, what you found, and what you are not sure about
- **One link carries the whole experiment.** No account and no server: everything is inside the link
- **Repeat it myself**: a friend measures the same places, and the page compares the two
- **A report on one page** with table, graph and the simplest rule that fits, to print or save as PDF
- It warns when a number can't be right, for example faster than light

Experiments are saved only in your own browser.

## The real recording

Another page holds the real recording of the first black hole crash ever measured (14 September 2015). In five steps you go from pure noise to the answer:

1. Look at the raw recording, where nobody can see the crash
2. Cut away the rumble and the hiss
3. Make every tone equally loud, and see the crash appear
4. Compare the two detectors, and find where the wave came from
5. Weigh the two black holes with a computed wave

From this recording alone, the program finds about 34 and 32 Suns. LIGO's official values are 34.6 and 30.0.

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
| `lang.js`, `lang/sv.js`, `lang/fr.js` | the languages, calm mode and screen reader help. Corrections are welcome: each English text stands above its translation |
| `words.js`, `explain.js` | the word list: 36 hard words, each explained in one sentence, with the three languages side by side. Corrections are welcome |
| `tours.js`, `tour.js` | the guided tours: the words, and the guide that moves you |
| `exact.js` | sines, logarithms and powers with the same digits in every browser |
| `method.html`, `method.js` | the method for experts, with our results beside the published ones (`data/results.js`, made by `tools/results.js`) |
| `repeat.js` | a measurement as a link: versions, codes and the comparison |
| `measure.js`, `app9.js` | measuring a crash from its recording, with error bars (Bayes). See "How a crash is measured" |
| `atlas.js`, `app8.js`, `data/atlas.js` | the atlas: every crash of the official list GWTC with all values, 90% error bars and limits. `tools/atlas.js` makes the data file, and says how to update it |
| `phenom.js` | the published wave formula IMRPhenomD (only the main tone), for the pages with two holes, and the fast Fourier transform |
| `xhm.js` | the wave with four tones: the published formula IMRPhenomXHM. The page "Measure a crash" uses it. Made by a program from the official source code, see [tools/wave](../tools/wave/README.md) |
| `merge.js` | how two holes spiral in, crash and ring |
| `render2.js`, `app2.js` | picture and controls of the second page |
| `signal.js` | measures the noise, cleans the recording, compares it with a computed wave |
| `photo.js`, `app4.js` | the camera: bent light around the hole, glowing gas, the blur of a telescope, and the page |
| `app3.js`, `data/` | the page with the real recording, and the recording itself |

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

```bash
node tests/signal.test.js
```

```bash
node tests/tours.test.js
```

```bash
node tests/photo.test.js
```

```bash
node tests/teachers.test.js
```

```bash
node tests/class.test.js
```

```bash
node tests/lang.test.js
```

Measuring a crash (exact sum, LIGO's result, repeatable). The second one takes minutes and tests the error bars with invented crashes:

```bash
node tests/measure.test.js
node tests/crashes.test.js
node tests/repeat.test.js
node tests/shortcut.test.js
node tests/walk.test.js
node tests/exact.test.js
node tests/method.test.js
```

```bash
node tests/honest-check.js 200 6
```

The atlas (data, filters, download, link, comparison with the official list):

```bash
node tests/atlas.test.js
```

The eclipse, the plates of 1919 and the torn star:

```bash
node tests/sun.test.js
```

The lab book, its links and its challenges:

```bash
node tests/lab.test.js
```

The stars at the centre of our galaxy, and the list of crashes:

```bash
node tests/galaxy.test.js
```

The speed on slow devices, and the copy for days without internet:

```bash
node tests/speed.test.js && node tests/offline.test.js
```

The home page: does it always ask for the newest style and programs? After a change to it, first run `node tools/home-page/stamp.js` in the main folder.

```bash
node tests/home.test.js
```

The tests compare the code with results that are known exactly: light circles, last stable orbits, light bending, the time to fall in, how the sky looks from inside, what LIGO and Virgo measured, and the rings that the Event Horizon Telescope measured.

`tests/light-check.js` runs in the browser. It compares the picture of two holes with a separate, slower program.

## How a crash is measured

`measure.js` does in the browser what LIGO's own programs do on big computers, with a simpler wave. The whole method, for experts: [method.html](https://maxibahrami.github.io/black-hole/explorer/method.html).

1. **Search.** Waves of many chirp masses, for similar and for very unequal pairs, slide along the recordings (matched filter), close to the moment on the official list. The loudest match is the first guess. No published value is used.
2. **What we believe before we look (prior).** Component masses as they arrive on Earth: uniform. Spins along the orbit: what spins of any size (up to 0.99) in any direction give. Direction and tilt: the same everywhere. Distance: even in comoving volume and time at the source, Planck 2015. LIGO starts in the same way.
3. **How well a wave fits (likelihood).** Gaussian noise, its loudness measured from the same 32 seconds without the crash, 20 Hz and up (Livingston 30 Hz and up for GW190814, because of storms, [as LIGO did](https://arxiv.org/abs/2006.12611)). Ten numbers per wave: two masses, two spins, distance, tilt, turn, two for the direction, and the time. Nobody knows the place on the orbit, so all places are averaged. Relative binning ([Zackay and others](https://arxiv.org/abs/1806.08792)) makes one wave cost less than a tenth of a thousandth of a second. For the six real crashes the difference to the exact sum varies by less than 0.04 in ln L, for GW190521 by 0.11.
4. **The walk.** 160 walkers in four separate teams (differential evolution, [ter Braak 2006](https://doi.org/10.1007/s11222-006-8769-1)). They first move freely, then settle. One kind of step follows the curve where mass ratio and spin make up for each other, because walkers got stuck there. Such a step only counts if the way back leads to the start. The page compares the teams (Gelman and Rubin's R).
5. **The result.** The middle value and the range that holds 90 of 100 walkers, in the same units as the official list.

**Are the error bars honest?** We hid 2400 invented crashes in noise as loud as in the real detectors, measured the noise and the crash each time, and counted how often the truth was inside the 90% error bar. It should be 90 of 100, and chance alone gives ± 1.1.

| Invented crashes | Heavier mass | Lighter mass | Both | Chirp mass | Spin | Distance | Tilt | Direction |
|---|---|---|---|---|---|---|---|---|
| 800 heavy (Hanford, Livingston) | 91 | 89 | 89 | 90 | 89 | 90 | 90 | 90 |
| 800 light (with Virgo) | 88 | 88 | 89 | 89 | 89 | 90 | 91 | 91 |
| 800 very heavy (Hanford, Livingston) | 89 | 88 | 90 | 89 | 90 | 88 | 91 | 94 |

The truth is also spread evenly from one end of the walkers to the other: all 24 tests of that passed, and the lowest p-value is 0.045 ([the run](https://github.com/MaxiBahrami/black-hole/actions/runs/51936511833)). One thing is not right yet: for very heavy crashes our distances are too small by about a tenth of a standard deviation (0.10 ± 0.04), and we have not found the reason. Earlier runs were not all so good. The first one of all showed that the crash was counted as noise, another one led to a smoother noise curve, and the first one with three tones helped us find walkers that were left in a wrong part of the sky after the warm-up. The first runs with the better wave formula passed, but in one crash two whole teams were stuck on a wrong answer, and that is repaired too. The [method page](https://maxibahrami.github.io/black-hole/explorer/method.html) tells the whole story. Each run used new crashes.

**And in real noise?** Real noise is not perfectly regular. So we also hid 1600 invented crashes in 400 quiet pieces of real recordings from 2023 to 2025 (with method version 6). All tests passed again, and 88 to 92 of 100 truths were inside the bar ([first round](https://github.com/MaxiBahrami/black-hole/actions/runs/51795503135), [second round](https://github.com/MaxiBahrami/black-hole/actions/runs/51808851764)). But 14 answers were completely wrong and looked sure of themselves. Each time a detector was disturbed somewhere in the 32 seconds, sometimes 6 seconds before the crash. So the page now looks at all 32 seconds and warns when a moment is more than twice as loud as usual. That catches all 14. One weakness is left: even without a loud moment, a single value is far off in about 1 of 65 crashes, almost twice as often as in computed noise.

The invented crashes use the same wave formula as the measurement, so this does not test the formula. For that there is a second test: GitHub's computers install LIGO's own program LALSuite, compare our wave with it tone by tone, and let two official programs invent a crash for our lab ([results](https://github.com/MaxiBahrami/black-hole/actions/workflows/referee.yml), `tests/referee.py`, `tests/referee.test.js`, `tests/other-waves.js`). GitHub's computers run the test after every change of the method, and [everybody can see the results](https://github.com/MaxiBahrami/black-hole/actions/workflows/truth-test.yml).

**Repeat a result.** After a measurement, *Copy link* gives a link with everything somebody else needs: the crash, the detectors, the settings, the start number, the version of the method, a code for the recording and the result itself. Whoever opens it presses *Measure* and sees one of three answers:

- **Exactly the same:** every number of every walker is the same, to the last bit. The code of the result is the same too.
- **Nearly the same:** the middle values and the ends of the error bars differ by less than 20% of the length of the bar. Two walks with other start numbers differ by up to 15%. This happens when the method has changed a little.
- **Different:** and the page says if the method or the recording changed.

Browsers do not round sines, exponentials and logarithms in the same way, and after thousands of steps one last digit changes the whole walk. So the measurement uses its own (`exact.js`), built from + - * / and square roots only. Those are the same everywhere. We compared the engines of Chrome, Node and Safari: every code was the same. Firefox is not checked yet.

The code finds differences. It does not protect against a person who invents a link, but measuring again does. The downloaded file holds the same codes and the link.

| Version of the method | Date | What changed |
|---|---|---|
| 1 | 23 December 2026 | First version, GW150914 only |
| 2 | 24 December 2026 | Five crashes, Virgo, a wider search, a new kind of step, longer warm-up |
| 3 | 24 December 2026 | The same digits in every browser (`exact.js`). Results move only as much as with another start number |
| 4 | 24 December 2026 | The noise is measured better: without the pieces that contain the crash, with the right factor for the middle of 13 pieces, and smoothed over neighbouring tones. Before, heavy crashes looked up to 6% too weak, and the error bars could be too short |
| 5 | 25 December 2026 | Two higher tones besides the main one (`tones.js`, IMRPhenomHM), and a more exact fit for how the last hole rings |
| 6 | 25 December 2026 | A better wave formula, IMRPhenomXHM with four tones (`xhm.js`). The distance of GW250114 is no longer too large. And a whole team of walkers can no longer get stuck on a wrong answer |
| 7 | 26 December 2026 | Two mistakes repaired. Our quick comparison of two waves was not exact enough for very heavy crashes (chirp mass above 45 Suns on Earth, `tests/shortcut.test.js`). And one kind of step of the walkers could not always be undone, which pulled the results a little to one side (`tests/walk.test.js`). GW231123 moved by up to 11% of its error bar, all others by at most 8% |

The wave formula is IMRPhenomXHM with four tones and spins along the orbit. The official values also use tilted spins and more tones, so differences of a fraction of the error bar are normal.

**Six crashes.** GW150914 and GW250114_082203 (two detectors) and GW190412, GW190521, GW190814 and GW200129_065458 (three detectors, with Virgo). For all six, every official value lies inside our error bars. For GW190814 the higher tones help most: with the main tone alone our distance was a fifth too large (276 Mpc), now it is 237, beside the official 230. Our bars for its two masses are still more than twice as long as the official ones. For GW190412, GW190521 and GW200129_065458 our bars for the masses are only 50 to 75% as long as the official ones: without tilted spins the lab is probably too sure of itself. In GW200129_065458 a disturbance hit Livingston during the crash. The official result removed it first ([more about it](https://arxiv.org/abs/2206.11932)), our recording still contains it. GW250114 is the strongest signal in the list, so strong that errors of the formula matter. With the older formula our distance was 471 Mpc, now it is 401, beside the official 405. Its recording was cut out of a file of 4096 seconds with `tools/recording.py`.

**Twenty newer crashes.** They were chosen by a rule before we measured any of them (`tools/twenty.txt`). GitHub's computers fetched the recordings (`tools/many.py`), found the exact moment (`tools/when.js`) and measured each crash twice (`tools/results.js`). 147 of 158 official values lie inside our error bars. The other 11 belong to three crashes, and the [method page](https://maxibahrami.github.io/black-hole/explorer/method.html) explains each one: for GW250207 LIGO also used Hanford, and for GW241127 and GW231123 the answer depends on the formula, even in LIGO's own results.

**Are the higher tones as strong as Einstein's theory says?** We asked 17 newer crashes together, with [rules](HIGHER-TONES-RULES.md) that were public before we looked. The [result](HIGHER-TONES-RESULT.md) is no clear answer: 0.34 times as strong as the theory says, but with a 90% error bar from 0 to 0.93 and a 99.7% bar from 0 to 2.13. To combine the crashes again: `node tools/together.js tools/tones`.

## What is simplified

- The gas disk is thin, and its clouds are an artist's texture. Its speed, colour shift and brightness shift are computed.
- The stars are invented, except the five at the centre of our galaxy.
- **The sounds of the 350 crashes** use the simplest formula, for holes without spin. The page with two black holes has the better one.
- **The photo:** the bending of light is exact for a hole without spin. How brightly the gas glows at each distance is a simple choice of ours, the same for both holes. With it, the rings are about 39 and 54 microarcseconds wide. The Event Horizon Telescope measured 42 ± 3 and 51.8 ± 2.3, so both are a little more than one error away. The blur and the noise are simple too: the real telescope combines pairs of dishes, which is much harder.
- With spin or charge the journey stops at the inner horizon, because nobody knows what is really there.
- **Two holes:** a perfect answer needs a supercomputer. The spiral uses the post-Newtonian formula TaylorT4. The last moments, the crash and the last hole use IMRPhenomD, a formula fitted to supercomputer results. The wave is only its main tone. The weaker overtones are left out: about 1 to 7% of the energy for similar holes, and more than 10% for very unequal ones.
- The picture of two holes adds two exact holes together. That solves Einstein's equation when they are far apart and after they have become one, but not during the crash.
- **The real recording** (the page "Real recording"): the noise is measured from these 32 seconds only, and the computed wave has no spin. LIGO uses much more data and millions of waves, so its answer comes with a range.
- Colours far outside what eyes can see are shown as the nearest visible colour.

## Sources

The photos: Event Horizon Telescope Collaboration, [M87*, paper I, 2019](https://doi.org/10.3847/2041-8213/ab0ec7) and [Sagittarius A*, paper I, 2022](https://doi.org/10.3847/2041-8213/ac6674). The pictures on the page are computed, not copied. The wormhole: H. G. Ellis, 1973, and M. S. Morris and K. S. Thorne, 1988.

The atlas: the list GWTC from [gwosc.org](https://gwosc.org/eventapi/html/GWTC/), saved on 23 December 2026, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Error bars are 90% credible intervals. This research has made use of data or software obtained from the Gravitational Wave Open Science Center (gwosc.org), a service of the LIGO Scientific Collaboration, the Virgo Collaboration, and KAGRA. The page asks gwosc.org for the newest list only when you press "Compare with gwosc.org".

Measured events: [Gravitational Wave Open Science Center](https://gwosc.org), and for GW250114 [arXiv:2509.08054](https://arxiv.org/abs/2509.08054) (its distance here is approximate).

The recording in `data/gw150914.js`: LIGO Scientific Collaboration and Virgo Collaboration, [Gravitational Wave Open Science Center](https://gwosc.org/eventapi/html/GWTC-1-confident/GW150914/v3/), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Only the storage format was changed. The same goes for all other files `data/gw….js`, made with `tools/recording.py` and `tools/many.py`. They are loaded only when you choose them, and they are not part of the copy that works without internet.

The wave formula IMRPhenomD: S. Husa and others, [arXiv:1508.07006](https://arxiv.org/abs/1508.07006), and S. Khan and others, [arXiv:1508.07253](https://arxiv.org/abs/1508.07253). The wave with higher tones, IMRPhenomXHM: G. Pratten and others, [arXiv:2001.11412](https://arxiv.org/abs/2001.11412), and C. García-Quirós and others, [arXiv:2001.10914](https://arxiv.org/abs/2001.10914). `xhm.js` is made from the source code of [LALSuite](https://git.ligo.org/lscsoft/lalsuite) (GNU General Public License, version 2 or later). How the last hole rings: L. London and E. Fauchon-Jones, [arXiv:1810.03550](https://arxiv.org/abs/1810.03550). `phenom.js` is rewritten from [ripple](https://github.com/tedwards2412/ripple), MIT licence, (c) 2022 Adam Coogan and Thomas Edwards ([full text](licences/ripple-MIT.txt)).
