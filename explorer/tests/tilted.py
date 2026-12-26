"""LIGO's own program LALSuite invents crashes with tilted spins (IMRPhenomXPHM), for the third test in HIGHER-TONES-RULES.md. It runs on GitHub's computers: .github/workflows/tilted.yml
   python tilted.py asked.txt folder [level]     asked.txt comes from  WAVES=ask node honest-check.js ...     level: the same crashes, but no spin points sideways, and only our four tones"""
import json, os, sys, numpy as np, lal, lalsimulation as sim
SUN, MPC, DF, KA, KB = lal.MSUN_SI, 1e6 * lal.PC_SI, 1 / 32, 640, 32000
level = len(sys.argv) > 3 and sys.argv[3] == "level"
os.makedirs(sys.argv[2], exist_ok=True)
for line in open(sys.argv[1]):
    q = json.loads(line); a, b = ([0., 0., s[2]] if level else s for s in (q["a"], q["b"])); p = lal.CreateDict()
    if level:
        m = sim.SimInspiralCreateModeArray()
        for l, k in ((2, 2), (3, 3), (2, 1), (4, 4)):
            sim.SimInspiralModeArrayActivateMode(m, l, k); sim.SimInspiralModeArrayActivateMode(m, l, -k)
        sim.SimInspiralWaveformParamsInsertModeArray(p, m)
    # only for looking into differences (see why-not-alike.yml). EXACT=1: without LALSuite's own shortcut for the higher tones and the tilt. MODEL: another formula. ONLY=3,3: the main tone and this one
    if os.environ.get("EXACT"):
        sim.SimInspiralWaveformParamsInsertPhenomXHMThresholdMband(p, 0.); sim.SimInspiralWaveformParamsInsertPhenomXPHMThresholdMband(p, 0.)
    if os.environ.get("ONLY"):
        m = sim.SimInspiralCreateModeArray()
        for l, k in {(2, 2), tuple(int(v) for v in os.environ["ONLY"].split(","))}:
            sim.SimInspiralModeArrayActivateMode(m, l, k); sim.SimInspiralModeArrayActivateMode(m, l, -k)
        sim.SimInspiralWaveformParamsInsertModeArray(p, m)
    # the two directions of stretching at every tone from 20 to 1000 hertz. The spins are given at 20 hertz
    h, c = sim.SimInspiralChooseFDWaveform(q["m1"] * SUN, q["m2"] * SUN, *a, *b, q["d"] * MPC, q["tilt"], q["turn"], 0., 0., 0., DF, 20., 1024., 20., p, getattr(sim, os.environ.get("MODEL", "IMRPhenomXPHM")))
    h, c = (np.append(w.data.data, np.zeros(max(0, KB + 1 - len(w.data.data))))[KA:KB + 1] for w in (h, c))
    assert np.all(np.isfinite(h)) and np.any(h), q["piece"]
    np.concatenate([h.real, h.imag, c.real, c.imag]).astype("<f8").tofile(os.path.join(sys.argv[2], q["piece"] + ".f64"))
