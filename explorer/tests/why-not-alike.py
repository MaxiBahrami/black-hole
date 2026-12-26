"""LIGO's formula with tilt, used without tilt: is it the formula without tilt? Main tone only. It runs on GitHub's computers: .github/workflows/why-not-alike.yml"""
import numpy as np, lal, lalsimulation as sim
SUN, MPC, DF, KA, KB = lal.MSUN_SI, 1e6 * lal.PC_SI, 1 / 32, 640, 32000
f = np.arange(KA, KB + 1) * DF; noise = (f / 60) ** -8 + (f / 60) ** -1.5 + (f / 200) ** 2 + 1   # roughly the shape of LIGO's noise
def wave(name, m1, m2, s1, s2, prec=None, side=0., side2=0., look=.6):
    p = lal.CreateDict(); a = sim.SimInspiralCreateModeArray()
    for k in (2, -2): sim.SimInspiralModeArrayActivateMode(a, 2, k)
    sim.SimInspiralWaveformParamsInsertModeArray(p, a)
    if prec is not None: sim.SimInspiralWaveformParamsInsertPhenomXPrecVersion(p, prec)
    h, _ = sim.SimInspiralChooseFDWaveform(m1 * SUN, m2 * SUN, side, 0., s1, 0., side2, s2, 300 * MPC, look, 0., 0., 0., 0., DF, 20., 1024., 20., p, getattr(sim, name))
    return np.append(h.data.data, np.zeros(KB + 1))[KA:KB + 1]
def alike(a, b):
    n = 1 << 20; z = np.zeros(n, complex); z[KA:KB + 1] = a * np.conj(b) / noise   # the best time and the best turn
    return np.abs(np.fft.ifft(z) * n).max() / np.sqrt((abs(a) ** 2 / noise).sum() * (abs(b) ** 2 / noise).sum())
# The first answer (run 51958684482): with no tilt at all, the usual way (PrecVersion 300, and 220 to 224) is not the formula without tilt as soon as the holes spin. The other ways (101 to 104 and 310 to 330) are. Now: what happens with a little tilt, and does 320 (SpinTaylor) always work?
import time
C = [(20.132, 4.603, .479, .479), (30., 30., .5, .5), (30., 30., -.5, -.5), (30., 20., .1, .1), (90., 60., .3, .3)]
for c in C:
    print("==", c, " part of the spin that points sideways: 300 against no tilt, 320 against no tilt, 300 against 320")
    for side in (0., .0001, .001, .01, .03, .1, .3, .5):
        try: a, b, n = wave("IMRPhenomXPHM", *c, prec=300, side=side), wave("IMRPhenomXPHM", *c, prec=320, side=side), wave("IMRPhenomXHM", *c); print("side %.4f  %.5f  %.5f  %.5f" % (side, alike(a, n), alike(b, n), alike(a, b)), flush=True)
        except Exception as e: print("side", side, "failed:", str(e)[:80], flush=True)
r = np.random.default_rng(3); bad = 0; low = []; t = time.time()
for i in range(150):
    M = np.exp(r.uniform(np.log(15), np.log(260))); q = r.uniform(.2, 1); s1, s2 = r.uniform(-.6, .6, 2); a1, a2 = r.uniform(0, .6, 2)
    try:
        b = wave("IMRPhenomXPHM", M / (1 + q), M * q / (1 + q), s1, s2, prec=320, side=a1, side2=a2, look=r.uniform(.1, 3)); assert np.all(np.isfinite(b)) and np.any(b)
        n = wave("IMRPhenomXPHM", M / (1 + q), M * q / (1 + q), s1, s2, prec=320); low.append(alike(n, wave("IMRPhenomXHM", M / (1 + q), M * q / (1 + q), s1, s2)))
    except Exception as e: bad += 1; print("chance crash", i, M, q, s1, s2, "failed:", str(e)[:80])
print("== 150 chance crashes with 320:", bad, "failed. Without tilt, the least alike is %.5f" % min(low), "seconds", round(time.time() - t))
