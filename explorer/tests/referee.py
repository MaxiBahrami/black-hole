"""Asks LIGO's own program LALSuite for the higher tones, so that our wave can be compared with it. It runs on GitHub's computers: .github/workflows/referee.yml
   pip install lalsuite;  python referee.py > referee.json;  node referee.test.js referee.json"""
import json, sys, numpy as np, lal, lalsimulation as sim
SUN, MPC, TONES = lal.MSUN_SI, 1e6 * lal.PC_SI, [(2, 2), (3, 3), (4, 4), (2, 1)]
note = lambda *a: print(*a, file=sys.stderr)
def tones():
    """each tone of IMRPhenomXHM alone, for 400 crashes with chance masses and spins: its size and its phase at 40 places"""
    out = []; r = np.random.default_rng(1)
    some = [(1.0, .3, -.2), (1.0, .4, .4), (.999, 0, 0), (.9, 0, 0), (.5, -.4, .5), (.11, 0, 0), (.05, .7, .2), (.8, .98, .98), (.3, -.98, -.98), (.12, .97, -.9)]
    for q, s1, s2 in some + [(float(np.exp(-3 * a)), float(b), float(c)) for a, b, c in zip(r.random(390), r.uniform(-.99, .99, 390), r.uniform(-.99, .99, 390))]:
        M = 60.; m1, m2 = M / (1 + q), M * q / (1 + q); sec = M * lal.MTSUN_SI; x = np.geomspace(.004, .2, 40); fs = lal.CreateREAL8Sequence(40); fs.data = x / sec; one = {}
        for l, m in TONES:
            if m == 2: h = sim.SimIMRPhenomXASFrequencySequence(fs, m1 * SUN, m2 * SUN, s1, s2, 1e6 * lal.PC_SI, 0., 20., lal.CreateDict())
            else: h = sim.SimIMRPhenomXHMFrequencySequenceOneMode(fs, m1 * SUN, m2 * SUN, s1, s2, l, m, 1e6 * lal.PC_SI, 0., 20., lal.CreateDict())
            y = h.data.data / (M * lal.MRSUN_SI * sec / (1e6 * lal.PC_SI))
            if m != 2: y = np.conj(y)   # LALSuite gives a single higher tone mirrored: as the tone -m
            one["%d,%d" % (l, m)] = {"size": np.abs(y).tolist(), "phase": np.angle(y).tolist()}
        out.append({"q": q, "s1": s1, "s2": s2, "f": x.tolist(), "tones": one})
    return out
def params(both):
    p = lal.CreateDict(); a = sim.SimInspiralCreateModeArray()
    for l, m in TONES:
        sim.SimInspiralModeArrayActivateMode(a, l, m)
        if both: sim.SimInspiralModeArrayActivateMode(a, l, -m)
    sim.SimInspiralWaveformParamsInsertModeArray(p, a); return p
def whole():
    """all tones together, from three programs: what a detector would feel for the two directions of stretching"""
    out = []
    for q, s1, s2, M, tilt in [(.25, .1, 0, 60., 1.0), (.5, .3, -.2, 70., .8), (.12, 0, 0, 40., 1.2), (.25, 0, 0, 60., 2.2)]:
        m1, m2 = M / (1 + q), M * q / (1 + q); one = {"q": q, "s1": s1, "s2": s2, "M": M, "tilt": tilt, "df": .125, "from": 160, "waves": {}}
        for name, both in (("IMRPhenomHM", False), ("IMRPhenomXHM", True), ("SEOBNRv4HM", False)):
            for ref in ((20., 60.) if name == "IMRPhenomHM" else (20.,)):
                try:
                    a = (m1 * SUN, m2 * SUN, 0., 0., s1, 0., 0., s2, 400 * MPC, tilt, 0., 0., 0., 0., .125, 20. if name[0] == "I" else 14., 1024., ref)
                    kind = sim.GetApproximantFromString(name)
                    p, c = sim.SimInspiralChooseFDWaveform(*a, params(both), kind) if name[0] == "I" else sim.SimInspiralFD(*a, None, kind)
                    # their time zero does not matter: the comparison looks for the best time
                    n = slice(160, 4096); one["waves"][name + (" ref 60" if ref == 60 else "")] = {"pr": (p.data.data[n].real * 1e21).tolist(), "pi": (p.data.data[n].imag * 1e21).tolist(), "cr": (c.data.data[n].real * 1e21).tolist(), "ci": (c.data.data[n].imag * 1e21).tolist()}
                    note(name, q, "ok", p.f0, p.deltaF, len(p.data.data))
                except Exception as e: note(name, q, "failed:", e)
        out.append(one)
    return out
def strong():
    """the strongest crash, GW250114, with its official masses: how loud do three programs make each tone, and what does the whole wave look like?"""
    out = []
    for m1, m2, s, z, tilt in [(33.76, 32.26, -.03, .09, .5), (33.76, 32.26, -.03, .09, .8), (36., 24., .1, .09, .8), (40., 14., 0., .09, .8)]:
        one = {"m1": m1, "m2": m2, "s": s, "z": z, "tilt": tilt, "waves": {}, "alone": {}}
        for name in ("IMRPhenomHM", "IMRPhenomXHM", "SEOBNRv4HM"):
            fd = name[0] == "I"; kind = sim.GetApproximantFromString(name)
            def get(df, modes):
                a = (m1 * (1 + z) * SUN, m2 * (1 + z) * SUN, 0., 0., s, 0., 0., s, 400 * MPC, tilt, 0., 0., 0., 0., df, 20. if fd else 14., 1024., 20.)
                return sim.SimInspiralChooseFDWaveform(*a, modes, kind) if fd else sim.SimInspiralFD(*a, modes, kind)
            try:
                p, c = get(1 / 32, params(name == "IMRPhenomXHM")); n = slice(640, 32001)
                one["waves"][name] = {k: [float("%.6g" % v) for v in x * 1e21] for k, x in (("pr", p.data.data[n].real), ("pi", p.data.data[n].imag), ("cr", c.data.data[n].real), ("ci", c.data.data[n].imag))}
                for l, m in TONES:
                    d = lal.CreateDict(); a = sim.SimInspiralCreateModeArray(); sim.SimInspiralModeArrayActivateMode(a, l, m)
                    if name == "IMRPhenomXHM": sim.SimInspiralModeArrayActivateMode(a, l, -m)
                    sim.SimInspiralWaveformParamsInsertModeArray(d, a); p, c = get(.125, d)
                    one["alone"].setdefault(name, {})["%d,%d" % (l, m)] = {k: [float("%.6g" % v) for v in x[160:8001:4] * 1e21] for k, x in (("re", p.data.data.real), ("im", p.data.data.imag))}   # every 0.5 Hz from 20 Hz
                note("strong", name, tilt, "ok", p.f0, p.deltaF)
            except Exception as e: note("strong", name, "failed:", e)
        out.append(one)
    return out
print(json.dumps({"program": "lalsimulation " + sim.__version__, "tones": tones(), "whole": whole(), "strong": strong()}))
