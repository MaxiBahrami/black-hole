"""LIGO's formula with tilt, used without tilt: is it the formula without tilt? Main tone only. It runs on GitHub's computers: .github/workflows/why-not-alike.yml"""
import numpy as np, lal, lalsimulation as sim
SUN, MPC, DF, KA, KB = lal.MSUN_SI, 1e6 * lal.PC_SI, 1 / 32, 640, 32000
f = np.arange(KA, KB + 1) * DF; noise = (f / 60) ** -8 + (f / 60) ** -1.5 + (f / 200) ** 2 + 1   # roughly the shape of LIGO's noise
def wave(name, m1, m2, s1, s2, prec=None, spin=None):
    p = lal.CreateDict(); a = sim.SimInspiralCreateModeArray()
    for k in (2, -2): sim.SimInspiralModeArrayActivateMode(a, 2, k)
    sim.SimInspiralWaveformParamsInsertModeArray(p, a)
    if prec is not None: sim.SimInspiralWaveformParamsInsertPhenomXPrecVersion(p, prec)
    if spin is not None: sim.SimInspiralWaveformParamsInsertPhenomXPFinalSpinMod(p, spin)
    h, _ = sim.SimInspiralChooseFDWaveform(m1 * SUN, m2 * SUN, 0., 0., s1, 0., 0., s2, 300 * MPC, .6, 0., 0., 0., 0., DF, 20., 1024., 20., p, getattr(sim, name))
    return np.append(h.data.data, np.zeros(KB + 1))[KA:KB + 1]
def alike(a, b):
    n = 1 << 20; z = np.zeros(n, complex); z[KA:KB + 1] = a * np.conj(b) / noise   # the best time and the best turn
    return np.abs(np.fft.ifft(z) * n).max() / np.sqrt((abs(a) ** 2 / noise).sum() * (abs(b) ** 2 / noise).sum())
def say(text, *a, **k):
    try: print(text, "%.5f" % alike(wave("IMRPhenomXPHM", *a, **k), wave("IMRPhenomXHM", *a)), flush=True)
    except Exception as e: print(text, "failed:", str(e)[:80], flush=True)
p = lal.CreateDict(); print("usual settings: PrecVersion", sim.SimInspiralWaveformParamsLookupPhenomXPrecVersion(p), "FinalSpinMod", sim.SimInspiralWaveformParamsLookupPhenomXPFinalSpinMod(p))
C = (20.132, 4.603, .479, .479); print("== the crash like GW241011 that stopped the test"); say("usual", *C)
for v in (101, 102, 103, 104, 220, 221, 222, 223, 224, 300, 310, 320, 321, 330): say("PrecVersion %d" % v, *C, prec=v)
for s in range(8): say("FinalSpinMod %d" % s, *C, spin=s)
for v in (223, 300, 320):
    for s in (0, 1, 2, 3, 4): say("PrecVersion %d, FinalSpinMod %d" % (v, s), *C, prec=v, spin=s)
print("== usual settings, other crashes")
for M in (25, 60, 150):
    for q in (1, .6, .4, .3, .2):
        for s in (-.5, 0, .2, .5): say("M %d q %.1f spins %.1f" % (M, q, s), M / (1 + q), M * q / (1 + q), s, s)
say("only the heavy one spins", *C[:3], 0.); say("only the light one spins", *C[:2], 0., C[3])
