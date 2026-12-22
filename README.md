# Black Hole

**[Open the Black Hole Explorer](https://maxibahrami.github.io/black-hole/explorer/)**: fly to a black hole, fall in, and test ideas
about it, live in your browser. For school, college and master's students.
[How it works](explorer/README.md).

**[Watch two black holes crash](https://maxibahrami.github.io/black-hole/explorer/merger.html)**: see and hear the
gravitational waves, compare with crashes that LIGO measured, and solve a mystery signal.

**[Find a real crash](https://maxibahrami.github.io/black-hole/explorer/signal.html)**: the real LIGO recording from 2015.
Clean the noise, find the wave, and hear it.

**[Take a photo of a black hole](https://maxibahrami.github.io/black-hole/explorer/photo.html)**: build a telescope as big as the Earth,
measure the ring, and weigh the black hole.

**[Go from the Sun to a torn star](https://maxibahrami.github.io/black-hole/explorer/sun.html)**: test Einstein with an eclipse like in 1919,
then let a black hole tear a star apart.

**[Weigh our own black hole](https://maxibahrami.github.io/black-hole/explorer/galaxy.html)**: follow real stars at the centre of our galaxy,
find 4.3 million Suns in the dark, and hear 350 real crashes.

**[Do your own research](https://maxibahrami.github.io/black-hole/explorer/lab.html)**: a new challenge every Monday. Measure, write it down,
and send your whole experiment to a friend in one link.

**[For teachers](https://maxibahrami.github.io/black-hole/explorer/teachers.html)**: a ready lesson of 45 minutes with worksheets and answers,
in English and Swedish.

**Notebooks**: the physics in simple Python. Run them in your browser and change them.
[1: falling](notebooks/1_falling.ipynb), [2: light](notebooks/2_light.ipynb), [3: the real wave from 2015](notebooks/3_waves.ipynb),
[4: how long can you live after falling in?](notebooks/4_how_long.ipynb)

The Explorer has guided tours, speaks English, Swedish and French, and opens without internet after the first visit.

It grew out of the Python program below.

A black hole, computed from Einstein's theory of gravity in one Python file.
No 3D engine and no graphics card: only NumPy, and Pillow to save the picture.

<img src="black_hole.png" width="420" alt="A black hole with a glowing disk, bent by gravity">

## Run it

[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/MaxiBahrami/black-hole/blob/main/run.ipynb)

**In your browser:** click the button, then **Run all**. Nothing to install, but you need a
Google account. Google asks if you trust the code: choose **Run anyway**. It takes about
half a minute.
You can also just [look at the run and its result](run.ipynb).

**On your own computer:**

```bash
pip install -r requirements.txt
python black_hole.py
```

This is what it prints, and the picture above is what it makes:

```text
BLACK HOLE
  point of no return   2.598076   exact 2.598076
  light past the Sun   1.75"      measured 1.75"
  tracing 2,073,600 rays of light
  tracing 4,147,200 rays of light
  tracing 6,220,800 rays of light
  done in 7.3 seconds: black_hole.png
```

## Einstein's idea

Newton said gravity is a force that pulls things together. In 1915 Einstein
said something stranger: **gravity is not a force. Mass bends space and time,
and everything moves along the bend.** Light too, although it weighs nothing.

Near a black hole the bend is so strong that three things can happen to light:

<img src="light_paths.png" width="420" alt="Light passing a black hole: some rays bend, one circles, one never returns">

- It passes far away, and its path **bends**.
- It passes at just the right distance, and it **circles** the black hole.
- It comes too close, and it **never returns**.

These paths are not drawn by hand. They come from the code in this project.

## From the idea to one line of Python

For light near a black hole that does not spin, Einstein's theory gives
this equation:

$$\frac{d^2u}{d\varphi^2} = \frac{3}{2} u^2 - u$$

- `u` is 1 / distance to the black hole. A big `u` means very close.
- `φ` is the angle the light has travelled around the black hole.
- Distances are counted in event horizons, so the horizon is at distance 1.

In Python it is one line:

```python
def einstein(u):
    return 1.5 * u**2 - u
```

`- u` alone gives a straight line. That is light without gravity.
`1.5 * u**2` is Einstein's part. **It is what bends the light.**

## How the code works around it

| Step | What happens | Where |
|---|---|---|
| 1 | **Ask a question for every pixel:** where did this light come from? We follow the light backwards, from the camera into space. | `trace` |
| 2 | **Make it small.** A black hole is round, so a path depends on one number only: `b`, how far off-centre the light was aimed. 1,600 paths are enough for millions of pixels. | `Rays` |
| 3 | **Follow the light, step by step.** At each small step, `einstein` says how much the path bends. | `light_path`, `runge_kutta` |
| 4 | **See what the light met:** the hot disk, the stars, or the black hole. If it fell in, the pixel is black. | `shade` |
| 5 | **Colour the gas.** Hotter gas is whiter. Gas that races towards us looks brighter, so one side shines more. | `Disk`, `doppler` |
| 6 | **Develop it** like a photograph, with a little glow. | `develop` |

### Why is there an arch above the black hole?

The disk is flat, like the rings of Saturn. The arch is **the back of the
disk**. Its light goes up, over the black hole, and down to the camera, so we
see what is hidden behind.

## Is it correct?

Each run first compares the code with known results:

| Test | This code | Known value |
|---|---|---|
| How close light can pass before it is lost | 2.598076 | 2.598076 (exact: 3√3 / 2) |
| How much the Sun bends starlight | 1.75″ | 1.75″ |

The second one is famous. Astronomers tested it during the solar eclipse of
1919, and it made Einstein known all over the world.

**What is simplified:** the black hole does not spin, the disk is perfectly
thin, and the gas clouds and stars are invented. The brightness of the gas is
tuned to look good. The bending of the light is the real calculation.

## Review it

Did you find a mistake, or do you have an idea? Open an
[issue](https://github.com/MaxiBahrami/black-hole/issues). Good places to start
reading are `einstein`, `light_path` and `shade`.

Made by Maximilian.
