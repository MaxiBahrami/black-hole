/* ---- end of the official part ---- */
IMRPhenomX_Initialize_Powers(powers_of_lalpi, LAL_PI); IMRPhenomX_Initialize_Powers(powers_of_lalpiHM, LAL_PI);
const QNM = NEW.QNMFits(); IMRPhenomXHM_Initialize_QNMs(QNM);
const start = ({ m1, m2, s1, s2 }) => { const W = NEW.IMRPhenomXWaveformStruct(), M = m1 + m2; IMRPhenomXSetWaveformVariables(W, m1 / M, m2 / M, s1, s2, .125, .01, 0, .001, .3, 1, 0, null, 0); return W; };
/* the hole that is left: how heavy it is (part of the total mass), how fast it spins */
BH.last = hole => { const W = start(hole); return { mass: W.Mfinal, spin: W.afinal }; };
/* all tones of one crash. Each has size(f) and phase(f), wave = size * exp(-i phase), at its own tone f (tests/referee.test.js compares them with LALSuite). plain: about the same shape, but never zero, good for comparing with. ring: where it rings. top: how much higher than the main tone */
BH.tones = (hole, list = [[2, 2], [3, 3], [4, 4], [2, 1]]) => { const W = start(hole), A = NEW.IMRPhenomXAmpCoefficients(), P = NEW.IMRPhenomXPhaseCoefficients(), p = NEW.IMRPhenomX_UsefulPowers(); let now = -1; const at = f => { if (f !== now) { IMRPhenomX_Initialize_Powers(p, f); now = f; } return p; };
  IMRPhenomXGetAmplitudeCoefficients(W, A); IMRPhenomXGetPhaseCoefficients(W, P); const fresh = { ...P }; IMRPhenomX_Phase_22_ConnectionCoefficients(W, P); const late = IMRPhenomX_TimeShift_22(P, W); IMRPhenomX_Initialize_Powers(p, W.MfRef); const zero = -(IMRPhenomX_Phase_22(W.MfRef, p, P, W) / W.eta + late * W.MfRef) + LAL_PI_4, F2 = W.fRING;
  const size = f => f > .3 ? 0 : IMRPhenomX_Amplitude_22(f, at(f), A, W), main = { l: 2, m: 2, ring: F2, top: 0, size, plain: size, phase: f => -(IMRPhenomX_Phase_22(f, at(f), P, W) / W.eta + late * f + zero) };
  return { W, list: list.map(([l, m]) => { if (m === 2) return main; const H = NEW.IMRPhenomXHMWaveformStruct(), a = NEW.IMRPhenomXHMAmpCoefficients(), g = NEW.IMRPhenomXHMPhaseCoefficients(); IMRPhenomXHM_SetHMWaveformVariables(l, m, H, W, QNM, null);
    IMRPhenomXHM_FillAmpFitsArray(a); IMRPhenomXHM_FillPhaseFitsArray(g); IMRPhenomXHM_GetAmplitudeCoefficients(a, g, null, fresh, H, W); IMRPhenomXHM_GetPhaseCoefficients(a, g, null, fresh, H, W, null); const F = H.fRING, none = H.Ampzero;
    return { l, m, ring: F, top: F - F2, size: f => none || f > .3 ? 0 : IMRPhenomXHM_Amplitude_noModeMixing(at(f), a, H), plain: f => size(f <= F ? f * F2 / F : f - F + F2) * cbrt(f), phase: f => -IMRPhenomXHM_Phase_noModeMixing(at(f), g, H, W) }; }) }; };
/* only the main tone */
BH.main = hole => BH.tones(hole, [[2, 2]]).list[0];
if (typeof module !== "undefined") module.exports = BH.tones;
})(typeof window !== "undefined" ? window : globalThis);
