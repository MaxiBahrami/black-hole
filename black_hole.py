"""
A black hole, ray traced with Einstein's equation. Pure Python and NumPy.

Every pixel asks one question: where did this light come from?

A black hole is perfectly round, so each ray of light stays in one flat plane
and depends on a single number: b, how far off-centre it was aimed. We solve
Einstein's equation once for a fine range of b. Then every pixel looks up its
own path. No 3D engine, no graphics card.

Distances are measured in event horizons. Run this file for one picture.
"""
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from time import perf_counter

import numpy as np
from PIL import Image

WIDTH, HEIGHT = 1080, 1920
DISK_IN, DISK_OUT = 3.0, 14.0      # 3 is the last stable orbit
CAPTURE = 1.5 * np.sqrt(3)         # aimed closer than this, light is lost


# Einstein's equation for light.
# u = 1 / distance to the black hole
def einstein(u):
    return 1.5 * u**2 - u


# Follow rays of light around the black hole.
# b = how far off-centre each ray is aimed
def light_path(b, start, steps, h):
    u = np.full_like(b, 1 / start)
    w = np.sqrt(1 / b**2 - u**2 * (1 - u))
    path = [u]
    # One small step at a time, all rays at once.
    for _ in range(steps):
        u, w = runge_kutta(u, w, h)
        path.append(u)
    return np.array(path)


def runge_kutta(u, w, h):
    """One 4th-order step of u'' = einstein(u), where w = u'."""
    a1, b1 = w, einstein(u)
    a2, b2 = w + h/2 * b1, einstein(u + h/2 * a1)
    a3, b3 = w + h/2 * b2, einstein(u + h/2 * a2)
    a4, b4 = w + h * b3, einstein(u + h * a3)
    u = u + h/6 * (a1 + 2*a2 + 2*a3 + a4)
    w = w + h/6 * (b1 + 2*b2 + 2*b3 + b4)
    return np.clip(u, -1, 3), np.clip(w, -9, 9)


# Gas racing towards us looks brighter.
def doppler(r, spin):
    speed = np.sqrt(0.5 / r**3)
    return np.sqrt(1 - 1.5 / r) / (1 - speed * spin)


class Rays:
    """Every light path that can reach a camera at one distance, solved once."""
    STEP, STEPS, FINE = 0.0125, 790, 1e-5

    def __init__(self, distance, reach, mass=1.0):
        self.mass, self.edge = mass, CAPTURE * mass
        lost = np.geomspace(self.FINE, CAPTURE - 0.01, 400)
        free = np.geomspace(self.FINE, max(reach / mass, 4), 1200)
        self.log_lost = np.log(lost[1] / lost[0])
        self.log_free = np.log(free[1] / free[0])
        b = np.concatenate([CAPTURE - lost[::-1], CAPTURE + free])
        path = light_path(b, distance / mass, self.STEPS, self.STEP)

        gone = np.logical_or.accumulate(path < 0)       # escaped to infinity
        i, k = gone.argmax(0), np.arange(b.size)
        before, after = path[np.maximum(i - 1, 0), k], path[i, k]
        slope = np.where(after == before, 1, after - before)
        leaves = np.where(gone.any(0), (i - after / slope) * self.STEP, np.nan)
        self.leaves = leaves.astype(np.float32)
        self.path = np.where(gone, -1, path / mass).astype(np.float32)

    def index(self, b):
        """Position of each ray in the table (which is finest near capture)."""
        gap = (b - self.edge) / self.mass
        place = np.log(np.maximum(np.abs(gap), self.FINE) / self.FINE)
        i = np.where(gap > 0, 400 + place / self.log_free, 399 - place / self.log_lost)
        return np.clip(i, 0, 1599).astype(np.float32)

    def exit_angle(self, i):
        """Direction in which the ray leaves for infinity (NaN if captured)."""
        k = np.minimum(i.astype(np.int32), 1598)
        f = i - k
        return self.leaves[k] * (1 - f) + self.leaves[k + 1] * f

    def closeness(self, i, angle):
        """1 / distance to the black hole after turning by `angle`."""
        return sample(self.path, np.minimum(angle / self.STEP, self.STEPS - 1), i)


@dataclass
class Camera:
    """Where we look from. Angles in degrees, positions in pixels."""
    distance: float = 21.0
    height: float = 7.0            # above the plane of the disk
    turn: float = 25.0
    roll: float = 17.0
    focal: float = 1400.0
    x: float = WIDTH / 2           # where the black hole sits in the picture
    y: float = HEIGHT / 2


def sample(texture, y, x):
    """Smooth lookup in a texture that wraps around at its edges."""
    h, w = texture.shape[:2]
    y0, x0 = np.floor(y).astype(np.int32), np.floor(x).astype(np.int32)
    fy, fx = (y - y0).astype(np.float32), (x - x0).astype(np.float32)
    if texture.ndim == 3:
        fy, fx = fy[..., None], fx[..., None]
    y0, x0 = y0 % h, x0 % w
    y1, x1 = (y0 + 1) % h, (x0 + 1) % w
    return ((texture[y0, x0] * (1 - fx) + texture[y0, x1] * fx) * (1 - fy)
            + (texture[y1, x0] * (1 - fx) + texture[y1, x1] * fx) * fy)


def fractal(shape, stretch, power, seed):
    """Seamless clouds: random waves that get weaker at finer scales."""
    rng = np.random.default_rng(seed)
    ky = np.fft.fftfreq(shape[0]) * shape[0]
    kx = np.fft.rfftfreq(shape[1]) * shape[1] * stretch
    k = np.hypot(ky[:, None], kx[None])
    k[0, 0] = np.inf
    n = np.fft.irfft2(np.fft.rfft2(rng.normal(size=shape)) * k ** -power, shape)
    return ((n - n.mean()) / n.std()).astype(np.float32)


@lru_cache(None)
def glow_colours():
    """RGB colour of anything hot, 1000 to 16000 K (Planck's law + the eye)."""
    nm = np.arange(380, 781, 5.0)
    kelvin = np.linspace(1000, 16000, 600)[:, None]
    planck = nm ** -5 / (np.exp(1.4388e7 / (nm * kelvin)) - 1)

    def bell(peak, left, right):
        return np.exp(-0.5 * ((nm - peak) / np.where(nm < peak, left, right)) ** 2)

    eye = np.stack([1.056 * bell(599.8, 37.9, 31) + 0.362 * bell(442, 16, 26.7)
                    - 0.065 * bell(501.1, 20.4, 26.2),
                    0.821 * bell(568.8, 46.9, 40.5) + 0.286 * bell(530.9, 16.3, 31.1),
                    1.217 * bell(437, 11.8, 36) + 0.681 * bell(459, 26, 13.8)])
    to_rgb = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415],
                       [0.0557, -0.2040, 1.0570]])
    rgb = (planck @ eye.T @ to_rgb.T).clip(0)
    return (rgb / rgb.max(1, keepdims=True)).astype(np.float32)


def colour_of(kelvin):
    return glow_colours()[((kelvin - 1000) / 25.04).clip(0, 599).astype(np.int32)]


class Sky:
    """Stars and the Milky Way, painted once and wrapped around everything."""

    def __init__(self, seed=3):
        rng = np.random.default_rng(seed)
        h, w = 1024, 2048
        lat = np.linspace(-np.pi / 2, np.pi / 2, h)[:, None]
        lon = np.linspace(-np.pi, np.pi, w, endpoint=False)[None]
        clouds, dust = fractal((h, w), 1, 1.45, seed + 1), fractal((h, w), 0.7, 1.3, seed + 2)
        waves = 0.03 * fractal((h, w), 2, 2.2, seed + 3)
        band = np.exp(-np.abs(lat + waves) / 0.15) * (0.3 + 0.7 * np.exp(-(lon / 1.5) ** 2))
        core = np.exp(-(lon / 0.42) ** 2 - (lat / 0.19) ** 2)
        lane = np.exp(-((lat + 1.6 * waves) / 0.085) ** 2) * np.clip(0.75 + 0.55 * dust, 0, 3)
        light = (band + 0.9 * core) * np.exp(0.8 * clouds) * np.exp(-2.1 * lane)
        warm = np.clip(core * 1.5 + 0.35 * lane, 0, 1)[..., None]
        tint = warm * [1.0, 0.66, 0.40] + (1 - warm) * [0.52, 0.68, 1.0]
        nebula = np.clip(fractal((h, w), 1, 1.5, seed + 4) - 1.3, 0, 2) * band
        self.glow = (0.12 * light[..., None] * tint + 0.11 * nebula[..., None] * [1, 0.2, 0.42]
                     + [0.0010, 0.0012, 0.0022]).astype(np.float32)

        self.stars = np.zeros((4096, 8192, 3), np.float16)
        n = 150_000
        crowd = rng.random(n) < 0.6                          # most sit in the band
        y = np.where(crowd, rng.laplace(0, 0.16, n), np.arcsin(rng.uniform(-1, 1, n)))
        y = ((y / np.pi + 0.5) * 4096).astype(int) % 4096
        x = rng.integers(0, 8192, n)
        power = np.minimum(0.035 * rng.pareto(1.25, n) + 0.02, 9)
        shade = colour_of(rng.choice([3400, 4600, 5800, 7600, 11000], n)
                          * rng.uniform(0.9, 1.1, n)) * power[:, None]
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                spread = 0.45 + 0.12 * np.sqrt(power)
                spot = np.exp(-(dy * dy + dx * dx) / (2 * spread ** 2)) / (1 + power ** 0.4)
                np.add.at(self.stars, ((y + dy) % 4096, (x + dx) % 8192),
                          (shade * spot[:, None]).astype(np.float16))

    def light(self, x, y, z):
        """Light coming from a direction (x, y, z)."""
        x, y, z = 0.82 * x + 0.57 * z, y, 0.82 * z - 0.57 * x      # tilt the band
        lat = np.arcsin(np.clip(z, -1, 1)) / np.pi + 0.5
        lon = np.arctan2(y, x) / (2 * np.pi) + 0.5
        return (sample(self.glow, lat * 1023, lon * 2048)
                + sample(self.stars, lat * 4095, lon * 8192).astype(np.float32))


class Disk:
    """Hot gas on circular orbits around the black hole."""
    LIFE = 80.0                    # how long a swirl lives before it is renewed

    def __init__(self, seed=11):
        self.clouds = fractal((2048, 4096), 3.4, 1.22, seed)
        self.time, self.swirl, self.doppler, self.lit = 0.0, 1.0, 1.0, 99.0

    def density(self, r, angle):
        """Clouds sheared by the orbits: the closer the gas, the faster it moves.

        The shear would wind the pattern up forever, so two copies take turns.
        """
        speed, total = np.sqrt(0.5 / r**3), 0
        for turn in (0.0, 0.5):
            cycle = self.time / self.LIFE + turn
            age, n = cycle % 1, np.floor(cycle)
            a = angle - speed * (age - 0.5) * self.LIFE
            y, x = np.log(r) * 640 + 397 * n + 911 * turn, a * (4096 / (2 * np.pi)) + 701 * n
            wave = sample(self.clouds, y, x) + 0.42 * sample(self.clouds, y * 3.7, x * 4)
            wave += 0.5 - 0.7 * np.abs(sample(self.clouds, y * 9.1, x * 11))   # filaments
            total = total + wave * np.sin(np.pi * age) ** 2
        return total

    def light(self, r, angle, spin):
        """Colour and opacity of the gas."""
        shift = 1 + (doppler(r, spin) - 1) * self.doppler
        heat = (DISK_IN / r) ** 0.75 * (1 - 0.985 * np.sqrt(DISK_IN / r)) ** 0.25 / 0.49
        edge = (np.clip((DISK_OUT - r) / 7, 0, 1) ** 1.4 * np.clip((r - DISK_IN) / 0.3, 0, 1)
                * np.clip((self.lit - r) / 0.8, 0, 1))
        dense = np.exp(0.72 * self.swirl * self.density(r, angle) - 0.12) * edge
        front = np.exp(-((self.lit - r - 0.6) / 0.5) ** 2)       # the ignition wave
        glow = 2.7 * heat**3 * shift**4 * dense * (1 + 5 * front)
        colour = colour_of(4250 * heat * shift * (1 + 0.4 * front))
        return colour * glow[:, None], (1 - np.exp(-2.4 * dense))[:, None]


def trace(cam, sky, disk=None, gravity=1.0, shift=(0.5, 0.5), size=(WIDTH, HEIGHT)):
    """The light arriving at every pixel, as an array (height, width, 3)."""
    (w, h), mass = size, max(gravity, 1e-3)
    x = ((np.arange(w) + shift[0]) * WIDTH / w - cam.x).astype(np.float32)
    y = (cam.y - (np.arange(h) + shift[1]) * WIDTH / w).astype(np.float32)
    turn, height, roll = np.radians([cam.turn, cam.height, cam.roll])

    # n points from the black hole to the camera
    n = np.array([np.cos(height) * np.cos(turn), np.cos(height) * np.sin(turn), np.sin(height)])
    right = np.array([-np.sin(turn), np.cos(turn), 0])
    up = np.cross(n, right)

    def aim(off):                       # exact for a camera that hovers in place
        return (cam.distance * np.sin(np.arctan(off / cam.focal))
                / np.sqrt(1 - mass / cam.distance))

    corner = np.hypot(np.abs(x).max(), np.abs(y).max()) + 2
    rays = Rays(cam.distance, aim(corner), mass)
    picture = np.empty((h, w, 3), np.float32)
    for top in range(0, h, 160):                       # strips keep memory use low
        row = y[top:top + 160, None]
        sx = (x[None] * np.cos(roll) + row * np.sin(roll)).ravel()
        sy = (row * np.cos(roll) - x[None] * np.sin(roll)).ravel()
        off = np.hypot(sx, sy) + 1e-3
        sx, sy = sx / off, sy / off
        ex, ey, ez = (sx * right[i] + sy * up[i] for i in range(3))
        picture[top:top + 160] = shade(
            rays, aim(off), n, ex, ey, ez, sky, disk, aim(1.0) * WIDTH / w,
            (sx, sy, roll, cam)).reshape(-1, w, 3)
    return picture


def shade(rays, b, n, ex, ey, ez, sky, disk, pixel, screen):
    """Add up everything each ray meets, from the back to the front."""
    i = rays.index(b)
    light = np.zeros((b.size, 3), np.float32)
    angle = rays.exit_angle(i)
    free = np.flatnonzero(angle == angle)              # the others were captured
    c, s = np.cos(angle[free]), np.sin(angle[free])
    if hasattr(sky, "light"):
        light[free] = sky.light(n[0] * c + ex[free] * s, n[1] * c + ey[free] * s,
                                n[2] * c + ez[free] * s)
    else:                                              # a flat picture far behind
        light[free] = sky(s / np.minimum(c, -1e-3) * -1, *(q[free] for q in screen[:2]),
                          *screen[2:])
    if disk is None:
        return light

    # Each ray crosses the plane of the disk every half turn. The later images
    # are thinner than a pixel, so there we average several rays.
    spin = b * (n[1] * ex - n[0] * ey)                 # spin of the light itself
    first = np.arctan2(n[2], -ez) % np.pi
    layers = [(2, k / 8 - 0.44, 1 / 8) for k in range(8)]
    layers += [(1, k / 2 - 0.25, 1 / 2) for k in range(2)] + [(0, 0, 1)]
    for turn, offset, weight in layers:
        some = np.flatnonzero(np.abs(b - rays.edge) < (1e9, 5, 0.1)[turn])
        angle = first[some] + turn * np.pi
        ray = i[some] if turn == 0 else rays.index(b[some] + offset * pixel)
        u = rays.closeness(ray, angle)
        hit = np.flatnonzero((u > 1 / DISK_OUT) & (u < 1 / DISK_IN) & (angle < 9.8))
        if hit.size == 0:
            continue
        r, angle, some = 1 / u[hit], angle[hit], some[hit]
        x = n[0] * np.cos(angle) + ex[some] * np.sin(angle)
        y = n[1] * np.cos(angle) + ey[some] * np.sin(angle)
        glow, cover = disk.light(r, np.arctan2(y, x), spin[some])
        light[some] = light[some] * (1 - weight * cover) + glow * weight
    return light


@lru_cache(None)
def blur(n, size):
    d = np.arange(n)[:, None] - np.arange(n)
    g = np.exp(-0.5 * (d / size) ** 2)
    return (g / g.sum(1, keepdims=True)).astype(np.float32)


def develop(light, exposure=0.8, glow=1.0):
    """Turn light into a photograph: lens glow, then a film-like curve."""
    h, w = light.shape[:2]
    light = np.minimum(light * exposure, 14)
    small = light.reshape(h // 4, 4, w // 4, 4, 3).mean((1, 3))
    halo = np.empty_like(light)
    for c in range(3):
        g = sum(a * blur(h // 4, r * w / WIDTH) @ small[..., c] @ blur(w // 4, r * w / WIDTH)
                for r, a in ((2, 0.16), (9, 0.13), (34, 0.10)))
        halo[..., c] = np.asarray(Image.fromarray(g).resize((w, h), Image.Resampling.BICUBIC))
    v = light + halo * glow
    v = v * (2.51 * v + 0.03) / (v * (2.43 * v + 0.59) + 0.14)       # ACES film curve
    return np.clip(v, 0, 1) ** (1 / 2.2)


def check():
    """Compare with what physics already knows."""
    low, high = 2.0, 3.0
    for _ in range(30):
        b = (low + high) / 2
        lost = light_path(np.array([b]), 1e7, 12000, 0.002).min() > 0
        low, high = (b, high) if lost else (low, b)
    print(f"  point of no return   {low:.6f}   exact {CAPTURE:.6f}")
    print(f"  light past the Sun   {np.degrees(2 * 2953.25 / 6.957e8) * 3600:.2f}\""
          "      measured 1.75\"")


def main():
    start = perf_counter()
    print("BLACK HOLE")
    check()
    sky, disk = Sky(), Disk()
    light = 0
    for k, shift in enumerate([(0.2, 0.6), (0.6, 0.2), (0.8, 0.8)], 1):
        light = light + trace(Camera(), sky, disk, shift=shift) / 3
        print(f"  tracing {k * WIDTH * HEIGHT:,} rays of light")
    picture = Path(__file__).with_name("black_hole.png")
    Image.fromarray((develop(light) * 255).astype(np.uint8)).save(picture)
    print(f"  done in {perf_counter() - start:.1f} seconds: {picture.name}")


if __name__ == "__main__":
    main()
