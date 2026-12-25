/* The wave of two crashing black holes with its higher tones: the published formula "IMRPhenomXHM".
   Main tone: G. Pratten and others (arXiv:2001.11412). Higher tones: C. Garcia-Quiros and others (arXiv:2001.10914). Fitted to supercomputer simulations of about 500 crashes.
   This file is made by a program (tools/wave) from the official source code in LIGO's LALSuite, so that no number was copied by hand. The names are the same as there. Please change the program, not this file.
   Copyright (C) 2018 Geraint Pratten, Sascha Husa; 2019 Marta Colleoni, Cecilio Garcia Quiros. Turned into JavaScript and shortened in December 2026 by Maximilian (github.com/MaxiBahrami/black-hole).
   Free software under the GNU General Public License, version 3 or (at your option) any later version. There is no warranty. See the file LICENSE.
   Units of the total mass. m1 must be the heavier hole. */
(function (root) {
"use strict";
const Math = (root.BH = root.BH || {}).exact || require("./exact.js"), X = Math, BH = root.BH;   // the same digits in every browser
const { pow, sqrt, cbrt, log, exp, floor, atan, atan2, sin, cos, abs } = X, tanh = x => x > 300 ? 1 : 1 - 2 / (exp(2 * x) + 1), fabs = abs, LAL_PI = X.PI, LAL_PI_4 = X.PI / 4, LAL_PI_2 = X.PI / 2, LAL_TWOPI = 2 * X.PI, LAL_GAMMA = 0.577215664901532860606512090082402431, LAL_LN2 = X.LN2, LAL_MSUN_SI = 1, LAL_MTSUN_SI = 1, LAL_MRSUN_SI = 1;
const NULL = null, TRUE = 1, FALSE = 0, XLAL_SUCCESS = 0, DEBUG = 0, NMAX_INSPIRAL_COEFFICIENTS = 15, FALSE_ZERO = 1e-15, N_MAX_COEFFICIENTS_PHASE_INS = 15, N_MAX_COEFFICIENTS_PHASE_INTER = 6, N_MAX_COEFFICIENTS_PHASE_RING = 8, N_MAX_COEFFICIENTS_AMPLITUDE_INS = 3, N_MAX_COEFFICIENTS_AMPLITUDE_INTER = 8, N_MAX_COEFFICIENTS_AMPLITUDE_RING = 6, N_MAX_COEFFICIENTS_AMPLITUDE_RDAUX = 4;
const XLAL_EINVAL = 1, XLAL_EDOM = 2, XLAL_EFUNC = 3, XLALPrintError = () => { throw new Error("IMRPhenomXHM: this wave is not possible"); }, XLAL_ERROR = XLALPrintError, XLAL_ERROR_REAL8 = XLALPrintError, cabs = XLALPrintError, gsl_fcmp = (a, b, e) => abs(a - b) > e * X.max(abs(a), abs(b)) ? 1 : 0, snprintf = (a, b, c, v) => String(v).length, fmod = (a, b) => a - b * X.trunc(a / b), round = x => X.sign(x) * floor(abs(x) + .5), isnan = x => x !== x;
const RE = z => typeof z === "number" ? z : z.re, IM = z => typeof z === "number" ? 0 : z.im, CPLX = f => { const p = f(0); return { re: p, im: f(1) - p }; };
/* a small set of equations with several unknowns */
const gsl_vector_alloc = n => new Float64Array(n), gsl_vector_set = (v, i, x) => { v[i] = x; }, gsl_vector_get = (v, i) => v[i], gsl_matrix_alloc = (n, m) => { const a = []; for (let i = 0; i < n; i++) a.push(new Float64Array(m)); return a; }, gsl_matrix_set = (a, i, j, x) => { a[i][j] = x; }, gsl_permutation_alloc = () => [];
const gsl_linalg_LU_decomp = (a, p) => { const n = a.length; for (let i = 0; i < n; i++) p[i] = i; for (let k = 0; k < n; k++) { let b = k; for (let i = k + 1; i < n; i++) if (abs(a[i][k]) > abs(a[b][k])) b = i; if (b !== k) { const r = a[k], o = p[k]; a[k] = a[b]; a[b] = r; p[k] = p[b]; p[b] = o; } for (let i = k + 1; i < n; i++) { const f = a[i][k] /= a[k][k]; for (let j = k + 1; j < n; j++) a[i][j] -= f * a[k][j]; } } };
const gsl_linalg_LU_solve = (a, p, b, x) => { const n = a.length; for (let i = 0; i < n; i++) { let v = b[p[i]]; for (let j = 0; j < i; j++) v -= a[i][j] * x[j]; x[i] = v; } for (let i = n - 1; i >= 0; i--) { let v = x[i]; for (let j = i + 1; j < n; j++) v -= a[i][j] * x[j]; x[i] = v / a[i][i]; } };
const NEW = {
  QNMFits: () => ({ fring_lm: [0,0,0,0], fdamp_lm: [0,0,0,0] }),
  IMRPhenomXHMWaveformStruct: () => ({ IMRPhenomXHMInspiralAmpVersion: 0, IMRPhenomXHMIntermediateAmpVersion: 0, IMRPhenomXHMInspiralPhaseVersion: 0, IMRPhenomXHMIntermediatePhaseVersion: 0, IMRPhenomXHMRingdownPhaseVersion: 0, IMRPhenomXHMInspiralAmpFitsVersion: 0, IMRPhenomXHMIntermediateAmpFitsVersion: 0, IMRPhenomXHMRingdownAmpFitsVersion: 0, IMRPhenomXHMIntermediatePhaseFitsVersion: 0, IMRPhenomXHMReleaseVersion: 0, MU1: 0, MU2: 0, MU3: 0, NU0: 0, NU4: 0, ZETA1: 0, ZETA2: 0, PNR_DEV_PARAMETER: 0, chi_s: 0, chi_a: 0, fMECOlm: 0, fRING: 0, fDAMP: 0, etaEMR: 0, timeshift: 0, phaseshift: 0, phiref22: 0, ell: 0, emm: 0, modeInt: 0, modeTag: 0, nCollocPtsInterPhase: 0, nCollocPtsInspAmp: 0, nCollocPtsInterAmp: 0, MixingOn: 0, RingdownAmpVeto: 0, ampNorm: 0, AmpEMR: 0, Ampzero: 0, DeltaT: 0, fAmpRDfalloff: 0 }),
  IMRPhenomXHMAmpCoefficients: () => ({ fAmpMatchIN: 0, fAmpMatchInt12: 0, fAmpMatchIM: 0, fRDAux: 0, pnInitial: 0, pnOneThird: 0, pnTwoThirds: 0, pnThreeThirds: 0, pnFourThirds: 0, pnFiveThirds: 0, pnSixThirds: 0, PNdominant: 0, PNdominantlm: 0, ampNorm: 0, PNglobalfactor: 0, rho1: 0, rho2: 0, rho3: 0, delta0: 0, delta1: 0, delta2: 0, delta3: 0, delta4: 0, delta5: 0, alpha0: 0, alpha2: 0, InspiralAmpFits: [0,0,0,0,0,0,0,0,0,0,0,0], IntermediateAmpFits: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], RingdownAmpFits: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], CollocationPointsValuesAmplitudeInsp: [0,0,0], CollocationPointsFreqsAmplitudeInsp: [0,0,0], InspiralCoefficient: [0,0,0], CollocationPointsFreqsAmplitudeInter: [0,0,0,0,0,0,0,0], CollocationPointsValuesAmplitudeInter: [0,0,0,0,0,0,0,0], InterCoefficient: [0,0,0,0,0,0,0,0], nCoefficientsInter: 0, VersionCollocPtsInter: [0,0,0,0,0,0,0,0], CollocationPointsFreqsAmplitudeRD: [0,0,0,0,0,0], CollocationPointsValuesAmplitudeRD: [0,0,0,0,0,0], RDCoefficient: [0,0,0,0,0,0], CollocationPointsFreqsAmplitudeRDAux: [0,0,0,0], CollocationPointsValuesAmplitudeRDAux: [0,0,0,0], RDAuxCoefficient: [0,0,0,0], nCollocPtsRDAux: 0, nCoefficientsRDAux: 0, InterAmpPolOrder: 0, PNAmplitudeInsp: [0,0,0], fcutInsp_seven_thirds: 0, fcutInsp_eight_thirds: 0, fcutInsp_three: 0, InspRescaleFactor: 0, InterRescaleFactor: 0, RDRescaleFactor: 0 }),
  IMRPhenomXHMPhaseCoefficients: () => ({ fPhaseMatchIN: 0, fPhaseMatchIM: 0, deltaphiLM: 0, alpha0: 0, alpha2: 0, alphaL: 0, phi0RD: 0, dphi0RD: 0, c0: 0, c1: 0, c2: 0, c4: 0, cL: 0, CRD: 0, C1RD: 0, CINSP: 0, C1INSP: 0, phi: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], phiL: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], LambdaPN: 0, InspiralPhaseFits: [0,0,0,0], IntermediatePhaseFits: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], NCollocationPointsRD: 0, RDCoefficient: [0,0,0,0,0,0,0,0,0,0,0], NCollocationPointsInt: 0, CollocationPointsFreqsPhaseInter: [0,0,0,0,0,0], CollocationPointsValuesPhaseInter: [0,0,0,0,0,0] }),
  IMRPhenomXWaveformStruct: () => ({ IMRPhenomXInspiralPhaseVersion: 0, IMRPhenomXIntermediatePhaseVersion: 0, IMRPhenomXRingdownPhaseVersion: 0, IMRPhenomXInspiralAmpVersion: 0, IMRPhenomXIntermediateAmpVersion: 0, IMRPhenomXRingdownAmpVersion: 0, MU1: 0, MU2: 0, MU3: 0, NU0: 0, NU4: 0, ZETA1: 0, ZETA2: 0, PNR_DEV_PARAMETER: 0, Mtot: 0, q: 0, eta: 0, delta: 0, chi1L: 0, chi2L: 0, chiEff: 0, chiPNHat: 0, STotR: 0, dchi: 0, dchi_half: 0, a1: 0, eta2: 0, eta3: 0, chi1L2: 0, chi1L3: 0, chi2L2: 0, dphase0: 0, amp0: 0, ampNorm: 0, fMECO: 0, fISCO: 0, fRING: 0, fDAMP: 0, fMax: 0, f_max_prime: 0, fCut: 0, fCutDef: 0, fRef: 0, MfRef: 0, M_sec: 0, phi0: 0, afinal: 0, Mfinal: 0, distance: 0 }),
  IMRPhenomX_UsefulPowers: () => ({ seven_sixths: 0, one_sixth: 0, ten_thirds: 0, eight_thirds: 0, seven_thirds: 0, five_thirds: 0, four_thirds: 0, two_thirds: 0, one_third: 0, four: 0, three: 0, two: 0, itself: 0, m_one: 0, m_two: 0, m_three: 0, m_four: 0, m_one_third: 0, m_two_thirds: 0, m_four_thirds: 0, m_five_thirds: 0, m_seven_thirds: 0, m_eight_thirds: 0, m_ten_thirds: 0, m_one_sixth: 0, m_seven_sixths: 0, log: 0 }),
  IMRPhenomXPhaseCoefficients: () => ({ fPhaseInsMin: 0, fPhaseInsMax: 0, fPhaseRDMin: 0, fPhaseRDMax: 0, fPhaseMatchIN: 0, fPhaseMatchIM: 0, C1Int: 0, C2Int: 0, C1MRD: 0, C2MRD: 0, c0: 0, c1: 0, c2: 0, c4: 0, cL: 0, cRD: 0, cLGR: 0, b0: 0, b1: 0, b2: 0, b3: 0, b4: 0, a0: 0, a1: 0, a2: 0, a3: 0, a4: 0, c4ov3: 0, cLovfda: 0, phi_minus2: 0, phi_minus1: 0, phi0: 0, phi1: 0, phi2: 0, phi3: 0, phi4: 0, phi5: 0, phi6: 0, phi7: 0, phi8: 0, phi9: 0, phi5L: 0, phi6L: 0, phi8L: 0, phi9L: 0, phiNorm: 0, dphi_minus2: 0, dphi_minus1: 0, dphi0: 0, dphi1: 0, dphi2: 0, dphi3: 0, dphi4: 0, dphi5: 0, dphi6: 0, dphi7: 0, dphi8: 0, dphi9: 0, dphi6L: 0, dphi8L: 0, dphi9L: 0, sigma1: 0, sigma2: 0, sigma3: 0, sigma4: 0, sigma5: 0, NCollocationPointsRD: 0, NCollocationPointsInt: 0, NCollocationPointsPhaseIns: 0, CollocationPointsPhaseRD: [0,0,0,0,0], CollocationValuesPhaseRD: [0,0,0,0,0], CollocationPointsPhaseInt: [0,0,0,0,0], CollocationValuesPhaseInt: [0,0,0,0,0], CollocationPointsPhaseIns: [0,0,0,0,0,0], CollocationValuesPhaseIns: [0,0,0,0,0,0] }),
  IMRPhenomXAmpCoefficients: () => ({ fAmpInsMax: 0, fAmpRDMin: 0, fAmpMatchIN: 0, fAmpMatchIM: 0, c0: 0, c1: 0, c2: 0, c4: 0, cL: 0, b0: 0, b1: 0, b2: 0, b3: 0, b4: 0, a0: 0, a1: 0, a2: 0, a3: 0, a4: 0, v1RD: 0, rho1: 0, rho2: 0, rho3: 0, delta0: 0, delta1: 0, delta2: 0, delta3: 0, delta4: 0, delta5: 0, gamma1: 0, gamma2: 0, gamma3: 0, gammaR: 0, gammaD13: 0, gammaD2: 0, pnInitial: 0, pnOneThird: 0, pnTwoThirds: 0, pnThreeThirds: 0, pnFourThirds: 0, pnFiveThirds: 0, pnSixThirds: 0, NCollocationPointsRD: 0, IMRPhenomXRingdownAmpVersion: 0, NCollocationPointsInt: 0, IMRPhenomXIntermediateAmpVersion: 0, IMRPhenomXInspiralAmpVersion: 0, CollocationPointsAmpIns: [0,0,0,0,0], CollocationValuesAmpIns: [0,0,0,0,0] })
};
const powers_of_lalpi = NEW.IMRPhenomX_UsefulPowers(), powers_of_lalpiHM = NEW.IMRPhenomX_UsefulPowers();
/* ---- from here on: made from the official source code ---- */
function IMRPhenomXHM_Phase_noModeMixing(powers_of_Mf, pPhase, pWF, pWF22) {
let Mf = powers_of_Mf.itself;
if (!IMRPhenomX_StepFuncBool(Mf, pPhase.fPhaseMatchIN))
{
let PhiIns = IMRPhenomXHM_Inspiral_Phase_AnsatzInt(Mf, powers_of_Mf, pPhase);
return PhiIns + pPhase.C1INSP*Mf + pPhase.CINSP + pPhase.deltaphiLM;
}
if (IMRPhenomX_StepFuncBool(Mf, pPhase.fPhaseMatchIM))
{
let PhiMRD = IMRPhenomXHM_RD_Phase_AnsatzInt(Mf, powers_of_Mf, pWF, pPhase);
return PhiMRD + pPhase.C1RD*Mf + pPhase.CRD + pPhase.deltaphiLM;
}
let PhiInt = IMRPhenomXHM_Inter_Phase_AnsatzInt(Mf, powers_of_Mf, pWF, pPhase);
return PhiInt + pPhase.deltaphiLM;
}
function IMRPhenomXHM_Inter_Phase_AnsatzInt(ff, powers_of_f, pWFHM, pPhase) {
let invf = powers_of_f.m_one;
let invf3 = powers_of_f.m_three;
let logfv=powers_of_f.log;
let phaseIR;
let fda=pWFHM.fDAMP;
let frd=pWFHM.fRING;
phaseIR = pPhase.c0 *ff + (pPhase.c1)*logfv - (pPhase.c2)*invf -1./3.* (pPhase.c4)*invf3 + (pPhase.cL)* atan((ff - frd)/fda);
return phaseIR;
}
function IMRPhenomXHM_RD_Phase_AnsatzInt(ff, powers_of_f, pWFHM, pPhase) {
let invf = powers_of_f.m_one;
let phaseRD;
let frd=pWFHM.fRING;
let fda=pWFHM.fDAMP;
{phaseRD = pPhase.alpha0*ff -frd*frd *(pPhase.alpha2)*invf + (pPhase.alphaL)* atan((ff-frd)/fda);}
return phaseRD;
}
function IMRPhenomX_StepFuncBool(t, t1) {
return (t >= t1);
}
function IMRPhenomXHM_Inspiral_Phase_AnsatzInt(Mf, powers_of_Mf, pPhase) {
let philm=0.;
let freqs = [powers_of_Mf.m_seven_thirds,powers_of_Mf.m_two,powers_of_Mf.m_five_thirds,powers_of_Mf.m_four_thirds,powers_of_Mf.m_one,powers_of_Mf.m_two_thirds,powers_of_Mf.m_one_third,1.,powers_of_Mf.one_third,powers_of_Mf.two_thirds, Mf, powers_of_Mf.four_thirds, powers_of_Mf.five_thirds, powers_of_Mf.two,powers_of_Mf.seven_thirds];
let logMf=powers_of_Mf.log;
for(let i=0; i<N_MAX_COEFFICIENTS_PHASE_INS; i++)
philm+=(pPhase.phi[i]+pPhase.phiL[i]*(logMf))*freqs[i];
return philm;
}
function IMRPhenomXHM_Amplitude_noModeMixing(powers_of_Mf, pAmp, pWF) {
if(pWF.Ampzero==1){
return 0.;
}
let Amp, Mf = powers_of_Mf.itself;
if (!IMRPhenomX_StepFuncBool(Mf, pAmp.fAmpMatchIN)){
Amp = IMRPhenomXHM_Inspiral_Amp_Ansatz(powers_of_Mf, pWF, pAmp);
}
else if (IMRPhenomX_StepFuncBool(Mf, pAmp.fAmpMatchIM)){
Amp = IMRPhenomXHM_RD_Amp_Ansatz(powers_of_Mf, pWF, pAmp);
}
else if ((pWF.AmpEMR==1) && !IMRPhenomX_StepFuncBool(Mf, pAmp.fAmpMatchInt12)){
let tmp = pAmp.InterAmpPolOrder;
pAmp.InterAmpPolOrder = 1042;
Amp = IMRPhenomXHM_Intermediate_Amp_Ansatz(powers_of_Mf, pWF, pAmp);
pAmp.InterAmpPolOrder = tmp;
}
else{
Amp = IMRPhenomXHM_Intermediate_Amp_Ansatz(powers_of_Mf, pWF, pAmp);
}
if (Amp < 0 && pWF.IMRPhenomXHMReleaseVersion != 122019) Amp = FALSE_ZERO;
return Amp;
}
function IMRPhenomXHM_Intermediate_Amp_Ansatz(powers_of_f, pWFHM, pAmp) {
{
let result = 0., fpower = 1.;
for (let i = 0; i < pAmp.nCoefficientsInter; i++){
result += (pAmp.InterCoefficient[i] * fpower);
fpower *= powers_of_f.itself;
}
result *= powers_of_f.m_seven_sixths;
return result;
}
}
function IMRPhenomXHM_RD_Amp_Ansatz(powers_of_Mf, pWFHM, pAmp) {
let ff = powers_of_Mf.itself;
let frd = pWFHM.fRING;
let fda = pWFHM.fDAMP;
let dfr = ff - frd;
let ampRD = 0.;
{if(pAmp.nCoefficientsRDAux > 0 && !IMRPhenomX_StepFuncBool(ff, pAmp.fRDAux)){
let fpower = 1.;
for (let i = 0; i < pAmp.nCoefficientsRDAux; i++){
ampRD += fpower * pAmp.RDAuxCoefficient[i];
fpower *= ff;
}
}
else if (pWFHM.fAmpRDfalloff > 0 && IMRPhenomX_StepFuncBool(ff, pWFHM.fAmpRDfalloff)){
ampRD = pAmp.RDCoefficient[3] * exp(- pAmp.RDCoefficient[4] * (ff - pWFHM.fAmpRDfalloff));
}
else{
let dfd = fda * pAmp.RDCoefficient[2];
ampRD = pAmp.RDCoefficient[0] * fda / ( exp(pAmp.RDCoefficient[1] / dfd * dfr) * (dfr * dfr + dfd * dfd));
}
}
return ampRD;
}
function IMRPhenomXHM_Inspiral_Amp_Ansatz(powers_of_Mf, pWFHM, pAmp) {
let InspAmp;
let pseudoterms = 0.;
{
InspAmp = IMRPhenomXHM_Inspiral_PNAmp_Ansatz(powers_of_Mf, pWFHM, pAmp);
pseudoterms = powers_of_Mf.seven_thirds / pAmp.fcutInsp_seven_thirds * pAmp.InspiralCoefficient[0]
+ powers_of_Mf.eight_thirds / pAmp.fcutInsp_eight_thirds * pAmp.InspiralCoefficient[1]
+ powers_of_Mf.three / pAmp.fcutInsp_three * pAmp.InspiralCoefficient[2];
pseudoterms *= powers_of_Mf.m_seven_sixths * pAmp.PNdominant;
InspAmp += pseudoterms;
}
return InspAmp ;
}
function IMRPhenomXHM_Inspiral_PNAmp_Ansatz(powers_of_Mf, pWFHM, pAmp) {
let pnAmp;
pnAmp = Math.hypot(RE(pAmp.pnInitial)
+ powers_of_Mf.one_third * RE(pAmp.pnOneThird)
+ powers_of_Mf.two_thirds * RE(pAmp.pnTwoThirds)
+ powers_of_Mf.itself * RE(pAmp.pnThreeThirds)
+ powers_of_Mf.four_thirds * RE(pAmp.pnFourThirds)
+ powers_of_Mf.five_thirds * RE(pAmp.pnFiveThirds)
+ powers_of_Mf.two * RE(pAmp.pnSixThirds)
, IM(pAmp.pnInitial)
+ powers_of_Mf.one_third * IM(pAmp.pnOneThird)
+ powers_of_Mf.two_thirds * IM(pAmp.pnTwoThirds)
+ powers_of_Mf.itself * IM(pAmp.pnThreeThirds)
+ powers_of_Mf.four_thirds * IM(pAmp.pnFourThirds)
+ powers_of_Mf.five_thirds * IM(pAmp.pnFiveThirds)
+ powers_of_Mf.two * IM(pAmp.pnSixThirds)
);
{
pnAmp *= pAmp.PNglobalfactor * powers_of_Mf.m_seven_sixths * pWFHM.ampNorm;
}
return pnAmp;
}
function IMRPhenomXHM_GetPhaseCoefficients(pAmp, pPhase, pAmp22, pPhase22, pWFHM, pWF22, lalParams) {
let ell=pWFHM.ell;
let emm=pWFHM.emm;
for(let i=0; i<NMAX_INSPIRAL_COEFFICIENTS; i++)
{
pPhase.phi[i]=0.;
pPhase.phiL[i]=0.;
}
pPhase.c0 = 0.0;
pPhase.c1 = 0.0;
pPhase.c2 = 0.0;
pPhase.c4 = 0.0;
pPhase.cL = 0.0;
pPhase.alpha0 = 0.0;
pPhase.alpha2 = 0.0;
pPhase.alphaL = 0.0;
let nCollocationPts_inter=pWFHM.nCollocPtsInterPhase;
let eta_m1=1./pWF22.eta;
let modeint=pWFHM.modeInt;
let powers_of_f = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomXHM_Intermediate_CollocPtsFreqs(pPhase,pWFHM,pWF22);
for(let i = 0; i<N_MAX_COEFFICIENTS_PHASE_INTER; i++)
{
pPhase.CollocationPointsValuesPhaseInter[i] = pPhase.IntermediatePhaseFits[modeint*N_MAX_COEFFICIENTS_PHASE_INTER+i](pWF22,pWFHM.IMRPhenomXHMIntermediatePhaseFitsVersion);
pPhase.CollocationPointsValuesPhaseInter[i]=pPhase.CollocationPointsValuesPhaseInter[i]+pWFHM.DeltaT;
}
let fcutRD=pPhase.fPhaseMatchIM;
let fcutInsp=pPhase.fPhaseMatchIN;
let phenXnonLog = [pPhase22.phi_minus2, pPhase22.phi_minus1, pPhase22.phi0,pPhase22.phi1,pPhase22.phi2,pPhase22.phi3,pPhase22.phi4,pPhase22.phi5,pPhase22.phi6,pPhase22.phi7,pPhase22.phi8,pPhase22.phi9,0.,0,0,0];
let phenXLog = [0.,0.,0.,0.,0.,0.,0.,pPhase22.phi5L,pPhase22.phi6L,0.,pPhase22.phi8L,pPhase22.phi9L,0,0,0,0];
let pseudoPN = [0.,0.,0.,0.,0.,0.,0.,0.,0.,0.,pPhase22.sigma1,pPhase22.sigma2,pPhase22.sigma3,pPhase22.sigma4,pPhase22.sigma5];
let m_over_2=emm*0.5, two_over_m=1./m_over_2;
let fact=pPhase22.phiNorm/pWF22.eta;
for(let i=0; i< NMAX_INSPIRAL_COEFFICIENTS; i++){
phenXnonLog[i]=phenXnonLog[i]*fact;
phenXLog[i]=phenXLog[i]*fact;
pseudoPN[i]=pseudoPN[i]*fact;
pPhase.phi[i]=(phenXnonLog[i]+pseudoPN[i]-phenXLog[i]*log(m_over_2))*pow(m_over_2,(10-i)/3.);
pPhase.phiL[i]=phenXLog[i]*pow(m_over_2,(10-i)/3.);
}
if(pWF22.eta>0.01){
pPhase.LambdaPN=IMRPhenomXHM_Insp_Phase_LambdaPN(pWF22.eta, pWFHM.modeTag);
}
else{
pPhase.LambdaPN= pPhase.InspiralPhaseFits[pWFHM.modeInt](pWF22,pWFHM.IMRPhenomXHMInspiralPhaseVersion);
}
pPhase.phi[10]= pPhase.phi[10]+ pPhase.LambdaPN;
let b, x;
let A;
let p;
let s;
p = gsl_permutation_alloc(nCollocationPts_inter);
b = gsl_vector_alloc(nCollocationPts_inter);
x = gsl_vector_alloc(nCollocationPts_inter);
A = gsl_matrix_alloc(nCollocationPts_inter,nCollocationPts_inter);
if(pWFHM.modeTag==21&&pWF22.STotR>=0.8){
let insp_vals = [], FF, diff12, diff23;
for(let i=0; i<3; i++){
FF=two_over_m*pPhase.CollocationPointsFreqsPhaseInter[i];
IMRPhenomX_Initialize_Powers(powers_of_f,FF);
insp_vals[i]=1./pWF22.eta*IMRPhenomX_dPhase_22(FF,powers_of_f,pPhase22,pWF22);
}
diff12=insp_vals[0]-insp_vals[1];
diff23=insp_vals[1]-insp_vals[2];
pPhase.CollocationPointsValuesPhaseInter[1]=pPhase.CollocationPointsValuesPhaseInter[2]+diff23;
pPhase.CollocationPointsValuesPhaseInter[0]=pPhase.CollocationPointsValuesPhaseInter[1]+diff12;
}
let cpoints_indices = [];
cpoints_indices[0]=0;
cpoints_indices[1]=1;
cpoints_indices[4]=5;
if((pWF22.eta<pWFHM.etaEMR)||(emm==ell&&pWF22.STotR>=0.8)||(pWFHM.modeTag==33&&pWF22.STotR<0))
{
cpoints_indices[2]=3;
cpoints_indices[3]=4;
}
else if(pWF22.STotR>=0.8&&pWFHM.modeTag==21){
cpoints_indices[2]=2;
cpoints_indices[3]=4;
}
else{
cpoints_indices[2]=2;
cpoints_indices[3]=3;
}
{let wlm;
if(pWFHM.ell==pWFHM.emm) wlm=2;
else wlm=pWFHM.emm/3.;
pPhase.alpha2=1./pow(pWFHM.fRING,2)*wlm*IMRPhenomXHM_RD_Phase_22_alpha2(pWF22,pWFHM.IMRPhenomXHMRingdownPhaseVersion);
pPhase.alphaL=eta_m1*IMRPhenomXHM_RD_Phase_22_alphaL(pWF22,pWFHM.IMRPhenomXHMRingdownPhaseVersion);
IMRPhenomX_Initialize_Powers(powers_of_f,fcutRD);
pPhase.phi0RD=IMRPhenomXHM_RD_Phase_AnsatzInt(fcutRD, powers_of_f,pWFHM, pPhase);
pPhase.dphi0RD=IMRPhenomXHM_RD_Phase_Ansatz(fcutRD, powers_of_f,pWFHM, pPhase);
for(let i=0; i<nCollocationPts_inter; i++){
let ind=cpoints_indices[i];
gsl_vector_set(b,i,pPhase.CollocationPointsValuesPhaseInter[ind]);
let ff=pPhase.CollocationPointsFreqsPhaseInter[ind], ffm1=1./ff, ffm2=ffm1*ffm1;
let fpowers = [1., (pWFHM.fDAMP)/(pow(pWFHM.fDAMP,2)+pow(ff-(pWFHM.fRING),2)),ffm1,ffm2,ffm2*ffm2, ffm1*ffm2];
for(let j=0; j<nCollocationPts_inter; j++)
gsl_matrix_set(A,i,j,fpowers[j]);
}}
gsl_linalg_LU_decomp(A,p,s);
gsl_linalg_LU_solve(A,p,b,x);
pPhase.c0 = gsl_vector_get(x,0);
pPhase.cL = gsl_vector_get(x,1);
pPhase.c1 = gsl_vector_get(x,2);
pPhase.c2 = gsl_vector_get(x,3);
pPhase.c4 = gsl_vector_get(x,4);
if ( pWFHM.modeTag == 33){
pPhase.c0 = pPhase.c0 + ( pWFHM.PNR_DEV_PARAMETER * pWFHM.NU0 );
pPhase.cL = pPhase.cL + ( pWFHM.PNR_DEV_PARAMETER * pWFHM.NU4 );
pPhase.c1 = pPhase.c1 + ( pWFHM.PNR_DEV_PARAMETER * pWFHM.ZETA2 );
pPhase.c4 = pPhase.c4 + ( pWFHM.PNR_DEV_PARAMETER * pWFHM.ZETA1 );
}
IMRPhenomX_Initialize_Powers(powers_of_f,fcutInsp);
pPhase.C1INSP=IMRPhenomXHM_Inter_Phase_Ansatz(fcutInsp, powers_of_f,pWFHM, pPhase)-IMRPhenomXHM_Inspiral_Phase_Ansatz(fcutInsp, powers_of_f, pPhase);
pPhase.CINSP=-(pPhase.C1INSP*fcutInsp)+IMRPhenomXHM_Inter_Phase_AnsatzInt(fcutInsp, powers_of_f,pWFHM, pPhase)-IMRPhenomXHM_Inspiral_Phase_AnsatzInt(fcutInsp, powers_of_f, pPhase);
IMRPhenomX_Initialize_Powers(powers_of_f,fcutRD);
pPhase.C1RD=IMRPhenomXHM_Inter_Phase_Ansatz(fcutRD, powers_of_f,pWFHM, pPhase)-pPhase.dphi0RD;
pPhase.CRD=-pPhase.C1RD*fcutRD+IMRPhenomXHM_Inter_Phase_AnsatzInt(fcutRD, powers_of_f,pWFHM, pPhase)-pPhase.phi0RD;
let falign;
if(pWF22.eta>pWFHM.etaEMR)
falign=0.6*m_over_2*pWF22.fMECO;
else
falign=m_over_2*pWF22.fMECO;
let powers_of_falign = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_falign,falign);
IMRPhenomX_Initialize_Powers(powers_of_f,two_over_m*falign);
{
let powers_of_MfRef = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_MfRef,pWF22.MfRef);
IMRPhenomX_Phase_22_ConnectionCoefficients(pWF22,pPhase22);
pWFHM.timeshift=IMRPhenomX_TimeShift_22(pPhase22, pWF22);
pWFHM.phiref22 = -1./pWF22.eta*IMRPhenomX_Phase_22(pWF22.MfRef, powers_of_MfRef, pPhase22, pWF22) - pWFHM.timeshift*pWF22.MfRef - pWFHM.phaseshift + 2.0*pWF22.phi0 + LAL_PI_4;
}
let deltaphiLM = m_over_2*(1./pWF22.eta*IMRPhenomX_Phase_22(two_over_m*falign, powers_of_f,pPhase22,pWF22)+pWFHM.phaseshift + pWFHM.phiref22)+pWFHM.timeshift*falign-3.*LAL_PI_4*(1-m_over_2)-(IMRPhenomXHM_Inspiral_Phase_AnsatzInt(falign, powers_of_falign,pPhase)+pPhase.C1INSP*falign+pPhase.CINSP);
pPhase.deltaphiLM=fmod(deltaphiLM,2.*LAL_PI);
if ((pWFHM.modeTag)== 21)
{
let ampsign=IMRPhenomXHM_PN21AmpSign(0.008,pWF22);
if(ampsign>0) pPhase.deltaphiLM+=LAL_PI;
}
}
function IMRPhenomXHM_PN21AmpSign(ff, wf22) {
let eta, chi1, chi2;
eta =wf22.eta;
chi1=wf22.chi1L;
chi2=wf22.chi2L;
let delta=sqrt(1 - 4*eta);
let output=(-16*delta*eta*ff*pow(LAL_PI,1.5))/(3.*sqrt(5)) + (4*pow(2,0.3333333333333333)*(chi1 - chi2 + delta *(chi1+ chi2))*eta*pow(ff,1.3333333333333333)*pow(LAL_PI,1.8333333333333333))/sqrt(5) + (2*pow(2,0.6666666666666666)*eta*(306*delta - 360*delta*eta)*pow(ff,1.6666666666666667)*pow(LAL_PI,2.1666666666666665))/(189.*sqrt(5));
if(output>=0) return(1);
else return(-1);
}
function IMRPhenomX_Phase_22(ff, powers_of_f, pPhase, pWF) {
if (!IMRPhenomX_StepFuncBool(ff, pPhase.fPhaseMatchIN))
{
let PhiIns = IMRPhenomX_Inspiral_Phase_22_AnsatzInt(ff, powers_of_f, pPhase);
return PhiIns;
}
if (IMRPhenomX_StepFuncBool(ff, pPhase.fPhaseMatchIM))
{
let PhiMRD = IMRPhenomX_Ringdown_Phase_22_AnsatzInt(ff, powers_of_f, pWF, pPhase)
+ pPhase.C1MRD + (pPhase.C2MRD * ff);
return PhiMRD;
}
let PhiInt = IMRPhenomX_Intermediate_Phase_22_AnsatzInt(ff, powers_of_f, pWF, pPhase)
+ pPhase.C1Int + (pPhase.C2Int * ff);
return PhiInt;
}
function IMRPhenomX_Intermediate_Phase_22_AnsatzInt(f, powers_of_f, pWF, pPhase) {
let invff1 = powers_of_f.m_one;
let invff2 = powers_of_f.m_two;
let invff3 = powers_of_f.m_three;
let logfv = powers_of_f.log;
let frd = pWF.fRING;
let fda = pWF.fDAMP;
let b0 = pPhase.b0;
let b1 = pPhase.b1;
let b2 = pPhase.b2;
let b3 = pPhase.b3;
let b4 = pPhase.b4;
let cL = pPhase.cLGR;
let phaseOut;
{phaseOut = b0*f + b1*logfv - b2*invff1 - b3*invff2/2.0 - (b4*invff3/3.0) + ( 2.0 * cL * atan( (f - frd) / (2.0 * fda) ) ) / fda ;}
return phaseOut;
}
function IMRPhenomX_Ringdown_Phase_22_AnsatzInt(ff, powers_of_f, pWF, pPhase) {
let invf = powers_of_f.m_one;
let invf3 = powers_of_f.m_three;
let f2o3 = powers_of_f.two_thirds;
let frd = pWF.fRING;
let fda = pWF.fDAMP;
let c0 = pPhase.c0;
let c1 = pPhase.c1;
let c2 = pPhase.c2;
let c4ov3 = pPhase.c4ov3;
let cLovfda = pPhase.cLovfda;
let phaseRDInt;
{phaseRDInt = ( c0*ff + 1.5*c1*f2o3 - c2*invf - c4ov3*invf3 + (cLovfda * atan( (ff - frd )/fda ) ) );}
return phaseRDInt;
}
function IMRPhenomX_Inspiral_Phase_22_AnsatzInt(Mf, powers_of_Mf, pPhase) {
let phasing = 0.0;
phasing += pPhase.phi_minus2 / powers_of_Mf.two_thirds;
phasing += pPhase.phi_minus1 / powers_of_Mf.one_third;
phasing += pPhase.phi0;
phasing += pPhase.phi1 * powers_of_Mf.one_third;
phasing += pPhase.phi2 * powers_of_Mf.two_thirds;
phasing += pPhase.phi3 * Mf;
phasing += pPhase.phi4 * powers_of_Mf.four_thirds;
phasing += pPhase.phi5 * powers_of_Mf.five_thirds;
phasing += pPhase.phi5L * powers_of_Mf.five_thirds * powers_of_Mf.log;
phasing += pPhase.phi6 * powers_of_Mf.two;
phasing += pPhase.phi6L * powers_of_Mf.two * powers_of_Mf.log;
phasing += pPhase.phi7 * powers_of_Mf.seven_thirds;
phasing += pPhase.phi8 * powers_of_Mf.eight_thirds;
phasing += pPhase.phi8L * powers_of_Mf.eight_thirds * powers_of_Mf.log;
phasing += pPhase.phi9 * powers_of_Mf.three;
phasing += pPhase.phi9L * powers_of_Mf.three * powers_of_Mf.log;
phasing += ( pPhase.sigma1 * powers_of_Mf.eight_thirds
+ pPhase.sigma2 * powers_of_Mf.three
+ pPhase.sigma3 * powers_of_Mf.one_third * powers_of_Mf.three
+ pPhase.sigma4 * powers_of_Mf.two_thirds * powers_of_Mf.three
+ pPhase.sigma5 * powers_of_Mf.itself * powers_of_Mf.three
);
phasing = phasing * pPhase.phiNorm * powers_of_Mf.m_five_thirds;
return phasing;
}
function IMRPhenomX_TimeShift_22(pPhase, pWF) {
let linb, tshift, dphi22Ref, frefFit;
linb = XLALSimIMRPhenomXLinb(pWF.eta, pWF.STotR, pWF.dchi, pWF.delta);
frefFit = pWF.fRING-pWF.fDAMP;
let powers_of_frefFit = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_frefFit,frefFit);
dphi22Ref = 1.0 / (pWF.eta)*IMRPhenomX_dPhase_22(frefFit, powers_of_frefFit, pPhase, pWF);
let psi4tostrain=XLALSimIMRPhenomXPsi4ToStrain(pWF.eta, pWF.STotR, pWF.dchi);
tshift = linb-dphi22Ref -2.*LAL_PI*(500+psi4tostrain);
tshift = tshift + ( pWF.PNR_DEV_PARAMETER * pWF.NU0 );
return(tshift);
}
function XLALSimIMRPhenomXPsi4ToStrain(eta, S, dchi) {
let eta2, eta3, eta4, S2, S3, S4;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
S2 = (S*S);
S3 = pow(S,3);
S4 = pow(S,4);
let noSpin = 13.39320482758057 - 175.42481512989315*eta + 2097.425116152503*eta2 - 9862.84178637907*eta3 + 16026.897939722587*eta4;
let eqSpin = (4.7895602776763 - 163.04871764530466*eta + 609.5575850476959*eta2)*S + (1.3934428041390161 - 97.51812681228478*eta + 376.9200932531847*eta2)*S2 + (15.649521097877374 + 137.33317057388916*eta - 755.9566456906406*eta2)*S3 + (13.097315867845788 + 149.30405703643288*eta - 764.5242164872267*eta2)*S4;
let uneqSpin = 105.37711654943146*dchi*sqrt(1. - 4.*eta)*eta2;
return( noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_dPhase_22(ff, powers_of_f, pPhase, pWF) {
if (!IMRPhenomX_StepFuncBool(ff, pPhase.fPhaseMatchIN))
{
let dPhiIns = IMRPhenomX_Inspiral_Phase_22_Ansatz(ff, powers_of_f, pPhase);
return dPhiIns;
}
if (IMRPhenomX_StepFuncBool(ff, pPhase.fPhaseMatchIM))
{
let dPhiMRD = IMRPhenomX_Ringdown_Phase_22_Ansatz(ff, powers_of_f, pWF, pPhase)
+ (pPhase.C2MRD);
return dPhiMRD;
}
let dPhiInt = IMRPhenomX_Intermediate_Phase_22_Ansatz(ff, powers_of_f, pWF, pPhase)
+ (pPhase.C2Int);
return dPhiInt;
}
function IMRPhenomX_Intermediate_Phase_22_Ansatz(ff, powers_of_f, pWF, pPhase) {
let invff1 = powers_of_f.m_one;
let invff2 = powers_of_f.m_two;
let invff3 = powers_of_f.m_three;
let invff4 = powers_of_f.m_four;
let fda = pWF.fDAMP;
let frd = pWF.fRING;
let cL = pPhase.cLGR;
let LorentzianTerm;
let phaseOut = 0;
{LorentzianTerm = (4.0 * cL) / ( (4.0*fda*fda) + (ff - frd)*(ff - frd) );
phaseOut = (pPhase.b0) + (pPhase.b1)*invff1 + (pPhase.b2)*invff2 + (pPhase.b3)*invff3 + (pPhase.b4)*invff4 + LorentzianTerm;}
return phaseOut;
}
function IMRPhenomX_Ringdown_Phase_22_Ansatz(ff, powers_of_f, pWF, pPhase) {
let invf2 = powers_of_f.m_two;
let invf4 = powers_of_f.m_four;
let invf1o3 = powers_of_f.m_one_third;
let frd = pWF.fRING;
let fda = pWF.fDAMP;
let phaseRD;
{phaseRD = ( pPhase.c0 + pPhase.c1*invf1o3 + pPhase.c2*invf2 + pPhase.c4*invf4 + ( pPhase.cL / (fda*fda + (ff - frd)*(ff - frd)) ) );}
return phaseRD;
}
function IMRPhenomX_Inspiral_Phase_22_Ansatz(Mf, powers_of_Mf, pPhase) {
let phaseIN = 0.0;
phaseIN += pPhase.dphi_minus2 / powers_of_Mf.two_thirds;
phaseIN += pPhase.dphi_minus1 / powers_of_Mf.one_third;
phaseIN += pPhase.dphi0;
phaseIN += pPhase.dphi1 * powers_of_Mf.one_third;
phaseIN += pPhase.dphi2 * powers_of_Mf.two_thirds;
phaseIN += pPhase.dphi3 * Mf;
phaseIN += pPhase.dphi4 * powers_of_Mf.four_thirds;
phaseIN += pPhase.dphi5 * powers_of_Mf.five_thirds;
phaseIN += pPhase.dphi6 * powers_of_Mf.two;
phaseIN += pPhase.dphi6L * powers_of_Mf.two * powers_of_Mf.log;
phaseIN += pPhase.dphi7 * powers_of_Mf.seven_thirds;
phaseIN += pPhase.dphi8 * powers_of_Mf.eight_thirds;
phaseIN += pPhase.dphi8L * powers_of_Mf.eight_thirds * powers_of_Mf.log;
phaseIN += pPhase.dphi9 * powers_of_Mf.three;
phaseIN += pPhase.dphi9L * powers_of_Mf.three * powers_of_Mf.log;
phaseIN += ( pPhase.a0 * powers_of_Mf.eight_thirds
+ pPhase.a1 * powers_of_Mf.three
+ pPhase.a2 * powers_of_Mf.eight_thirds * powers_of_Mf.two_thirds
+ pPhase.a3 * powers_of_Mf.eight_thirds * powers_of_Mf.itself
+ pPhase.a4 * powers_of_Mf.eight_thirds * powers_of_Mf.four_thirds
);
phaseIN = phaseIN * powers_of_Mf.m_eight_thirds * (5.0 / (128.0 * powers_of_lalpi.five_thirds));
return phaseIN;
}
function IMRPhenomX_Initialize_Powers(p, number) {
let sixth = pow(number, 1.0 / 6.0);
let m_sixth = 1.0 / sixth;
p.one_sixth = sixth;
p.m_one_sixth = m_sixth;
p.m_one = 1.0 / number;
p.itself = number;
p.one_third = sixth * sixth;
p.m_one_third = 1.0 / (p.one_third);
p.two_thirds = p.one_third * p.one_third;
p.m_two_thirds = 1.0 / p.two_thirds;
p.four_thirds = p.two_thirds * p.two_thirds;
p.m_four_thirds = 1.0 / p.four_thirds;
p.five_thirds = p.four_thirds * p.one_third;
p.m_five_thirds = 1.0 / p.five_thirds;
p.seven_thirds = p.four_thirds * number;
p.m_seven_thirds = 1.0 / p.seven_thirds;
p.eight_thirds = p.seven_thirds * p.one_third;
p.m_eight_thirds = 1.0 / p.eight_thirds;
p.ten_thirds = p.seven_thirds * number;
p.m_ten_thirds = 1.0 / p.ten_thirds;
p.two = number * number;
p.three = p.two * number;
p.four = p.three * number;
p.m_two = 1.0 / p.two;
p.m_three = 1.0 / p.three;
p.m_four = 1.0 / p.four;
p.seven_sixths = p.one_sixth * p.itself;
p.m_seven_sixths = p.m_one_sixth * p.m_one;
p.log = log(number);
return XLAL_SUCCESS;
}
function XLALSimIMRPhenomXLinb(eta, S, dchi, delta) {
let eta2 = eta*eta;
let eta3= eta2*eta, eta4= eta3*eta, eta5=eta3*eta2, eta6=eta4*eta2;
let S2 = S*S;
let S3 = S2*S;
let S4 = S3*S;
let noSpin = 3155.1635543201924 + 1257.9949740608242*eta - 32243.28428870599*eta2 + 347213.65466875216*eta3 - 1.9223851649491738e6*eta4 + 5.3035911346921865e6*eta5 - 5.789128656876938e6*eta6;
let eqSpin = (-24.181508118588667 + 115.49264174560281*eta - 380.19778216022763*eta2)*S + (24.72585609641552 - 328.3762360751952*eta + 725.6024119989094*eta2)*S2 + (23.404604124552 - 646.3410199799737*eta + 1941.8836639529036*eta2)*S3 + (-12.814828278938885 - 325.92980012408367*eta + 1320.102640190539*eta2)*S4;
let uneqSpin = -148.17317525117338*dchi*delta*eta2;
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Phase_22_ConnectionCoefficients(pWF, pPhase) {
let fIns = pPhase.fPhaseMatchIN;
let fInt = pPhase.fPhaseMatchIM;
let powers_of_fIns = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_fIns,fIns);
let DPhiIns = IMRPhenomX_Inspiral_Phase_22_Ansatz(fIns,powers_of_fIns,pPhase);
let DPhiInt = IMRPhenomX_Intermediate_Phase_22_Ansatz(fIns,powers_of_fIns,pWF,pPhase);
pPhase.C2Int = DPhiIns - DPhiInt;
let phiIN = IMRPhenomX_Inspiral_Phase_22_AnsatzInt(fIns,powers_of_fIns,pPhase);
let phiIM = IMRPhenomX_Intermediate_Phase_22_AnsatzInt(fIns,powers_of_fIns,pWF,pPhase);
pPhase.C1Int = phiIN - phiIM - (pPhase.C2Int * fIns);
let powers_of_fInt = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_fInt,fInt);
let phiIMC = IMRPhenomX_Intermediate_Phase_22_AnsatzInt(fInt,powers_of_fInt,pWF,pPhase) + pPhase.C1Int + pPhase.C2Int*fInt;
let phiRD = IMRPhenomX_Ringdown_Phase_22_AnsatzInt(fInt,powers_of_fInt,pWF,pPhase);
let DPhiIntC = IMRPhenomX_Intermediate_Phase_22_Ansatz(fInt,powers_of_fInt,pWF,pPhase) + pPhase.C2Int;
let DPhiRD = IMRPhenomX_Ringdown_Phase_22_Ansatz(fInt,powers_of_fInt,pWF,pPhase);
pPhase.C2MRD = DPhiIntC - DPhiRD;
pPhase.C1MRD = phiIMC - phiRD - pPhase.C2MRD*fInt;
return;
}
function IMRPhenomXHM_Inter_Phase_Ansatz(ff, powers_of_f, pWFHM, pPhase) {
let invf = powers_of_f.m_one;
let invf2 = powers_of_f.m_two;
let invf4 = powers_of_f.m_four;
let dphaseIR;
let fda=pWFHM.fDAMP;
let frd=pWFHM.fRING;
dphaseIR = ( pPhase.c0 + (pPhase.c1)*invf + (pPhase.c2)*invf2 + (pPhase.c4)*invf4 + ( (pPhase.cL)* fda/(fda*fda +(ff - frd)*(ff - frd)) ) );
return dphaseIR;
}
function IMRPhenomXHM_Inspiral_Phase_Ansatz(Mf, powers_of_Mf, pPhase) {
let dphilm=0.;
let coeffs = [-2,-2.,-5./3,-4./3,-1.,-2./3,-1./3,0.,1./3, 2./3, 1., 4./3, 5./3, 2., 7./3];
let freqs = [powers_of_Mf.m_ten_thirds,powers_of_Mf.m_three,powers_of_Mf.m_eight_thirds,powers_of_Mf.m_seven_thirds,powers_of_Mf.m_two,powers_of_Mf.m_five_thirds,powers_of_Mf.m_four_thirds,powers_of_Mf.m_one,powers_of_Mf.m_two_thirds,powers_of_Mf.m_one_third,1.,powers_of_Mf.one_third, powers_of_Mf.two_thirds, Mf,powers_of_Mf.four_thirds];
let logMf=powers_of_Mf.log;
for(let i=0; i<N_MAX_COEFFICIENTS_PHASE_INS; i++)
dphilm+=((pPhase.phi[i]+pPhase.phiL[i]*(logMf))*coeffs[i]+pPhase.phiL[i])*freqs[i];
return dphilm;
}
function SpheroidalToSpherical(powers_of_Mf, pAmp22, pPhase22, pAmplm, pPhaselm, pWFlm, pWF22) {throw new Error("");}
function IMRPhenomXHM_RD_Phase_Ansatz(ff, powers_of_f, pWFHM, pPhase) {
let frd = pWFHM.fRING;
let fda = pWFHM.fDAMP;
let dphaseRD;
{dphaseRD = ( pPhase.alpha0 + frd*frd*(pPhase.alpha2)*powers_of_f.m_two + ( (pPhase.alphaL)* fda/(fda*fda +(ff - frd)*(ff - frd)) ) );}
return dphaseRD;
}
function IMRPhenomXHM_RD_Phase_22_alphaL(pWF, RDPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let delta=sqrt(1.- 4.*eta), eta2, eta3, eta4, S2;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
S2 = (S*S);
let noSpin = eta*(-1.1926122248825484 + 2.5400257699690143*eta - 16.504334734464244*eta2 + 27.623649807617376*eta3);
let eqSpin = eta3*S*(35.803988443700824 + 9.700178927988006*S - 77.2346297158916*S2) + eta*S*(0.1034526554654983 - 0.21477847929548569*S - 0.06417449517826644*S2) + eta2*S*(-4.7282481007397825 + 0.8743576195364632*S + 8.170616575493503*S2) + eta4*S*(-72.50310678862684 - 39.83460092417137*S + 180.8345521274853*S2);
let uneqSpin = (-0.7428134042821221*pWF.chi1L*pow(eta,3.5) + 0.7428134042821221*pWF.chi2L*pow(eta,3.5) + 17.588573345324154*pow(pWF.chi1L,2)*pow(eta,4.5) - 35.17714669064831*pWF.chi1L*pWF.chi2L*pow(eta,4.5) + 17.588573345324154*pow(pWF.chi2L,2)*pow(eta,4.5))*delta;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_RD_Phase_22_alpha2(pWF, RDPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, delta=sqrt(1-4*eta);
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
let noSpin = 0.2088669311744758 - 0.37138987533788487*eta + 6.510807976353186*eta2 - 31.330215053905395*eta3 + 55.45508989446867*eta4;
let eqSpin = ((0.2393965714370633 + 1.6966740823756759*eta - 16.874355161681766*eta2 + 38.61300158832203*eta3)*S)/(1. - 0.633218538432246*S);
let uneqSpin = pWF.dchi*(0.9088578269496244*pow(eta,2.5) + 15.619592332008951*pWF.dchi*pow(eta,3.5))*delta;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Insp_Phase_LambdaPN(eta, modeInt) {
let output;
let PI = powers_of_lalpiHM.itself;
switch(modeInt){
case 21:
{
output=(2.*PI*(-0.5-2.*log(2)));
break;
}
case 33:
{
output=2./3.*PI*(-21./5.+6.*log(1.5));
break;
}
case 44:
{
output=45045.*PI*(336.-1193.*eta+320.*(-1.+3.*eta)*log(2))/(2.*(-1801800. + 5405400.*eta));
break;
}
}
return -1.*output;
}
function IMRPhenomXHM_Intermediate_CollocPtsFreqs(pPhase, pWFHM, pWF22) {
let fring = pWFHM.fRING, fdamp=pWFHM.fDAMP;
{let fcut= GetfcutInsp(pWF22,pWFHM);
pPhase.CollocationPointsFreqsPhaseInter[0]=fcut;
{
pPhase.CollocationPointsFreqsPhaseInter[1]=(sqrt(3)*(fcut - fring) + 2*(fcut + fring))/4.;
pPhase.CollocationPointsFreqsPhaseInter[2]=(3*fcut + fring)/4.;
pPhase.CollocationPointsFreqsPhaseInter[3]=(fcut + fring)/2.;
pPhase.CollocationPointsFreqsPhaseInter[4]=(fcut + 3*fring)/4.;
pPhase.CollocationPointsFreqsPhaseInter[5]=(fcut + 7*fring)/8.;
pPhase.fPhaseMatchIM = fring-fdamp;
}}
pPhase.fPhaseMatchIN = pWFHM.fMECOlm;
}
function GetfcutInsp(pWF22, pWFHM) {
let MECOf=pWF22.fMECO;
let eta_factor=1.0+0.001*(0.25/pWF22.eta-1.);
return (eta_factor*pWFHM.emm*0.5*MECOf);
}
function IMRPhenomXHM_GetAmplitudeCoefficients(pAmp, pPhase, pAmp22, pPhase22, pWFHM, pWF22) {
pAmp.ampNorm = pWF22.ampNorm;
pAmp.PNdominant = pWF22.ampNorm * pow(2./pWFHM.emm, -7/6.);
switch(pWFHM.modeTag){
case 21:{
if(pWF22.q == 1){
pAmp.PNdominantlm = sqrt(2.) / 3. * 1.5 * pWF22.dchi * 0.5 * pow(2 * LAL_PI / pWFHM.emm, 2/3.);
}
else{
pAmp.PNdominantlm = sqrt(2.) / 3. * pWF22.delta * pow(2 * LAL_PI / pWFHM.emm, 1/3.);
}
break;
}
case 33:{
if(pWF22.q == 1){
pAmp.PNdominantlm = 0.75 * sqrt(5./7) * pWF22.dchi * 0.5 * (65/24. - 28/3. * pWF22.eta) * pow(2 * LAL_PI / pWFHM.emm, 4/3.);
}
else{
pAmp.PNdominantlm = 0.75 * sqrt(5./7) * pWF22.delta * pow(2 * LAL_PI / pWFHM.emm, 1/3.);
}
break;
}
case 44:{
pAmp.PNdominantlm = 4/9. * sqrt(10/7.) * (1 - 3 * pWF22.eta) * pow(2 * LAL_PI / pWFHM.emm, 1/3.);
break;
}
}
pAmp.PNdominantlm = fabs(pAmp.PNdominantlm);
pWFHM.fAmpRDfalloff = 0.;
pAmp.nCoefficientsInter = 0;
{
pAmp.InspRescaleFactor = 0;
pAmp.RDRescaleFactor = 0;
pAmp.InterRescaleFactor = 0;
let num = pWFHM.IMRPhenomXHMIntermediateAmpVersion;
for(let i = 0; i < pWFHM.nCollocPtsInterAmp; i++){
pAmp.VersionCollocPtsInter[pWFHM.nCollocPtsInterAmp - i - 1] = num % 10;
num = Math.floor(num/10);
}
pAmp.nCoefficientsInter = 0;
for (let i = 0; i < pWFHM.nCollocPtsInterAmp; i++) pAmp.nCoefficientsInter += pAmp.VersionCollocPtsInter[i];
pAmp.nCoefficientsRDAux = 0;
pAmp.fAmpMatchIN = IMRPhenomXHM_Amplitude_fcutInsp(pWFHM, pWF22);
pAmp.fAmpMatchIM = IMRPhenomXHM_Amplitude_fcutRD(pWFHM, pWF22);
pWFHM.fAmpRDfalloff = pWFHM.fRING + 2 * pWFHM.fDAMP;
IMRPhenomXHM_GetPNAmplitudeCoefficients(pAmp, pWFHM, pWF22);
IMRPhenomXHM_Get_Inspiral_Amp_Coefficients(pAmp, pWFHM, pWF22);
IMRPhenomXHM_RD_Amp_Coefficients(pWF22, pWFHM, pAmp);
IMRPhenomXHM_Intermediate_Amp_Coefficients(pAmp, pWFHM, pWF22, pPhase, pAmp22, pPhase22);
pAmp.InspRescaleFactor = 0;
pAmp.RDRescaleFactor = 0;
pAmp.InterRescaleFactor = 0;
}
}
function IMRPhenomXHM_RD_Amp_DAnsatz(powers_of_Mf, pWF, pAmp) {
let ff = powers_of_Mf.itself;
let frd = pWF.fRING;
let fda = pWF.fDAMP;
let DampRD;
let numerator, denom;
{let dfr = ff - frd;
numerator = pAmp.RDCoefficient[0] * (dfr * dfr * pAmp.RDCoefficient[1] + 2 * fda * dfr * pAmp.RDCoefficient[2] + fda * fda * pAmp.RDCoefficient[1] * pAmp.RDCoefficient[2] * pAmp.RDCoefficient[2]);
denom = (dfr * dfr + fda * fda * pAmp.RDCoefficient[2] * pAmp.RDCoefficient[2]);
denom = pAmp.RDCoefficient[2] * denom * denom * exp(dfr * pAmp.RDCoefficient[1] / (fda * pAmp.RDCoefficient[2]));
DampRD = - numerator / denom;}
return DampRD;
}
function IMRPhenomXHM_Inspiral_Amp_NDAnsatz(powers_of_Mf, pWFHM, pAmp) {
let df = 10e-10;
let Nder;
let fun2R, funR, funL, fun2L;
let centralfreq = powers_of_Mf.itself;
let powers_of_Mf2R = NEW.IMRPhenomX_UsefulPowers(), powers_of_MfR = NEW.IMRPhenomX_UsefulPowers(), powers_of_MfL = NEW.IMRPhenomX_UsefulPowers(), powers_of_Mf2L = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_Mf2R, centralfreq + 2*df);
IMRPhenomX_Initialize_Powers(powers_of_MfR, centralfreq + df);
IMRPhenomX_Initialize_Powers(powers_of_MfL, centralfreq - df);
IMRPhenomX_Initialize_Powers(powers_of_Mf2L, centralfreq - 2*df);
fun2R = IMRPhenomXHM_Inspiral_Amp_Ansatz(powers_of_Mf2R, pWFHM, pAmp);
funR = IMRPhenomXHM_Inspiral_Amp_Ansatz(powers_of_MfR, pWFHM, pAmp);
funL = IMRPhenomXHM_Inspiral_Amp_Ansatz(powers_of_MfL, pWFHM, pAmp);
fun2L = IMRPhenomXHM_Inspiral_Amp_Ansatz(powers_of_Mf2L, pWFHM, pAmp);
Nder = (-fun2R + 8*funR - 8*funL + fun2L )/(12*df);
return Nder;
}
function IMRPhenomXHM_GetPNAmplitudeCoefficients(pAmp, pWFHM, pWF22) {
let chiA = pWFHM.chi_a;
let chiS = pWFHM.chi_s;
let eta = pWF22.eta, delta = pWF22.delta;
let PI = powers_of_lalpiHM.itself;
let prefactors = [sqrt(2)/3., 0.75*sqrt(5/7.), sqrt(5/7.)/3., 4*sqrt(2)/9*sqrt(5/7.)];
pAmp.PNglobalfactor = pow(2./(pWFHM.emm),-7/6.)*prefactors[pWFHM.modeInt];
switch(pWFHM.modeTag)
{
case 21:{
{
let powers_of_2d1 = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_2d1, 2.);
pAmp.pnInitial = 0.;
pAmp.pnOneThird = delta*powers_of_lalpiHM.one_third*powers_of_2d1.one_third;
pAmp.pnTwoThirds = (-3*(chiA + chiS*delta))/2.*powers_of_lalpiHM.two_thirds*powers_of_2d1.two_thirds;
pAmp.pnThreeThirds = (335*delta + 1404*delta*eta)/672.*powers_of_lalpiHM.itself*powers_of_2d1.itself;
pAmp.pnFourThirds = CPLX(I => (3427*chiA - (I*672)*delta + 3427*chiS*delta - 8404*chiA*eta - 3860*chiS*delta*eta - 1344*delta*PI - (I*672)*delta*log(16))/1344.*powers_of_lalpiHM.four_thirds*powers_of_2d1.four_thirds);
pAmp.pnFiveThirds = (-155965824*chiA*chiS - 964357*delta + 432843264*chiA*chiS*eta - 23670792*delta*eta + 24385536*chiA*PI + 24385536*chiS*delta*PI - 77982912*delta*chiA*chiA + 81285120*delta*eta*chiA*chiA - 77982912*delta*chiS*chiS + 39626496*delta*eta*chiS*chiS + 21535920*delta*eta*eta)/8.128512e6*powers_of_lalpiHM.five_thirds*powers_of_2d1.five_thirds;
pAmp.pnSixThirds = CPLX(I => (143063173*chiA - (I*1350720)*delta + 143063173*chiS*delta - 546199608*chiA*eta - (I*72043776)*delta*eta - 169191096*chiS*delta*eta - 9898560*delta*PI + 20176128*delta*eta*PI - (I*5402880)*delta*log(2) - (I*17224704)*delta*eta*log(2) + 61725888*chiS*delta*chiA*chiA - 81285120*chiS*delta*eta*chiA*chiA + 20575296*pow(chiA,3) - 81285120*eta*pow(chiA,3) + 61725888*chiA*chiS*chiS - 165618432*chiA*eta*chiS*chiS + 20575296*delta*pow(chiS,3) - 1016064*delta*eta*chiS*chiS*chiS + 128873808*chiA*eta*eta - 3859632*chiS*delta*eta*eta)/5.419008e6*powers_of_lalpiHM.two*powers_of_2d1.two);
}
break;
}
case 33:{
let powers_of_2d3 = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_2d3, 2./3.);
pAmp.pnInitial = 0.;
pAmp.pnOneThird = delta*powers_of_lalpiHM.one_third*powers_of_2d3.one_third;
pAmp.pnTwoThirds = 0.;
pAmp.pnThreeThirds = (-1945*delta + 2268*delta*eta)/672.*powers_of_lalpiHM.itself*powers_of_2d3.itself;
pAmp.pnFourThirds = CPLX(I => (325*chiA - (I*504)*delta + 325*chiS*delta - 1120*chiA*eta - 80*chiS*delta*eta + 120*delta*PI + (I*720)*delta*log(1.5))/120.*powers_of_lalpiHM.four_thirds*powers_of_2d3.four_thirds);
pAmp.pnFiveThirds = (-2263282560*chiA*chiS - 1077664867*delta + 9053130240*chiA*chiS*eta - 5926068792*delta*eta - 1131641280*delta*chiA*chiA + 4470681600*delta*eta*chiA*chiA - 1131641280*delta*chiS*chiS + 55883520*delta*eta*chiS*chiS + 2966264784*delta*eta*eta)/4.4706816e8*powers_of_lalpiHM.five_thirds*powers_of_2d3.five_thirds;
pAmp.pnSixThirds = CPLX(I => (22007835*chiA + (I*26467560)*delta + 22007835*chiS*delta - 80190540*chiA*eta - (I*98774368)*delta*eta - 31722300*chiS*delta*eta - 9193500*delta*PI + 17826480*delta*eta*PI - (I*37810800)*delta*log(1.5) + (I*37558080)*delta*eta*log(1.5) - 12428640*chiA*eta*eta - 6078240*chiS*delta*eta*eta)/2.17728e6*powers_of_lalpiHM.two*powers_of_2d3.two);
break;
}
case 44:{
let powers_of_2d4 = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_2d4, 0.5);
pAmp.pnInitial = 0.;
pAmp.pnOneThird = 0.;
pAmp.pnTwoThirds = (1 - 3*eta)*powers_of_lalpiHM.two_thirds*powers_of_2d4.two_thirds;
pAmp.pnThreeThirds = 0.;
pAmp.pnFourThirds = (-158383 + 641105*eta - 446460*eta*eta)/36960.*powers_of_lalpiHM.four_thirds*powers_of_2d4.four_thirds;
pAmp.pnFiveThirds = CPLX(I => ((I*-1008) + 565*chiS + 565*chiA*delta + (I*3579)*eta - 2075*chiS*eta - 1695*chiA*delta*eta + 240*PI - 720*eta*PI + (I*960)*log(2) - (I*2880)*eta*log(2) + 1140*chiS*eta*eta)/120.*powers_of_lalpiHM.five_thirds*powers_of_2d4.five_thirds);
pAmp.pnSixThirds = (7888301437 - 147113366400*chiA*chiS*delta - 745140957231*eta + 441340099200*chiA*chiS*delta*eta - 73556683200*chiA*chiA + 511264353600*eta*chiA*chiA - 73556683200*chiS*chiS + 224302478400*eta*chiS*chiS + 2271682065240*eta*eta - 871782912000*chiA*chiA*eta*eta - 10897286400*chiS*chiS*eta*eta - 805075876080*pow(eta,3))/2.90594304e10*powers_of_lalpiHM.two*powers_of_2d4.two;
break;
}
}
}
function IMRPhenomXHM_Amplitude_fcutRD(pWFHM, pWF22) {
let fring = pWFHM.fRING, fdamp=pWFHM.fDAMP;
let fcut = 0.;
{fcut = fring - fdamp;}
return fcut;
}
function IMRPhenomXHM_Amplitude_fcutInsp(pWFHM, pWF22) {
let fcut = 0.;
let fMECO = pWFHM.fMECOlm;
let emm = 1.*(pWFHM.emm);
let eta = pWF22.eta;
let chi1 = pWF22.chi1L;
let fcutEMR = 1.25*emm*((0.011671068725758493 - 0.0000858396080377194*chi1 + 0.000316707064291237*(chi1*chi1))*(0.8447212540381764 + 6.2873167352395125*eta))/(1.2857082764038923 - 0.9977728883419751*chi1);
{if (pWF22.q < 20.){
fcut = fMECO;
}
else{
let transition_eta = 0.0192234;
let sharpness = 0.004;
let funcs = 0.5 + 0.5 * tanh((eta - transition_eta)/sharpness);
fcut = funcs * fMECO + (1 - funcs) * fcutEMR;
}}
return fcut;
}
function IMRPhenomXHM_Intermediate_Amp_Coefficients(pAmp, pWFHM, pWF22, pPhase, pAmp22, pPhase22) {
let nCollocPtsInterAmp = pAmp.nCoefficientsInter;
IMRPhenomXHM_Intermediate_Amp_CollocationPoints(pAmp, pWFHM, pWF22, pPhase, pAmp22, pPhase22);
let b, x;
let A;
let p;
let signum;
p = gsl_permutation_alloc(nCollocPtsInterAmp);
b = gsl_vector_alloc(nCollocPtsInterAmp);
x = gsl_vector_alloc(nCollocPtsInterAmp);
A = gsl_matrix_alloc(nCollocPtsInterAmp, nCollocPtsInterAmp);
let tmpnCollocPts = 0;
for(let i = 0; i < pWFHM.nCollocPtsInterAmp; i++){
if(pAmp.VersionCollocPtsInter[i] > 0){
gsl_vector_set(b, tmpnCollocPts, pAmp.CollocationPointsValuesAmplitudeInter[tmpnCollocPts]);
let fcollpoint = pAmp.CollocationPointsFreqsAmplitudeInter[tmpnCollocPts];
let seven_sixths = 7/6.;
let fcollpoint_m_seven_sixths = pow(fcollpoint, -seven_sixths);
let fpower = 1.;
for(let j = 0; j < nCollocPtsInterAmp; j++){
gsl_matrix_set(A, tmpnCollocPts, j, fpower * fcollpoint_m_seven_sixths);
fpower *= fcollpoint;
}
tmpnCollocPts++;
if (pAmp.VersionCollocPtsInter[i] == 2 ){
gsl_vector_set(b, tmpnCollocPts, pAmp.CollocationPointsValuesAmplitudeInter[tmpnCollocPts]);
fpower = 1./fcollpoint;
for(let j = 0; j < nCollocPtsInterAmp; j++){
let derivative = (j - seven_sixths) * fpower * fcollpoint_m_seven_sixths;
gsl_matrix_set(A, tmpnCollocPts, j, derivative);
fpower *= fcollpoint;
}
tmpnCollocPts++;
}
}
}
gsl_linalg_LU_decomp(A, p, signum);
gsl_linalg_LU_solve(A, p, b, x);
for (let i = 0; i < pAmp.nCoefficientsInter; i++){
pAmp.InterCoefficient[i] = gsl_vector_get(x, i);
}
}
function IMRPhenomXHM_Intermediate_Amp_CollocationPoints(pAmp, pWFHM, pWF22, pPhase, pAmp22, pPhase22) {
{let deltaf = (pAmp.fAmpMatchIM - pAmp.fAmpMatchIN) / (pWFHM.nCollocPtsInterAmp - 1);
let idx = 0;
for (let i = 0; i < pWFHM.nCollocPtsInterAmp; i++){
if(pAmp.VersionCollocPtsInter[i] == 1){
pAmp.CollocationPointsFreqsAmplitudeInter[idx] = pAmp.fAmpMatchIN + deltaf * i;
}
else if (pAmp.VersionCollocPtsInter[i] == 2){
pAmp.CollocationPointsFreqsAmplitudeInter[idx] = pAmp.fAmpMatchIN + deltaf * i;
pAmp.CollocationPointsFreqsAmplitudeInter[idx + 1] = pAmp.CollocationPointsFreqsAmplitudeInter[idx];
}
idx += pAmp.VersionCollocPtsInter[i];
}}
let powers_of_finsp = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_finsp, pAmp.fAmpMatchIN);
let tmp_factor = pAmp.InspRescaleFactor;
pAmp.InspRescaleFactor = pAmp.InterRescaleFactor;
let tmpnCollocPts = 0;
if (pAmp.VersionCollocPtsInter[0] == 1){
pAmp.CollocationPointsValuesAmplitudeInter[0] = IMRPhenomXHM_Inspiral_Amp_Ansatz(powers_of_finsp, pWFHM, pAmp);
tmpnCollocPts += 1;
}
else if (pAmp.VersionCollocPtsInter[0] == 2){
pAmp.CollocationPointsValuesAmplitudeInter[0] = IMRPhenomXHM_Inspiral_Amp_Ansatz(powers_of_finsp, pWFHM, pAmp);
pAmp.CollocationPointsValuesAmplitudeInter[1] = IMRPhenomXHM_Inspiral_Amp_NDAnsatz(powers_of_finsp, pWFHM, pAmp);
tmpnCollocPts += 2;
}
pAmp.InspRescaleFactor = tmp_factor;
let idx = 0;
for(let i = 1; i < pWFHM.nCollocPtsInterAmp - 1; i++){
if(i <= 2)
idx = pWFHM.modeInt * 2 + i - 1;
else
idx = pWFHM.modeInt * 2 + i - 3 + 16;
if(pAmp.VersionCollocPtsInter[i] == 1){
pAmp.CollocationPointsValuesAmplitudeInter[tmpnCollocPts] = fabs(pAmp.IntermediateAmpFits[idx](pWF22, pWFHM.IMRPhenomXHMIntermediateAmpFitsVersion));
tmpnCollocPts++;
}
}
tmp_factor = pAmp.RDRescaleFactor;
pAmp.RDRescaleFactor = pAmp.InterRescaleFactor;
let powers_of_fRD = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_fRD, pAmp.fAmpMatchIM);
switch(pAmp.VersionCollocPtsInter[pWFHM.nCollocPtsInterAmp - 1]){
case 1:{
if (pWFHM.MixingOn == 0){
pAmp.CollocationPointsValuesAmplitudeInter[tmpnCollocPts] = IMRPhenomXHM_RD_Amp_Ansatz(powers_of_fRD, pWFHM, pAmp);
}
else{
pAmp.CollocationPointsValuesAmplitudeInter[tmpnCollocPts] = cabs(SpheroidalToSpherical(powers_of_fRD, pAmp22, pPhase22, pAmp, pPhase, pWFHM, pWF22));
}
tmpnCollocPts++;
break;
}
case 2:{
{
pAmp.CollocationPointsValuesAmplitudeInter[tmpnCollocPts] = IMRPhenomXHM_RD_Amp_Ansatz(powers_of_fRD, pWFHM, pAmp);
pAmp.CollocationPointsValuesAmplitudeInter[tmpnCollocPts + 1] = IMRPhenomXHM_RD_Amp_DAnsatz(powers_of_fRD, pWFHM, pAmp);
}
tmpnCollocPts += 2;
break;
}
default:
}
pAmp.RDRescaleFactor = tmp_factor;
}
function IMRPhenomXHM_RD_Amp_Coefficients(pWF22, pWFHM, pAmp) {
{{
let rdcp1 = fabs(pAmp.RingdownAmpFits[12 + pWFHM.modeInt * 3](pWF22, pWFHM.IMRPhenomXHMRingdownAmpFitsVersion));
let rdcp2 = fabs(pAmp.RingdownAmpFits[13 + pWFHM.modeInt * 3](pWF22, pWFHM.IMRPhenomXHMRingdownAmpFitsVersion));
let rdcp3 = fabs(pAmp.RingdownAmpFits[14 + pWFHM.modeInt * 3](pWF22, pWFHM.IMRPhenomXHMRingdownAmpFitsVersion));
pAmp.CollocationPointsFreqsAmplitudeRD[0] = pWFHM.fRING - pWFHM.fDAMP;
pAmp.CollocationPointsFreqsAmplitudeRD[1] = pWFHM.fRING;
pAmp.CollocationPointsFreqsAmplitudeRD[2] = pWFHM.fRING + pWFHM.fDAMP;
if ( rdcp3 >= rdcp2 * rdcp2 / rdcp1 ){
rdcp3 = 0.5 * rdcp2 * rdcp2 / rdcp1;
}
if ( rdcp3 > rdcp2 ){
rdcp3 = 0.5 * rdcp2;
}
if (rdcp1 < rdcp2 && rdcp3 > rdcp1){
rdcp3 = rdcp1;
}
pAmp.CollocationPointsValuesAmplitudeRD[0] = rdcp1;
pAmp.CollocationPointsValuesAmplitudeRD[1] = rdcp2;
pAmp.CollocationPointsValuesAmplitudeRD[2] = rdcp3;
let deno = (sqrt(rdcp1 / rdcp3) - (rdcp1 / rdcp2));
if (deno <= 0){
deno = 1e-16;
}
pAmp.RDCoefficient[0] = rdcp1 * pWFHM.fDAMP / deno;
pAmp.RDCoefficient[2] = sqrt(pAmp.RDCoefficient[0] / (rdcp2 * pWFHM.fDAMP));
pAmp.RDCoefficient[1] = 0.5 * pAmp.RDCoefficient[2] * log(rdcp1 / rdcp3);
}
if(pWFHM.fAmpRDfalloff > 0){
let powers_of_RDfalloff = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_RDfalloff, pWFHM.fAmpRDfalloff);
let tmp = pWFHM.fAmpRDfalloff;
pWFHM.fAmpRDfalloff = 0;
pAmp.RDCoefficient[3] = IMRPhenomXHM_RD_Amp_Ansatz(powers_of_RDfalloff, pWFHM, pAmp);
pAmp.RDCoefficient[4] = -1. * IMRPhenomXHM_RD_Amp_DAnsatz(powers_of_RDfalloff, pWFHM, pAmp) / pAmp.RDCoefficient[3];
pWFHM.fAmpRDfalloff = tmp;
}
if(pAmp.nCoefficientsRDAux > 0)
IMRPhenomXHM_RDAux_Amp_Coefficients(pWF22, pWFHM, pAmp);}
}
function IMRPhenomXHM_RDAux_Amp_Coefficients(pWF22, pWFHM, pAmp) {
for(let i = 0; i < pAmp.nCollocPtsRDAux; i++)
pAmp.CollocationPointsValuesAmplitudeRDAux[i] = fabs(pAmp.RingdownAmpFits[24 + i](pWF22, pWFHM.IMRPhenomXHMRingdownAmpFitsVersion));
let powers_of_fRDAux = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_fRDAux, pAmp.fRDAux);
pAmp.CollocationPointsValuesAmplitudeRDAux[pAmp.nCollocPtsRDAux] = IMRPhenomXHM_RD_Amp_Ansatz(powers_of_fRDAux, pWFHM, pAmp);
pAmp.CollocationPointsValuesAmplitudeRDAux[pAmp.nCollocPtsRDAux + 1] = IMRPhenomXHM_RD_Amp_DAnsatz(powers_of_fRDAux, pWFHM, pAmp);
if (pWFHM.RingdownAmpVeto == 2 && pAmp.CollocationPointsValuesAmplitudeRDAux[pAmp.nCollocPtsRDAux - 1] < pAmp.CollocationPointsValuesAmplitudeRDAux[pAmp.nCollocPtsRDAux]){
pAmp.CollocationPointsValuesAmplitudeRDAux[pAmp.nCollocPtsRDAux - 1] = pAmp.CollocationPointsValuesAmplitudeRDAux[pAmp.nCollocPtsRDAux];
}
pAmp.CollocationPointsFreqsAmplitudeRDAux[0] = pAmp.fAmpMatchIM;
pAmp.CollocationPointsFreqsAmplitudeRDAux[1] = 0.5 * (pAmp.fAmpMatchIM + pAmp.fRDAux);
pAmp.CollocationPointsFreqsAmplitudeRDAux[2] = pAmp.fRDAux;
pAmp.CollocationPointsFreqsAmplitudeRDAux[3] = pAmp.fRDAux;
let b, x;
let A;
let p;
let signum;
p = gsl_permutation_alloc(pAmp.nCoefficientsRDAux);
b = gsl_vector_alloc(pAmp.nCoefficientsRDAux);
x = gsl_vector_alloc(pAmp.nCoefficientsRDAux);
A = gsl_matrix_alloc(pAmp.nCoefficientsRDAux, pAmp.nCoefficientsRDAux);
for(let i = 0; i < pAmp.nCoefficientsRDAux; i++){
gsl_vector_set(b, i, pAmp.CollocationPointsValuesAmplitudeRDAux[i]);
let fcollpoint = pAmp.CollocationPointsFreqsAmplitudeRDAux[i];
let fpower = 1.;
if (i < pAmp.nCoefficientsRDAux - 1){
for(let j = 0; j < pAmp.nCoefficientsRDAux; j++){
gsl_matrix_set(A, i, j, fpower);
fpower *= fcollpoint;
}
}
else{
fpower = 1.;
gsl_matrix_set(A, i, 0, 0.);
for(let j = 1; j < pAmp.nCoefficientsRDAux; j++){
gsl_matrix_set(A, i, j, j * fpower);
fpower *= fcollpoint;
}
}
}
gsl_linalg_LU_decomp(A, p, signum);
gsl_linalg_LU_solve(A, p, b, x);
for (let i = 0; i < pAmp.nCoefficientsRDAux; i++){
pAmp.RDAuxCoefficient[i] = gsl_vector_get(x, i);
}
}
function IMRPhenomXHM_Get_Inspiral_Amp_Coefficients(pAmp, pWFHM, pWF22) {
let powers_of_Mf_inspcollpoints = Array.from({length: 20}, () => NEW.IMRPhenomX_UsefulPowers());
IMRPhenomXHM_Inspiral_Amp_CollocationPoints(pAmp, pWFHM, pWF22);
for(let i = 0; i < pWFHM.nCollocPtsInspAmp; i++){
let status = IMRPhenomX_Initialize_Powers((powers_of_Mf_inspcollpoints[i]), pAmp.CollocationPointsFreqsAmplitudeInsp[i]);
}
let status = IMRPhenomX_Initialize_Powers((powers_of_Mf_inspcollpoints[pWFHM.nCollocPtsInspAmp]), pAmp.fAmpMatchIN);
pAmp.fcutInsp_seven_thirds = powers_of_Mf_inspcollpoints[pWFHM.nCollocPtsInspAmp].seven_thirds;
pAmp.fcutInsp_eight_thirds = powers_of_Mf_inspcollpoints[pWFHM.nCollocPtsInspAmp].eight_thirds;
pAmp.fcutInsp_three = powers_of_Mf_inspcollpoints[pWFHM.nCollocPtsInspAmp].three;
for (let i=0; i < pWFHM.nCollocPtsInspAmp; i++){
pAmp.PNAmplitudeInsp[i] = IMRPhenomXHM_Inspiral_PNAmp_Ansatz((powers_of_Mf_inspcollpoints[i]), pWFHM, pAmp);
}
IMRPhenomXHM_Inspiral_Amp_Coefficients(pAmp, powers_of_Mf_inspcollpoints, pWFHM);
}
function IMRPhenomXHM_Inspiral_Amp_Coefficients(pAmp, powers_of_Mf_inspcollpoints, pWFHM) {
for (let i = 0; i < N_MAX_COEFFICIENTS_AMPLITUDE_INS; i++){
pAmp.InspiralCoefficient[i] = 0;
}
let powers_of_f1 = (powers_of_Mf_inspcollpoints[0]);
let powers_of_f2 = (powers_of_Mf_inspcollpoints[1]);
let powers_of_f3 = (powers_of_Mf_inspcollpoints[2]);
let powers_of_finsp = (powers_of_Mf_inspcollpoints[3]);
let v1 = (pAmp.CollocationPointsValuesAmplitudeInsp[0] - pAmp.PNAmplitudeInsp[0]) / pAmp.PNdominant / powers_of_f1.m_seven_sixths;
let v2 = (pAmp.CollocationPointsValuesAmplitudeInsp[1] - pAmp.PNAmplitudeInsp[1]) / pAmp.PNdominant / powers_of_f2.m_seven_sixths;
let v3 = (pAmp.CollocationPointsValuesAmplitudeInsp[2] - pAmp.PNAmplitudeInsp[2]) / pAmp.PNdominant / powers_of_f3.m_seven_sixths;
{pAmp.InspiralCoefficient[0] = (powers_of_finsp.seven_thirds*(-(powers_of_f1.three*powers_of_f3.eight_thirds*v2) + powers_of_f1.eight_thirds*powers_of_f3.three*v2 + powers_of_f2.three*(powers_of_f3.eight_thirds*v1 - powers_of_f1.eight_thirds*v3) + powers_of_f2.eight_thirds*(-(powers_of_f3.three*v1) + powers_of_f1.three*v3)))/(powers_of_f1.seven_thirds*(powers_of_f1.one_third - powers_of_f2.one_third)*powers_of_f2.seven_thirds*(powers_of_f1.one_third - powers_of_f3.one_third)*(powers_of_f2.one_third - powers_of_f3.one_third)*powers_of_f3.seven_thirds);
pAmp.InspiralCoefficient[1] = (powers_of_finsp.eight_thirds*(powers_of_f1.three*powers_of_f3.seven_thirds*v2 - powers_of_f1.seven_thirds*powers_of_f3.three*v2 + powers_of_f2.three*(-(powers_of_f3.seven_thirds*v1) + powers_of_f1.seven_thirds*v3) + powers_of_f2.seven_thirds*(powers_of_f3.three*v1 - powers_of_f1.three*v3)))/(powers_of_f1.seven_thirds*(powers_of_f1.one_third - powers_of_f2.one_third)*powers_of_f2.seven_thirds*(powers_of_f1.one_third - powers_of_f3.one_third)*(powers_of_f2.one_third - powers_of_f3.one_third)*powers_of_f3.seven_thirds);
pAmp.InspiralCoefficient[2] = (powers_of_finsp.three*(powers_of_f1.seven_thirds*(-powers_of_f1.one_third + powers_of_f3.one_third)*powers_of_f3.seven_thirds*v2 + powers_of_f2.seven_thirds*(-(powers_of_f3.eight_thirds*v1) + powers_of_f1.eight_thirds*v3) + powers_of_f2.eight_thirds*(powers_of_f3.seven_thirds*v1 - powers_of_f1.seven_thirds*v3)))/(powers_of_f1.seven_thirds*(powers_of_f1.one_third - powers_of_f2.one_third)*powers_of_f2.seven_thirds*(powers_of_f1.one_third - powers_of_f3.one_third)*(powers_of_f2.one_third - powers_of_f3.one_third)*powers_of_f3.seven_thirds);}
}
function IMRPhenomXHM_Inspiral_Amp_CollocationPoints(pAmp, pWFHM, pWF22) {
{pAmp.CollocationPointsFreqsAmplitudeInsp[0] = 0.5 * pAmp.fAmpMatchIN;
pAmp.CollocationPointsFreqsAmplitudeInsp[1] = 0.75 * pAmp.fAmpMatchIN;
pAmp.CollocationPointsFreqsAmplitudeInsp[2] = pAmp.fAmpMatchIN;}
for(let i = 0; i < pWFHM.nCollocPtsInspAmp; i++){
pAmp.CollocationPointsValuesAmplitudeInsp[i] = fabs(pAmp.InspiralAmpFits[pWFHM.modeInt * pWFHM.nCollocPtsInspAmp + i](pWF22, pWFHM.IMRPhenomXHMInspiralAmpFitsVersion));
}
}
function IMRPhenomXHM_FillPhaseFitsArray(pPhase) {
pPhase.InspiralPhaseFits[0]=IMRPhenomXHM_Insp_Phase_21_lambda;
pPhase.InspiralPhaseFits[1]=IMRPhenomXHM_Insp_Phase_33_lambda;
pPhase.InspiralPhaseFits[3]=IMRPhenomXHM_Insp_Phase_44_lambda;
pPhase.IntermediatePhaseFits[0]=IMRPhenomXHM_Inter_Phase_21_p1;
pPhase.IntermediatePhaseFits[1]=IMRPhenomXHM_Inter_Phase_21_p2;
pPhase.IntermediatePhaseFits[2]=IMRPhenomXHM_Inter_Phase_21_p3;
pPhase.IntermediatePhaseFits[3]=IMRPhenomXHM_Inter_Phase_21_p4;
pPhase.IntermediatePhaseFits[4]=IMRPhenomXHM_Inter_Phase_21_p5;
pPhase.IntermediatePhaseFits[5]=IMRPhenomXHM_Inter_Phase_21_p6;
pPhase.IntermediatePhaseFits[6]=IMRPhenomXHM_Inter_Phase_33_p1;
pPhase.IntermediatePhaseFits[7]=IMRPhenomXHM_Inter_Phase_33_p2;
pPhase.IntermediatePhaseFits[8]=IMRPhenomXHM_Inter_Phase_33_p3;
pPhase.IntermediatePhaseFits[9]=IMRPhenomXHM_Inter_Phase_33_p4;
pPhase.IntermediatePhaseFits[10]=IMRPhenomXHM_Inter_Phase_33_p5;
pPhase.IntermediatePhaseFits[11]=IMRPhenomXHM_Inter_Phase_33_p6;
pPhase.IntermediatePhaseFits[18]=IMRPhenomXHM_Inter_Phase_44_p1;
pPhase.IntermediatePhaseFits[19]=IMRPhenomXHM_Inter_Phase_44_p2;
pPhase.IntermediatePhaseFits[20]=IMRPhenomXHM_Inter_Phase_44_p3;
pPhase.IntermediatePhaseFits[21]=IMRPhenomXHM_Inter_Phase_44_p4;
pPhase.IntermediatePhaseFits[22]=IMRPhenomXHM_Inter_Phase_44_p5;
pPhase.IntermediatePhaseFits[23]=IMRPhenomXHM_Inter_Phase_44_p6;
}
function IMRPhenomXHM_Inter_Phase_44_p6(pWF, InterPhaseFlag) {
let total=0.;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 3096.03 + 986.752*eta - 20371.1*eta2 + 220332.*eta3 - 1.31523e6*eta4 + 4.29193e6*eta5 - 6.01179e6*eta6;
let eqSpin = (-9.96292 - 118.526*eta + 2255.76*eta2 - 6758.52*eta3)*S + (-14.4869 + 370.039*eta - 3605.8*eta2 + 9129.45*eta3)*S2 + (17.0209 + 70.1931*eta - 3070.08*eta2 + 9582.58*eta3)*S3;
let uneqSpin = 23.0759*pWF.dchi*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_44_p5(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, eta7, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
eta7 = pow(eta,7);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 3108.38 + 3722.46*eta - 119588.*eta2 + 1.92148e6*eta3 - 1.69796e7*eta4 + 8.39194e7*eta5 - 2.17143e8*eta6 + 2.2829700000000003e8*eta7;
let eqSpin = (118.319 - 529.854*eta)*eta*S + (21.0314 - 240.648*eta + 516.333*eta2)*S2 + (20.3384 - 356.241*eta + 999.417*eta2)*S3;
let uneqSpin = 97.1364*(pWF.dchi)*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_44_p4(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 3245.63 - 928.56*eta + 8463.89*eta2 - 17422.6*eta3 - 165169.*eta4 + 908279.*eta5 - 1.31138e6*eta6;
let eqSpin = (32.506 - 590.293*eta + 3536.61*eta2 - 6758.52*eta3)*S + (-25.7716 + 738.141*eta - 4867.87*eta2 + 9129.45*eta3)*S2 + (-15.7439 + 620.695*eta - 4679.24*eta2 + 9582.58*eta3)*S3;
let uneqSpin = 87.0832*pWF.dchi*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_44_p3(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 3308.97 + 2353.58*eta - 66340.1*eta2 + 777272.*eta3 - 4.64438e6*eta4 + 1.37792e7*eta5 - 1.60802e7*eta6;
let eqSpin = (-21.5697 + 926.576*eta - 7989.26*eta2 + 17900.9*eta3)*S + (353.539 - 6403.24*eta + 37599.5*eta2 - 71523.*eta3)*S2 + (492.603 - 9508.5*eta + 57303.4*eta2 - 109418.*eta3)*S3;
let uneqSpin = 262.143*(pWF.dchi)*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_44_p2(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 3804.19 + 0.66144/eta - 2421.77*eta - 33475.8*eta2 + 665951.*eta3 - 4.50145e6*eta4 + 1.37792e7*eta5 - 1.60802e7*eta6;
let eqSpin = ((5.83038 - 172.047*eta + 926.576*eta2 - 7676.87*eta3 + 17900.9*eta4)*S + (6.17601 + 253.334*eta - 5672.02*eta2 + 35722.1*eta3 - 71523.*eta4)*S2 + eta*(492.60300000000007 - 9508.5*eta + 57303.4*eta2 - 109418.*eta3)*S3)/(eta);
let uneqSpin = -262.143*sqrt(1.-4.*eta)*eta*(pWF.chi1L*(-1.0543062374352932 - 1.*eta) + pWF.chi2L*(1.0543062374352932 + 1.*eta));
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_44_p1(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 4349.66 + 4.34125/eta - 8202.33*eta + 5534.1*eta2 + 536500.*eta3 - 4.33197e6*eta4 + 1.37792e7*eta5 - 1.60802e7*eta6;
let eqSpin = ((12.0704 - 528.098*eta + 1822.9100000000003*eta2 - 9349.73*eta3 + 17900.9*eta4)*S + (10.4092 + 253.334*eta - 5452.04*eta2 + 35416.6*eta3 - 71523.*eta4)*S2 + eta*(492.60300000000007 - 9508.5*eta + 57303.4*eta2 - 109418.*eta3)*S3)/(eta);
let uneqSpin = -262.143*sqrt(1.-4.*eta)*eta*(pWF.chi1L*(-3.0782778864970646 - 1.*eta) + pWF.chi2L*(3.0782778864970646 + 1.*eta));
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_33_p6(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 3111.46 + 384.121*eta - 13003.6*eta2 + 179537.*eta3 - 1.19313e6*eta4 + 3.79886e6*eta5 - 4.64858e6*eta6;
let eqSpin = (182.864 - 3834.22*eta + 24532.9*eta2 - 50165.9*eta3)*S + (21.0158 - 746.957*eta + 6701.33*eta2 - 17842.3*eta3)*S2 + (-292.855 + 5886.62*eta - 37382.4*eta2 + 75501.8*eta3)*S3;
let uneqSpin = 75.5162*pWF.dchi*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_33_p5(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 3114.3 + 2143.06*eta - 49428.3*eta2 + 563997.*eta3 - 3.35991e6*eta4 + 9.99745e6*eta5 - 1.17123e7*eta6;
let eqSpin = (190.051 - 3705.08*eta + 23046.2*eta2 - 46537.3*eta3)*S + (63.6615 - 1414.2*eta + 10166.1*eta2 - 23603.5*eta3)*S2 + (-257.524 + 5179.97*eta - 33001.4*eta2 + 67102.4*eta3)*S3;
let uneqSpin = 54.9833*pWF.dchi*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_33_p4(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 3239.44 - 661.15*eta + 5139.79*eta2 + 3456.2*eta3 - 248477.*eta4 + 1.17255e6*eta5 - 1.70363e6*eta6;
let eqSpin = (225.859 - 4150.09*eta + 24364.*eta2 - 46537.3*eta3)*S + (35.2439 - 994.971*eta + 8953.98*eta2 - 23603.5*eta3)*S2 + (-310.489 + 5946.15*eta - 35337.1*eta2 + 67102.4*eta3)*S3;
let uneqSpin = 30.484*pWF.dchi*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_33_p3(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
let noSpin = 3321.83 + 1796.03*eta - 52406.1*eta2 + 605028.*eta3 - 3.52532e6*eta4 + 1.01799e7*eta5 - 1.15659e7*eta6;
let eqSpin = (223.601 - 3714.77*eta + 19614.6*eta2 - 34860.2*eta3)*S + (314.317 - 5906.46*eta + 36587.3*eta2 - 74299.5*eta3)*S2;
let uneqSpin = 223.651*(pWF.dchi)*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_33_p2(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
let noSpin = 3797.06 + 0.786684/eta - 2397.09*eta - 25514.*eta2 + 518314.99999999994*eta3 - 3.41708e6*eta4 + 1.01799e7*eta5 - 1.15659e7*eta6;
let eqSpin = ((6.7812399999999995 + 39.4668*eta - 3520.37*eta2 + 19614.6*eta3 - 34860.2*eta4)*S + (4.80384 + 293.215*eta - 5914.61*eta2 + 36587.3*eta3 - 74299.5*eta4)*S2)/(eta);
let uneqSpin = -223.65100000000004*sqrt(1.-4.*eta)*eta*(pWF.chi1L*(-1.3095134830606614 - 1.*eta) + pWF.chi2L*(1.3095134830606614 + 1.*eta));
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_33_p1(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
let noSpin = 4360.19 + 4.27128/eta - 8727.4*eta + 18485.9*eta2 + 371303.00000000006*eta3 - 3.22792e6*eta4 + 1.01799e7*eta5 - 1.15659e7*eta6;
let eqSpin = ((11.6635 - 251.579*eta - 3255.6400000000003*eta2 + 19614.6*eta3 - 34860.2*eta4)*S + (14.8017 + 204.025*eta - 5421.92*eta2 + 36587.3*eta3 - 74299.5*eta4)*S2)/(eta);
let uneqSpin = eta*(223.65100000000004*pWF.chi1L*sqrt(1.-4.*eta)*(3.9201300240106223 + 1.*eta) - 223.65100000000004*pWF.chi2L*sqrt(1.-4.*eta)*(3.9201300240106223 + 1.*eta));
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_21_p6(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, S2, S3, S4;
eta2 = (eta*eta);
eta3 = pow(eta,3);
S2 = (S*S);
S3 = pow(S,3);
S4 = pow(S,4);
let noSpin = 3089.18 + 4.89194*eta + 190.008*eta2 - 255.245*eta3;
let eqSpin = (2.96997 + 57.1612*eta - 432.223*eta2)*S + (-18.8929 + 630.516*eta - 2804.66*eta2)*S2 + (-24.6193 + 549.085*eta2)*S3 + (-12.8798 - 722.674*eta + 3967.43*eta2)*S4;
let uneqSpin = 74.0984*(pWF.dchi)*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_21_p5(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, S2, S3, S4;
eta2 = (eta*eta);
eta3 = pow(eta,3);
S2 = (S*S);
S3 = pow(S,3);
S4 = pow(S,4);
let noSpin = 3102.36 + 315.911*eta - 1688.26*eta2 + 3635.76*eta3;
let eqSpin = (-23.0959 + 320.93*eta - 1029.76*eta2)*S + (-49.5435 + 826.816*eta - 3079.39*eta2)*S2 + (40.7054 - 365.842*eta + 1094.11*eta2)*S3 + (81.8379 - 1243.26*eta + 4689.22*eta2)*S4;
let uneqSpin = 119.014*(pWF.dchi)*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_21_p4(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3, S4;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
S4 = pow(S,4);
let noSpin = 3160.88 + 974.355*eta - 28932.5*eta2 + 369780.*eta3 - 2.28832e6*eta4 + 6.82533e6*eta5 - 7.86254e6*eta6;
let eqSpin = (26.3355 - 196.851*eta + 438.401*eta2)*S + (45.9957 - 256.248*eta + 117.563*eta2)*S2 + (-20.0261 + 467.057*eta - 1613.*eta2)*S3 + (-61.7446 + 577.057*eta - 1096.81*eta2)*S4;
let uneqSpin = 65.3326*pWF.dchi*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_21_p3(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let delta=sqrt(1.-4.*eta);
let eta2, eta3, eta4, eta5, eta6, S2, S3, S4;
eta2 = (eta*eta);
eta3 = eta2*eta;
eta4 = eta2*eta2;
eta5 = eta2*eta3;
eta6 = eta3*eta3;
S2 = (S*S);
S3 = pow(S,3);
S4 = pow(S,4);
let noSpin = 3241.68 + 890.016*eta - 28651.9*eta2 + 369153.*eta3 - 2.28832e6*eta4 + 6.82533e6*eta5 - 7.86254e6*eta6;
let eqSpin = (-2.2484 + 187.641*eta - 619.837*eta2)*S + (3.22603 + 166.323*eta - 722.787*eta2)*S2 + (117.913 - 1094.59*eta + 2392.73*eta2)*S3 + (92.6654 - 1077.75*eta + 2689.18*eta2)*S4;
let uneqSpin = 91.7679*(pWF.dchi)*delta*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_21_p2(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3, S4;
eta2 = (eta*eta);
eta3 = eta2*eta;
eta4 = eta3*eta;
eta5 = eta3*eta2;
eta6 = eta4*eta2;
S2 = (S*S);
S3 = pow(S,3);
S4= S3*S;
let noSpin = 3509.09 + 0.91868/eta + 194.72*eta - 27556.2*eta2 + 369153.*eta3 - 2.28832e6*eta4 + 6.82533e6*eta5 - 7.86254e6*eta6;
let eqSpin = ((0.7083999999999999 - 60.1611*eta + 131.815*eta2 - 619.837*eta3)*S + (6.104720000000001 - 59.2068*eta + 278.588*eta2 - 722.787*eta3)*S2 + (5.7791 + 117.913*eta - 1180.4*eta2 + 2392.73*eta3)*S3 + eta*(92.6654 - 1077.75*eta + 2689.18*eta2)*S4)/(eta);
let uneqSpin = -91.7679*sqrt(1.-4.*eta)*eta*(pWF.chi1L*(-1.6012352903357276 - 1.*eta) + pWF.chi2L*(1.6012352903357276 + 1.*eta));
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Inter_Phase_21_p1(pWF, InterPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, eta6, S2, S3, S4;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
S2 = (S*S);
S3 = pow(S,3);
S4 = pow(S,4);
let noSpin = 4045.84 + 7.63226/eta - 1956.93*eta - 23428.1*eta2 + 369153.*eta3 - 2.28832e6*eta4 + 6.82533e6*eta5 - 7.86254e6*eta6;
let eqSpin = - 347.273*S + 83.5428*S2 - 355.67*S3 + (4.44457*S + 16.5548*S2 + 13.6971*S3)/eta + eta*( - 79.761*S - 355.299*S2 + 1114.51*S3 - 1077.75*S4) + 92.6654*S4 + eta2*(- 619.837*S - 722.787*S2 + 2392.73*S3 + 2689.18*S4);
let uneqSpin = ( 918.976*pWF.chi1L*sqrt(1.-4.*eta) - 918.976*pWF.chi2L*sqrt(1.-4.*eta))*eta + ( 91.7679*pWF.chi1L*sqrt(1.-4.*eta) - 91.7679*pWF.chi2L*sqrt(1.-4.*eta))*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Insp_Phase_44_lambda(pWF, InspPhaseFlag) {
let total;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, S2;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
S2 = (S*S);
let noSpin = 5.254484747463392 - 21.277760168559862*eta + 160.43721442910618*eta2 - 1162.954360723399*eta3 + 1685.5912722190276*eta4 - 1538.6661348106031*eta5;
let eqSpin = (0.007067861615983771 - 10.945895160727437*eta + 246.8787141453734*eta2 - 810.7773268493444*eta3)*S + (0.17447830920234977 + 4.530539154777984*eta - 176.4987316167203*eta2 + 621.6920322846844*eta3)*S2;
let uneqSpin = -8.384066369867833*pWF.dchi*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Insp_Phase_33_lambda(pWF, InspPhaseFlag) {
let total=0;
{let eta = pWF.eta;
let S = pWF.STotR;
let delta=sqrt(1.-4.*eta);
let eta2, eta3;
eta2 = (eta*eta);
eta3 = eta2*eta;
let noSpin = 4.1138398568400705 + 9.772510519809892*eta - 103.92956504520747*eta2 + 242.3428625556764*eta3;
let eqSpin = ((-0.13253553909611435 + 26.644159828590055*eta - 105.09339163109497*eta2)*S)/(1. + 0.11322426762297967*S);
let uneqSpin = -19.705359163581168*pWF.dchi*eta2*delta;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_Insp_Phase_21_lambda(pWF, InspPhaseFlag) {
let total;
{let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, eta4, eta5, S2;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
S2 = (S*S);
let noSpin = 13.664473636545068 - 170.08866400251395*eta + 3535.657736681598*eta2 - 26847.690494515424*eta3 + 96463.68163125668*eta4 - 133820.89317471132*eta5;
let eqSpin = (S*(18.52571430563905 - 41.55066592130464*S + eta3*(83493.24265292779 + 16501.749243703132*S - 149700.4915210766*S2) + eta*(3642.5891077598003 + 1198.4163078715173*S - 6961.484805326852*S2) + 33.8697137964237*S2 + eta2*(-35031.361998480075 - 7233.191207000735*S + 62149.00902591944*S2)))/(6.880288191574696 + 1.*S);
let uneqSpin = -134.27742343186577*pWF.dchi*sqrt(1.-4.*eta)*eta2;
total = noSpin + eqSpin + uneqSpin;}
return total;
}
function IMRPhenomXHM_FillAmpFitsArray(pAmp) {
pAmp.InspiralAmpFits[0] = IMRPhenomXHM_Insp_Amp_21_iv1;
pAmp.InspiralAmpFits[1] = IMRPhenomXHM_Insp_Amp_21_iv2;
pAmp.InspiralAmpFits[2] = IMRPhenomXHM_Insp_Amp_21_iv3;
pAmp.InspiralAmpFits[3] = IMRPhenomXHM_Insp_Amp_33_iv1;
pAmp.InspiralAmpFits[4] = IMRPhenomXHM_Insp_Amp_33_iv2;
pAmp.InspiralAmpFits[5] = IMRPhenomXHM_Insp_Amp_33_iv3;
pAmp.InspiralAmpFits[9] = IMRPhenomXHM_Insp_Amp_44_iv1;
pAmp.InspiralAmpFits[10] = IMRPhenomXHM_Insp_Amp_44_iv2;
pAmp.InspiralAmpFits[11] = IMRPhenomXHM_Insp_Amp_44_iv3;
pAmp.IntermediateAmpFits[0] = IMRPhenomXHM_Inter_Amp_21_int1;
pAmp.IntermediateAmpFits[1] = IMRPhenomXHM_Inter_Amp_21_int2;
pAmp.IntermediateAmpFits[2] = IMRPhenomXHM_Inter_Amp_33_int1;
pAmp.IntermediateAmpFits[3] = IMRPhenomXHM_Inter_Amp_33_int2;
pAmp.IntermediateAmpFits[6] = IMRPhenomXHM_Inter_Amp_44_int1;
pAmp.IntermediateAmpFits[7] = IMRPhenomXHM_Inter_Amp_44_int2;
pAmp.IntermediateAmpFits[8] = IMRPhenomXHM_Inter_Amp_21_int0;
pAmp.IntermediateAmpFits[9] = IMRPhenomXHM_Inter_Amp_21_dint0;
pAmp.IntermediateAmpFits[10] = IMRPhenomXHM_Inter_Amp_33_int0;
pAmp.IntermediateAmpFits[11] = IMRPhenomXHM_Inter_Amp_33_dint0;
pAmp.IntermediateAmpFits[14] = IMRPhenomXHM_Inter_Amp_44_int0;
pAmp.IntermediateAmpFits[15] = IMRPhenomXHM_Inter_Amp_44_dint0;
pAmp.IntermediateAmpFits[16] = IMRPhenomXHM_Inter_Amp_21_int3;
pAmp.IntermediateAmpFits[17] = IMRPhenomXHM_Inter_Amp_21_int4;
pAmp.IntermediateAmpFits[18] = IMRPhenomXHM_Inter_Amp_33_int3;
pAmp.IntermediateAmpFits[19] = IMRPhenomXHM_Inter_Amp_33_int4;
pAmp.IntermediateAmpFits[22] = IMRPhenomXHM_Inter_Amp_44_int3;
pAmp.IntermediateAmpFits[23] = IMRPhenomXHM_Inter_Amp_44_int4;
pAmp.RingdownAmpFits[0] = IMRPhenomXHM_RD_Amp_21_alambda;
pAmp.RingdownAmpFits[1] = IMRPhenomXHM_RD_Amp_21_lambda;
pAmp.RingdownAmpFits[2] = IMRPhenomXHM_RD_Amp_21_sigma;
pAmp.RingdownAmpFits[3] = IMRPhenomXHM_RD_Amp_33_alambda;
pAmp.RingdownAmpFits[4] = IMRPhenomXHM_RD_Amp_33_lambda;
pAmp.RingdownAmpFits[5] = IMRPhenomXHM_RD_Amp_33_sigma;
pAmp.RingdownAmpFits[9] = IMRPhenomXHM_RD_Amp_44_alambda;
pAmp.RingdownAmpFits[10] = IMRPhenomXHM_RD_Amp_44_lambda;
pAmp.RingdownAmpFits[11] = IMRPhenomXHM_RD_Amp_44_sigma;
pAmp.RingdownAmpFits[12] = IMRPhenomXHM_RD_Amp_21_rdcp1;
pAmp.RingdownAmpFits[13] = IMRPhenomXHM_RD_Amp_21_rdcp2;
pAmp.RingdownAmpFits[14] = IMRPhenomXHM_RD_Amp_21_rdcp3;
pAmp.RingdownAmpFits[15] = IMRPhenomXHM_RD_Amp_33_rdcp1;
pAmp.RingdownAmpFits[16] = IMRPhenomXHM_RD_Amp_33_rdcp2;
pAmp.RingdownAmpFits[17] = IMRPhenomXHM_RD_Amp_33_rdcp3;
pAmp.RingdownAmpFits[21] = IMRPhenomXHM_RD_Amp_44_rdcp1;
pAmp.RingdownAmpFits[22] = IMRPhenomXHM_RD_Amp_44_rdcp2;
pAmp.RingdownAmpFits[23] = IMRPhenomXHM_RD_Amp_44_rdcp3;
}
function IMRPhenomXHM_RD_Amp_44_rdcp3(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = eta1*(chidiff1*delta*(2.4286414692113816*eta1 - 23.213332913737403*eta2 + 66.58241012629095*eta3) + chidiff2*(3.085167288859442*eta1 - 31.60440418701438*eta2 + 78.49621016381445*eta3)) + eta1*(0.861883217178703 + 13.695204704208976*eta1 - 337.70598252897696*eta2 + 2932.3415281149432*eta3 - 12028.786386004691*eta4 + 18536.937955014455*eta5) + eta1*S1*(-0.048465588779596405*(-0.34041762314288154 - 81.33156665674845*eta1 + 1744.329802302927*eta2 - 16522.343895064576*eta3 + 76620.18243090731*eta4 - 133340.93723954144*eta5) + 0.024804027856323612*(-8.666095805675418 + 711.8727878341302*eta1 - 13644.988225595187*eta2 + 112832.04975245205*eta3 - 422282.0368440555*eta4 + 584744.0406581408*eta5)*S1);}
return total;
}
function IMRPhenomXHM_RD_Amp_44_rdcp2(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = eta1*(chidiff1*delta*(-2.861653255976984*eta1 + 50.50227103211222*eta2 - 123.94152825700999*eta3) + chidiff2*(2.9415751419018865*eta1 - 28.79779545444817*eta2 + 72.40230240887851*eta3)) + eta1*(3.2461722686239307 + 25.15310593958783*eta1 - 792.0167314124681*eta2 + 7168.843978909433*eta3 - 30595.4993786313*eta4 + 49148.57065911245*eta5) + eta1*S1*(-0.23311779185707152*(-1.0795711755430002 - 20.12558747513885*eta1 + 1163.9107546486134*eta2 - 14672.23221502075*eta3 + 73397.72190288734*eta4 - 127148.27131388368*eta5) + 0.025805905356653*(11.929946153728276 + 350.93274421955806*eta1 - 14580.02701600596*eta2 + 174164.91607515427*eta3 - 819148.9390278616*eta4 + 1.3238624538095295e6*eta5)*S1 + 0.019740635678180102*(-7.046295936301379 + 1535.781942095697*eta1 - 27212.67022616794*eta2 + 201981.0743810629*eta3 - 696891.1349708183*eta4 + 910729.0219043035*eta5)*S2);}
return total;
}
function IMRPhenomXHM_RD_Amp_44_rdcp1(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let eta6 = eta1 * eta5;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = eta1*(chidiff1*delta*(-8.51952446214978*eta1 + 117.76530248141987*eta2 - 297.2592736781142*eta3) + chidiff2*(-0.2750098647982238*eta1 + 4.456900599347149*eta2 - 8.017569928870929*eta3)) + eta1*(5.635069974807398 - 33.67252878543393*eta1 + 287.9418482197136*eta2 - 3514.3385364216438*eta3 + 25108.811524802128*eta4 - 98374.18361532023*eta5 + 158292.58792484726*eta6) + eta1*S1*(-0.4360849737360132*(-0.9543114627170375 - 58.70494649755802*eta1 + 1729.1839588870455*eta2 - 16718.425586396803*eta3 + 71236.86532610047*eta4 - 111910.71267453219*eta5) - 0.024861802943501172*(-52.25045490410733 + 1585.462602954658*eta1 - 15866.093368857853*eta2 + 35332.328181283*eta3 + 168937.32229060197*eta4 - 581776.5303770923*eta5)*S1 + 0.005856387555754387*(186.39698091707513 - 9560.410655118145*eta1 + 156431.3764198244*eta2 - 1.0461268207440731e6*eta3 + 3.054333578686424e6*eta4 - 3.2369858387064277e6*eta5)*S2);}
return total;
}
function IMRPhenomXHM_RD_Amp_33_rdcp3(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = delta*eta1*(2.485784720088995 + 2.321696430921996*eta1) + delta*eta1*(chidiff1*(-10.454376404653859*eta1 + 147.10344302665484*eta2 - 496.1564538739011*eta3) + chidiff2*(-5.9236399792925996*eta1 + 65.86115501723127*eta2 - 197.51205149250532*eta3)) + chidiff1*delta*eta1*(-10.27418232676514*eta1 + 136.5150165348149*eta2 - 473.30988537734174*eta3)*S1 + chidiff1*eta5*(32.07819766300362 - 3.071422453072518*chidiff2 + 35.09131921815571*S1 + 67.23189816732847*S2) + 13.499999999999998*delta*eta1*S1*(0.0011484326782460882*(4.1815722950796035 - 172.58816646768219*eta1 + 5709.239330076732*eta2 - 67368.27397765424*eta3 + 316864.0589150127*eta4 - 517034.11171277676*eta5) - 0.009496797093329243*(0.9233282181397624 - 118.35865186626413*eta1 + 2628.6024206791726*eta2 - 23464.64953722729*eta3 + 94309.57566199072*eta4 - 140089.40725211444*eta5)*S1)*pow(0.09549360183532198 - 0.41099904730526465*S1 + S2,-1);}
return total;
}
function IMRPhenomXHM_RD_Amp_33_rdcp2(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = delta*eta1*(8.425057692276933 + 4.543696144846763*eta1) + chidiff1*delta*eta1*(-32.18860840414171*eta1 + 412.07321398189293*eta2 - 1293.422289802462*eta3) + chidiff1*delta*eta1*(-17.18006888428382*eta1 + 190.73514518113845*eta2 - 636.4802385540647*eta3)*S1 + delta*eta1*S1*(0.1206817303851239*(8.667503604073314 - 144.08062755162752*eta1 + 3188.189172446398*eta2 - 35378.156133055556*eta3 + 163644.2192178668*eta4 - 265581.70142471837*eta5) + 0.08028332044013944*(12.632478544060636 - 322.95832000179297*eta1 + 4777.45310151897*eta2 - 35625.58409457366*eta3 + 121293.97832549023*eta4 - 148782.33687815256*eta5)*S1) + chidiff1*eta5*(159.72371180117415 - 29.10412708633528*chidiff2 - 1.873799747678187*S1 + 41.321480132899524*S2);}
return total;
}
function IMRPhenomXHM_RD_Amp_33_rdcp1(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = delta*eta1*(12.439702602599235 - 4.436329538596615*eta1 + 22.780673360839497*eta2) + delta*eta1*(chidiff1*(-41.04442169938298*eta1 + 502.9246970179746*eta2 - 1524.2981907688634*eta3) + chidiff2*(32.23960072974939*eta1 - 365.1526474476759*eta2 + 1020.6734178547847*eta3)) + chidiff1*delta*eta1*(-52.85961155799673*eta1 + 577.6347407795782*eta2 - 1653.496174539196*eta3)*S1 + chidiff1*eta5*(257.33227387984863 - 34.5074027042393*chidiff2 - 21.836905132600755*S1 - 15.81624534976308*S2) + 13.499999999999998*delta*eta1*S1*(-0.13654149379906394*(2.719687834084113 + 29.023992126142304*eta1 - 742.1357702210267*eta2 + 4142.974510926698*eta3 - 6167.08766058184*eta4 - 3591.1757995710486*eta5) - 0.06248535354306988*(6.697567446351289 - 78.23231700361792*eta1 + 444.79350113344543*eta2 - 1907.008984765889*eta3 + 6601.918552659412*eta4 - 10056.98422430965*eta5)*S1)*pow(-3.9329308614837704 + S1,-1);}
return total;
}
function IMRPhenomXHM_RD_Amp_21_rdcp3(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(delta*(2.920930733198033 - 3.038523690239521*eta1)*eta1 + chidiff1*delta*eta1*(6.3472251472354975*eta1 - 171.23657247338042*eta2 + 544.1978232314333*eta3) + chidiff1*delta*eta1*(1.9701247529688362*eta1 - 2.8616711550845575*eta2 - 0.7347258030219584*eta3)*S1 + chidiff1*eta5*(-334.0969956136684 + 92.91301644484749*S1 - 5.353399481074393*S2) + delta*eta1*S1*(-2.7294297839371824*(1.148166706456899 - 4.384077347340523*eta1 + 36.120093043420326*eta2 - 87.26454353763077*eta3) + 0.23949142867803436*(-0.6931516433988293 + 33.33372867559165*eta1 - 307.3404155231787*eta2 + 862.3123076782916*eta3)*S1 + 0.1930861073906724*(3.7735099269174106 - 19.11543562444476*eta1 - 78.07256429516346*eta2 + 485.67801863289293*eta3)*S2));}
return total;
}
function IMRPhenomXHM_RD_Amp_21_rdcp2(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(delta*(9.112452928978168 - 7.5304766811877455*eta1)*eta1 + chidiff1*delta*eta1*(16.236533863306132*eta1 - 500.11964987628926*eta2 + 1618.0818430353293*eta3) + chidiff1*delta*eta1*(2.7866868976718226*eta1 - 0.4210629980868266*eta2 - 20.274691328125606*eta3)*S1 + chidiff1*eta5*(-1116.4039232324135 + 245.73200219767514*S1 + 21.159179960295855*S2) + delta*eta1*S1*(-8.236485576091717*(0.8917610178208336 + 5.1501231412520285*eta1 - 87.05136337926156*eta2 + 519.0146702141192*eta3 - 997.6961311502365*eta4) + 0.2836840678615208*(-0.19281297100324718 - 57.65586769647737*eta1 + 586.7942442434971*eta2 - 1882.2040277496196*eta3 + 2330.3534917059906*eta4)*S1 + 0.40226131643223145*(-3.834742668014861 + 190.42214703482531*eta1 - 2885.5110686004946*eta2 + 16087.433824017446*eta3 - 29331.524552164105*eta4)*S2));}
return total;
}
function IMRPhenomXHM_RD_Amp_21_rdcp1(pWF, RDAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let eta6 = eta1 * eta5;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(delta*eta1*(12.880905080761432 - 23.5291063016996*eta1 + 92.6090002736012*eta2 - 175.16681482428694*eta3) + chidiff1*delta*eta1*(26.89427230731867*eta1 - 710.8871223808559*eta2 + 2255.040486907459*eta3) + chidiff1*delta*eta1*(21.402708785047853*eta1 - 232.07306353130417*eta2 + 591.1097623278739*eta3)*S1 + delta*eta1*S1*(-10.090867481062709*(0.9580746052260011 + 5.388149112485179*eta1 - 107.22993216128548*eta2 + 801.3948756800821*eta3 - 2688.211889175019*eta4 + 3950.7894052628735*eta5 - 1992.9074348833092*eta6) - 0.42972412296628143*(1.9193131231064235 + 139.73149069609775*eta1 - 1616.9974609915555*eta2 - 3176.4950303461164*eta3 + 107980.65459735804*eta4 - 479649.75188253267*eta5 + 658866.0983367155*eta6)*S1) + chidiff1*eta5*(-1512.439342647443 + 175.59081294852444*S1 + 10.13490934572329*S2));}
return total;
}
function IMRPhenomXHM_RD_Amp_44_sigma(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let noSpin = 1.33;
let eqSpin = 0.;
let uneqSpin = 0.;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_RD_Amp_44_lambda(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let delta=sqrt(1.-4.*eta), eta2, eta3, eta4, eta5, eta6, eta7;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
eta6 = pow(eta,6);
eta7 = pow(eta,7);
let noSpin = 0.7702864948772887 + 32.81532373698395*eta - 1625.1795901450212*eta2 + 31305.458876573215*eta3 - 297375.5347399236*eta4 + 1.4726521941846698e6*eta5 - 3.616582470072637e6*eta6 + 3.4585865843680725e6*eta7;
let eqSpin = (-0.03011582009308575*S + 0.09034746027925727*eta*S + 1.8738784391649446*eta2*S - 5.621635317494836*eta3*S)/(-1.1340218677260014 + S);
let uneqSpin = 0.959943270591552*pow(pWF.dchi,2)*eta2 + 0.853573071529436*pWF.dchi*eta2*delta;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_RD_Amp_44_alambda(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let delta=sqrt(1.-4.*eta), eta2, eta3, eta4, eta5, S2;
eta2 = (eta*eta);
eta3 = pow(eta,3);
eta4 = pow(eta,4);
eta5 = pow(eta,5);
S2 = (S*S);
let noSpin = sqrt(eta - 3.*eta2)*(0.007904587819112173 + 0.09558474985614368*eta - 2.663803397359775*eta2 + 28.298192768381554*eta3 - 136.10446022757958*eta4 + 233.23167528016833*eta5);
let eqSpin = sqrt(eta - 3.*eta2)*S*(0.0049703757209330025 + 0.004122811292229324*S + eta*(-0.06166686913913691 + 0.014107365722576927*S)*S + eta2*(-0.2945455034809188 + 0.4139026619690879*S - 0.1389170612199015*S2) + eta3*(0.9225758392294605 - 0.9656098473922222*S + 0.19708289555425246*S2) + 0.000657528128497184*S2);
let uneqSpin = 0.00659873279539475*pWF.dchi*eta2*delta;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_RD_Amp_33_sigma(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let noSpin = 1.3;
let eqSpin = 0.;
let uneqSpin = 0.;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_RD_Amp_33_lambda(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2, S2, delta=sqrt(1-4*eta);
eta2 = (eta*eta);
S2 = (S*S);
let noSpin = 0.7435306475478924 - 0.06688558533374556*eta + 1.471989765837694*eta2;
let eqSpin = S*(0.19457194111990656 + 0.07564220573555203*S + eta*(-0.4809350398289311 + 0.17261430318577403*S - 0.1988991467974821*S2));
let uneqSpin = 1.8881959341735146*pWF.dchi*eta2*delta;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_RD_Amp_33_alambda(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta4, delta=sqrt(1-4*eta);
eta2 = (eta*eta);
eta4 = pow(eta,4);
let noSpin = sqrt(eta - 4.*eta2)*(0.013700854227665184 + 0.01202732427321774*eta + 0.0898095508889557*eta2);
let eqSpin = sqrt(eta - 4.*eta2)*(0.0075858980586079065 + eta*(-0.013132320758494439 - 0.018186317026076343*S) + 0.0035617441651710473*S)*S;
let uneqSpin = eta4*(pWF.chi2L*(-0.09802218411554885 - 0.05745949361626237*S) + pWF.chi1L*(0.09802218411554885 + 0.05745949361626237*S) + eta2*(pWF.chi1L*(-4.2679864481479886 - 11.877399902871485*S) + pWF.chi2L*(4.2679864481479886 + 11.877399902871485*S))*delta);
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_RD_Amp_21_sigma(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let delta=sqrt(1.-4.*eta), eta2;
eta2 = (eta*eta);
let noSpin = 1.2922261617161441 + 0.0019318405961363861*eta;
let eqSpin = (0.04927982551108649 - 0.6703778360948937*eta + 2.6625014134659772*eta2)*S;
let uneqSpin = 1.2001101665670462*(pWF.chi1L + pow(pWF.chi1L,2) - 2.*pWF.chi1L*pWF.chi2L + (-1. + pWF.chi2L)*pWF.chi2L)*eta2*delta;
total = noSpin + eqSpin + uneqSpin;
break;
}
case 122022:{
let eta = pWF.eta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let S1 = S;
let chidiff1 = chidiff;
total = fabs(1.374451177213076 - 0.1147381625630186*eta1 + chidiff1*(0.6646459256372743*eta1 - 5.020585319906719*eta2 + 9.817281653770431*eta3) + chidiff1*(3.8734254747587973*eta1 - 39.880716190740465*eta2 + 99.05511583518896*eta3)*S1 + S1*(0.013272603498067647*(1.809972721953344 - 12.560287006325837*eta1 - 134.597005438578*eta2 + 786.2235720637008*eta3) + 0.006850483944311038*(-6.478737679813189 - 200.29813775611166*eta1 + 2744.3629484255357*eta2 - 7612.096007280672*eta3)*S1));
break;
}
default:
}
return total;
}
function IMRPhenomXHM_RD_Amp_21_lambda(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let delta=sqrt(1.-4.*eta), eta2;
eta2 = (eta*eta);
let noSpin = 0.5566284518926176 + 0.12651770333481904*eta + 1.8084545267208734*eta2;
let eqSpin = (0.29074922226651545 + eta2*(-2.101111399437034 - 3.4969956644617946*S) + eta*(0.059317243606471406 - 0.31924748117518226*S) + 0.27420263462336675*S)*S;
let uneqSpin = 1.0122975748481835*pWF.dchi*eta2*delta;
total = noSpin + eqSpin + uneqSpin;
break;
}
case 122022:{
let eta = pWF.eta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let S1 = S;
let chidiff1 = chidiff;
total = fabs(1.0092933052569775 - 0.2791855444800297*eta1 + 1.7110615047319937*eta2 + chidiff1*(-0.1054835719277311*eta1 + 7.506083919925026*eta2 - 30.1595680078279*eta3) + chidiff1*(2.078267611384239*eta1 - 10.166026002515457*eta2 - 1.2091616330625208*eta3)*S1 + S1*(0.17250873250247642*(1.0170226856985174 + 1.0395650952176598*eta1 - 35.73623734051525*eta2 + 403.68074286921444*eta3 - 1194.6152711219886*eta4) + 0.06850746964805364*(1.507796537056924 + 37.81075363806507*eta1 - 863.117144661059*eta2 + 6429.543634627373*eta3 - 15108.557419182316*eta4)*S1));
break;
}
default:
}
return total;
}
function IMRPhenomXHM_RD_Amp_21_alambda(pWF, RDAmpFlag) {
let total=0;
switch (RDAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let delta=sqrt(1.-4.*eta), eta2, S2;
eta2 = (eta*eta);
S2 = (S*S);
let noSpin = sqrt(eta - 4.*eta2)*(0.00734983387668636 - 0.0012619735607202085*eta + 0.01042318959002753*eta2);
let eqSpin = sqrt(eta - 4.*eta2)*S*(-0.004839645742570202 - 0.0013927779195756036*S + eta2*(-0.054621206928483663 + 0.025956604949552205*S + 0.020360826886107204*S2));
let uneqSpin = -0.018115657394753674*pWF.dchi*eta2*(1. - 10.539795474715346*eta2*delta);
total = noSpin + eqSpin + uneqSpin;
break;
}
case 122022:{
let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(delta*(0.24548180919287976 - 0.25565119457386487*eta1)*eta1 + chidiff1*delta*eta1*(0.5670798742968471*eta1 - 14.276514548218454*eta2 + 45.014547333879136*eta3) + chidiff1*delta*eta1*(0.4580805242442763*eta1 - 4.859294663135058*eta2 + 14.995447609839573*eta3)*S1 + chidiff1*eta5*(-27.031582936285528 + 6.468164760468401*S1 + 0.34222101136488015*S2) + delta*eta1*S1*(-0.2204878224611389*(1.0730799832007898 - 3.44643820338605*eta1 + 32.520429274459836*eta2 - 83.21097158567372*eta3) + 0.008901444811471891*(-5.876973170072921 + 120.70115519895002*eta1 - 916.5281661566283*eta2 + 2306.8425350489847*eta3)*S1 + 0.015541783867953005*(2.4780170686140455 + 17.377013149762398*eta1 - 380.91157168170236*eta2 + 1227.5332509075172*eta3)*S2));
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_44_int4(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = eta1*(chidiff1*delta*(-2.461738962276138*eta1 + 45.3240543970684*eta2 - 112.2714974622516*eta3) + chidiff2*(0.9158352037567031*eta1 - 8.724582331021695*eta2 + 28.44633544874233*eta3)) + eta1*(6.098676337298138 - 45.42463610529546*eta1 + 350.97192927929433*eta2 - 2002.2013283876834*eta3 + 4067.1685640401033*eta4) + eta1*S1*(-0.36068516166901304*(-2.120354236840677 - 47.56175350408845*eta1 + 1618.4222330016048*eta2 - 14925.514654896673*eta3 + 60287.45399959349*eta4 - 91269.3745059139*eta5) - 0.09635801207669747*(-11.824692837267394 + 371.7551657959369*eta1 - 4176.398139238679*eta2 + 16655.87939259747*eta3 - 4102.218189945819*eta4 - 67024.98285179552*eta5)*S1 - 0.06565232123453196*(-26.15227471380236 + 1869.0168486099005*eta1 - 33951.35186039629*eta2 + 253694.6032002248*eta3 - 845341.6001856657*eta4 + 1.0442282862506858e6*eta5)*S2);}
return total;
}
function IMRPhenomXHM_Inter_Amp_44_int3(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = eta1*(chidiff1*delta*(-0.8765502142143329*eta1 + 22.806632458441996*eta2 - 43.675503209991184*eta3) + chidiff2*(0.48698617426180074*eta1 - 4.302527065360426*eta2 + 16.18571810759235*eta3)) + eta1*(6.379772583015967 - 44.10631039734796*eta1 + 269.44092930942793*eta2 - 1285.7635006711453*eta3 + 2379.538739132234*eta4) + eta1*S1*(-0.23316184683282615*(-1.7279023138971559 - 23.606399143993716*eta1 + 409.3387618483284*eta2 - 1115.4147472977265*eta3) - 0.09653777612560172*(-5.310643306559746 - 2.1852511802701264*eta1 + 541.1248219096527*eta2 - 1815.7529908827103*eta3)*S1 - 0.060477799540741804*(-14.578189130145661 + 175.6116682068523*eta1 - 569.4799973930861*eta2 + 426.0861915646515*eta3)*S2);}
return total;
}
function IMRPhenomXHM_Inter_Amp_33_int4(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = delta*eta1*(13.312095699772305 - 7.449975618083432*eta1 + 17.098576301150125*eta2) + delta*eta1*(chidiff1*(-31.171150896110156*eta1 + 371.1389274783572*eta2 - 1103.1917047361735*eta3) + chidiff2*(32.78644599730888*eta1 - 395.15713118955387*eta2 + 1164.9282236341376*eta3)) + chidiff1*delta*eta1*(-46.85669289852532*eta1 + 522.3965959942979*eta2 - 1485.5134187612182*eta3)*S1 + chidiff1*eta5*(287.90444670305715 - 21.102665129433042*chidiff2 + 7.635582066682054*S1 - 29.471275170013012*S2) + delta*eta1*S1*(0.6893003654021495*(3.1014226377197027 - 44.83989278653052*eta1 + 565.3767256471909*eta2 - 4797.429130246123*eta3 + 19514.812242035154*eta4 - 27679.226582207506*eta5) + 0.7068016563068026*(4.071212304920691 - 118.51094098279343*eta1 + 1788.1730303291356*eta2 - 13485.270489656365*eta3 + 48603.96661003743*eta4 - 65658.74746265226*eta5)*S1 + 0.2181399561677432*(-1.6754158383043574 + 303.9394443302189*eta1 - 6857.936471898544*eta2 + 59288.71069769708*eta3 - 216137.90827404748*eta4 + 277256.38289831823*eta5)*S2);}
return total;
}
function IMRPhenomXHM_Inter_Amp_33_int3(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = delta*eta1*(14.555522136327964 - 12.799844096694798*eta1 + 16.79500349318081*eta2) + chidiff1*delta*eta1*(-16.292654447108134*eta1 + 190.3516012682791*eta2 - 562.0936797781519*eta3) + chidiff1*delta*eta1*(-7.048898856045782*eta1 + 49.941617405768135*eta2 - 73.62033985436068*eta3)*S1 + chidiff1*eta5*(263.5151703818307 + 44.408527093031566*S1 + 10.457035444964653*S2) + delta*eta1*S1*(0.4590550434774332*(3.0594364612798635 + 207.74562213604057*eta1 - 5545.0086137386525*eta2 + 50003.94075934942*eta3 - 195187.55422847517*eta4 + 282064.174913521*eta5) + 0.657748992123043*(5.57939137343977 - 124.06189543062042*eta1 + 1276.6209573025596*eta2 - 6999.7659193505915*eta3 + 19714.675715229736*eta4 - 20879.999628681435*eta5)*S1 + 0.3695850566805098*(6.077183107132255 - 498.95526910874986*eta1 + 10426.348944657859*eta2 - 91096.64982858274*eta3 + 360950.6686625352*eta4 - 534437.8832860565*eta5)*S2);}
return total;
}
function IMRPhenomXHM_Inter_Amp_21_int4(pWF, InterAmpFlag) {
let total=0;
switch (InterAmpFlag){
case 122022:{
let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(delta*eta1*(13.094382343446163 - 22.831152256559523*eta1 + 83.20619262213437*eta2 - 139.25546924151664*eta3) + chidiff1*delta*eta1*(20.120192352555357*eta1 - 458.2592421214168*eta2 + 1430.3698681181*eta3) + chidiff1*delta*eta1*(12.925363020014743*eta1 - 126.87194512915104*eta2 + 280.6003655502327*eta3)*S1 + chidiff1*eta5*(-1528.956015503355 + 74.44462583487345*S1 - 2.2456928156392197*S2) + delta*eta1*S1*(-9.499741513411829*(0.912120958549489 + 2.400945118514037*eta1 - 33.651192908287236*eta2 + 166.04254881175257*eta3 - 248.5050377498615*eta4) - 0.7850652143322492*(1.534131218043425 + 60.81773903539479*eta1 - 1032.1319480683567*eta2 + 5381.481380750608*eta3 - 9077.037917192794*eta4)*S1 - 0.21540359093306097*(9.42805409480658 - 109.06544597367301*eta1 + 385.8345793110262*eta2 + 1889.9613367802453*eta3 - 9835.416414460055*eta4)*S2));
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_21_int3(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(delta*eta1*(13.318990196097973 - 21.755549987331054*eta1 + 76.14884211156267*eta2 - 127.62161159798488*eta3) + chidiff1*delta*eta1*(17.704321326939414*eta1 - 434.4390350012534*eta2 + 1366.2408490833282*eta3) + chidiff1*delta*eta1*(11.877985158418596*eta1 - 131.04937626836355*eta2 + 343.79587860999874*eta3)*S1 + chidiff1*eta5*(-1522.8543551416456 - 16.639896279650678*S1 + 3.0053086651515843*S2) + delta*eta1*S1*(-8.665646058245033*(0.7862132291286934 + 8.293609541933655*eta1 - 111.70764910503321*eta2 + 576.7172598056907*eta3 - 1001.2370065269745*eta4) - 0.9459820574514348*(1.309016452198605 + 48.94077040282239*eta1 - 817.7854010574645*eta2 + 4331.56002883546*eta3 - 7518.309520232795*eta4)*S1 - 0.4308267743835775*(9.970654092010587 - 302.9708323417439*eta1 + 3662.099161055873*eta2 - 17712.883990278668*eta3 + 29480.158198408903*eta4)*S2));}
return total;
}
function IMRPhenomXHM_Inter_Amp_44_dint0(pWF, InterAmpFlag) {
let total=0;
switch (InterAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2 = (eta*eta);
let noSpin = -1.796444922382065 + 111.51170611049032*eta - 1728.7493675776548*eta2;
let eqSpin = S*(-1.842119860613924 + eta2*(-11235.484645624338 - 2927.019210835522*S) - 0.36655273031432567*S + eta*(312.34531117524097 + 128.64488103364167*S));
let uneqSpin = 0.;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_44_int0(pWF, InterAmpFlag) {
let total=0;
switch (InterAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3, S2, S3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
S2 = (S*S);
S3 = pow(S,3);
let noSpin = 0.5664660641971224 + 185.58965113823874*eta - 11458.768824989507*eta2 + 249386.7511724409*eta3;
let eqSpin = (0.1741768776210781 - 9.365114803167128*eta + 703.2622732011035*eta2)*S + (0.20169229783048184 - 62.13147149352512*eta + 2833.5738711424974*eta2)*S2 + (0.4423803798742513 - 23.60535149579996*eta - 994.9241585715828*eta2)*S3;
let uneqSpin = 0.;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_33_dint0(pWF, InterAmpFlag) {
let total=0;
switch (InterAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
let noSpin = -4.691600252198376 + 101.4338937535679*eta + 9262.994550540048*eta2 - 310993.1309846956*eta3;
let eqSpin = S*(-4.198232394219111 + eta2*(-28714.904192060643 - 5100.09336069277*S) - 0.40986595512314733*S + eta*(734.7118618746317 + 292.04566260701574*S));
let uneqSpin = 0.;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_33_int0(pWF, InterAmpFlag) {
let total=0;
switch (InterAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
let noSpin = 1.5852399637975103 + 549.5183711492834*eta - 34257.76380246282*eta2 + 743142.8286902909*eta3;
let eqSpin = S*(0.7436306553052219 + eta*(-89.49451655594787 - 174.5730646548662*S) + 0.4253024979725725*S + eta2*(1185.1654325913717 + 6510.983041407191*S));
let uneqSpin = 0.;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_21_dint0(pWF, InterAmpFlag) {
let total=0;
switch (InterAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
let noSpin = -0.8535048463050732 - 93.1876950411214*eta + 13641.071903017495*eta2 - 337621.44851304166*eta3;
let eqSpin = S*(-1.2067842398131878 + eta2*(-1972.284151572111 - 8172.057025783849*S) - 0.26539816223182355*S + eta*(77.26350785961219 + 189.63365484152857*S));
let uneqSpin = 0.;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_21_int0(pWF, InterAmpFlag) {
let total=0;
switch (InterAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2, eta3;
eta2 = (eta*eta);
eta3 = pow(eta,3);
let noSpin = 0.872895771366973 + 441.76285124642845*eta - 24617.068739152524*eta2 + 518054.9485981792*eta3;
let eqSpin = S*(-0.0720494539485585 + eta*(-173.67847091983123 - 113.29725582509889*S) - 0.2687302438646897*S + eta2*(3571.0393588230045 + 2640.919925429635*S));
let uneqSpin = 0.;
total = noSpin + eqSpin + uneqSpin;
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_44_int2(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let eta6 = eta1 * eta5;
let S1 = S;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = eta1*(chidiff1*delta*(2.3123974306694057*eta1 - 12.237594841284904*eta2 + 44.78225529547671*eta3) + chidiff2*(2.9282931698944292*eta1 - 25.624210264341933*eta2 + 61.05270871360041*eta3)) + eta1*(6.98072197826729 - 46.81443520117986*eta1 + 236.76146303619544*eta2 - 920.358408667518*eta3 + 1478.050456337336*eta4) + eta1*S1*(-0.07801583359561987*(-28.29972282146242 + 752.1603553640072*eta1 - 10671.072606753183*eta2 + 83447.0461509547*eta3 - 350025.2112501252*eta4 + 760889.6919776166*eta5 - 702172.2934567826*eta6) + 0.013159545629626014*(91.1469833190294 - 3557.5003799977294*eta1 + 52391.684517955284*eta2 - 344254.9973814295*eta3 + 1.0141877915334814e6*eta4 - 1.1505186449682908e6*eta5 + 268756.85659532435*eta6)*S1);}
return total;
}
function IMRPhenomXHM_Inter_Amp_44_int1(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = eta1*(chidiff1*delta*(1.5378890240544967*eta1 - 3.4499418893734903*eta2 + 16.879953490422782*eta3) + chidiff2*(1.720226708214248*eta1 - 11.87925165364241*eta2 + 23.259283336239545*eta3)) + eta1*(8.790173464969538 - 64.95499142822892*eta1 + 324.1998823562892*eta2 - 1111.9864921907126*eta3 + 1575.602443847111*eta4) + eta1*S1*(-0.062333275821238224*(-21.630297087123807 + 137.4395894877131*eta1 + 64.92115530780129*eta2 - 1013.1110639471394*eta3) - 0.11014697070998722*(4.149721483857751 - 108.6912882442823*eta1 + 831.6073263887092*eta2 - 1828.2527520190122*eta3)*S1 - 0.07704777584463054*(4.581767671445529 - 50.35070009227704*eta1 + 344.9177692251726*eta2 - 858.9168637051405*eta3)*S2);}
return total;
}
function IMRPhenomXHM_Inter_Amp_33_int2(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = delta*eta1*(17.42562079069636 - 28.970875603981295*eta1 + 50.726220750178435*eta2) + chidiff1*delta*eta1*(-7.861956897615623*eta1 + 93.45476935080045*eta2 - 273.1170921735085*eta3) + chidiff1*delta*eta1*(-0.3265505633310564*eta1 - 9.861644053348053*eta2 + 60.38649425562178*eta3)*S1 + chidiff1*eta5*(234.13476431269862 + 51.2153901931183*S1 - 10.05114600643587*S2) + delta*eta1*S1*(0.3104472390387834*(6.073591341439855 + 169.85423386969634*eta1 - 4964.199967099143*eta2 + 42566.59565666228*eta3 - 154255.3408672655*eta4 + 205525.13910847943*eta5) + 0.2295327944679772*(19.236275867648594 - 354.7914372697625*eta1 + 1876.408148917458*eta2 + 2404.4151687877525*eta3 - 41567.07396803811*eta4 + 79210.33893514868*eta5)*S1 + 0.30983324991828787*(11.302200127272357 - 719.9854052004307*eta1 + 13278.047199998868*eta2 - 104863.50453518033*eta3 + 376409.2335857397*eta4 - 504089.07690692553*eta5)*S2);}
return total;
}
function IMRPhenomXHM_Inter_Amp_33_int1(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = chidiff1*delta*eta1*(-0.3516244197696068*eta1 + 40.425151307421416*eta2 - 148.3162618111991*eta3) + delta*eta1*(26.998512565991778 - 146.29035440932105*eta1 + 914.5350366065115*eta2 - 3047.513201789169*eta3 + 3996.417635728702*eta4) + chidiff1*delta*eta1*(5.575274516197629*eta1 - 44.592719238427094*eta2 + 99.91399033058927*eta3)*S1 + delta*eta1*S1*(-0.5383304368673182*(-7.456619067234563 + 129.36947401891433*eta1 - 843.7897535238325*eta2 + 3507.3655567272644*eta3 - 9675.194644814854*eta4 + 11959.83533107835*eta5) - 0.28042799223829407*(-6.212827413930676 + 266.69059813274475*eta1 - 4241.537539226717*eta2 + 32634.43965039936*eta3 - 119209.70783201039*eta4 + 166056.27237509796*eta5)*S1) + chidiff1*eta5*(199.6863414922219 + 53.36849263931051*S1 + 7.650565415855383*S2);}
return total;
}
function IMRPhenomXHM_Inter_Amp_21_int2(pWF, InterAmpFlag) {
let total=0;
switch (InterAmpFlag){
case 122018:{
let eta = pWF.eta;
let S = pWF.STotR;
let eta2 = (eta*eta);
let noSpin = sqrt(eta - 4.*eta2)*(19.15445065708005 - 21.13596229438309*eta + 29.742565944285772*eta2);
let eqSpin = sqrt(eta - 4.*eta2)*S*(-12.766814596085734 - 2.123816950673979*S + eta*(-2.913184982025043 + 6.006571549661901*S));
let uneqSpin = -25.856046423804255*(pWF.dchi)*eta2*(1. + 5.7871199275552*eta2);
total = noSpin + eqSpin + uneqSpin;
break;
}
case 122022:{
let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(delta*eta1*(13.757856231617446 - 12.783698329428516*eta1 + 12.048194546899204*eta2) + chidiff1*delta*eta1*(15.107530092096438*eta1 - 416.811753638553*eta2 + 1333.6181181686939*eta3) + chidiff1*eta5*(-1549.6199518612063 - 102.34716990474509*S1 - 3.3637011939285015*S2) + delta*eta1*(chidiff1*(36.358142200869295*eta1 - 384.2123173145321*eta2 + 984.6826660818275*eta3)*S1 + chidiff1*(4.159271594881928*eta1 + 105.10911749116399*eta2 - 639.190132707115*eta3)*S2) + delta*eta1*S1*(-8.097876227116853*(0.6569459700232806 + 9.861355377849485*eta1 - 116.88834714736281*eta2 + 593.8035334117192*eta3 - 1063.0692862578455*eta4) - 1.0546375154878165*(0.745557030602097 + 65.25215540635162*eta1 - 902.5751736558435*eta2 + 4350.442990924205*eta3 - 7141.611333893155*eta4)*S1 - 0.5006664599166409*(10.289020582277626 - 212.00728173197498*eta1 + 2334.0029399672358*eta2 - 11939.621138801092*eta3 + 21974.8201355744*eta4)*S2));
break;
}
default:
}
return total;
}
function IMRPhenomXHM_Inter_Amp_21_int1(pWF, InterAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let S = pWF.STotR;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = fabs(delta*eta1*(chidiff2*(5.159755997682368*eta1 - 30.293198248154948*eta2 + 63.70715919820867*eta3) + chidiff1*(8.262642080222694*eta1 - 415.88826990259116*eta2 + 1427.5951158851076*eta3)) + delta*eta1*(18.55363583212328 - 66.46950491124205*eta1 + 447.2214642597892*eta2 - 1614.178472020212*eta3 + 2199.614895727586*eta4) + chidiff1*eta5*(-1698.841763891122 - 195.27885562092342*S1 - 1.3098861736238572*S2) + delta*eta1*(chidiff1*(34.17829404207186*eta1 - 386.34587928670015*eta2 + 1022.8553774274128*eta3)*S1 + chidiff1*(56.76554600963724*eta1 - 491.4593694689354*eta2 + 1016.6019654342113*eta3)*S2) + delta*eta1*S1*(-8.276366844994188*(1.0677538075697492 - 24.12941323757896*eta1 + 516.7886322104276*eta2 - 4389.799658723288*eta3 + 16770.447637953577*eta4 - 23896.392706809565*eta5) - 1.6908277400304084*(3.4799140066657928 - 29.00026389706585*eta1 + 114.8330693231833*eta2 - 184.13091281984674*eta3 + 592.300353344717*eta4 - 2085.0821513466053*eta5)*S1 - 0.46006975902558517*(-2.1663474937625975 + 826.026625945615*eta1 - 17333.549622759732*eta2 + 142904.08962903373*eta3 - 528521.6231015554*eta4 + 731179.456702448*eta5)*S2));}
return total;
}
function IMRPhenomXHM_Insp_Amp_44_iv3(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let eta6 = eta1 * eta5;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = (chidiff1*delta*(1.4739380748149558*eta1 + 0.06541707987699942*eta2 - 9.473290540936633*eta3) + chidiff2*(-0.3640838331639651*eta1 + 3.7369795937033756*eta2 - 8.709159662885131*eta3))*sqroot + (1.7335503724888923 + 12.656614578053683*eta1 - 139.6610487470118*eta2 + 456.78649322753824*eta3 - 599.2709938848282*eta4)*sqroot + chidiff1*delta*(2.3532739003216254*eta1 - 21.37216554136868*eta2 + 53.35003268489743*eta3)*S1*sqroot + S1*(-0.15782329022461472*(6.0309399412954345 - 229.16361598098678*eta1 + 3777.477006415653*eta2 - 31109.307191210424*eta3 + 139319.8239886073*eta4 - 324891.4001578353*eta5 + 307714.3954026392*eta6) - 0.03050157254864058*(4.232861441291087 + 1609.4251694451375*eta1 - 51213.27604422822*eta2 + 612317.1751155312*eta3 - 3.5589766538499263e6*eta4 + 1.0147654212772278e7*eta5 - 1.138861230369246e7*eta6)*S1 - 0.026407497690308382*(-17.184685557542196 + 744.4743953122965*eta1 - 10494.512487701073*eta2 + 66150.52694069289*eta3 - 184787.79377504133*eta4 + 148102.4257785174*eta5 + 128167.89151782403*eta6)*S2)*sqroot;}
return total;
}
function IMRPhenomXHM_Insp_Amp_44_iv2(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let eta6 = eta1 * eta5;
let S1 = S;
let S2 = S1 * S1;
let S3 = S1 * S2;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = (chidiff2*(-0.8318312659717388*eta1 + 7.6541168007977864*eta2 - 16.648660653220123*eta3) + chidiff1*delta*(2.214478316304753*eta1 - 7.028104574328955*eta2 + 5.56587823143958*eta3))*sqroot + (3.173191054680422 + 6.707695566702527*eta1 - 155.22519772642607*eta2 + 604.0067075996933*eta3 - 876.5048298377644*eta4)*sqroot + chidiff1*delta*(4.749663394334708*eta1 - 42.62996105525792*eta2 + 97.01712147349483*eta3)*S1*sqroot + S1*(-0.2627203100303006*(6.460396349297595 - 52.82425783851536*eta1 - 552.1725902144143*eta2 + 12546.255587592654*eta3 - 81525.50289542897*eta4 + 227254.37897941095*eta5 - 234487.3875219032*eta6) - 0.008424003742397579*(-109.26773035716548 + 15514.571912666677*eta1 - 408022.6805482195*eta2 + 4.620165968920881e6*eta3 - 2.6446950627957724e7*eta4 + 7.539643948937692e7*eta5 - 8.510662871580401e7*eta6)*S1 - 0.008830881730801855*(-37.49992494976597 + 1359.7883958101172*eta1 - 23328.560285901796*eta2 + 260027.4121353132*eta3 - 1.723865744472182e6*eta4 + 5.858455766230802e6*eta5 - 7.756341721552802e6*eta6)*S2 - 0.027167813927224657*(34.281932237450256 - 3312.7658728016568*eta1 + 84126.14531363266*eta2 - 956052.0170024392*eta3 + 5.570748509263883e6*eta4 - 1.6270212243584689e7*eta5 + 1.8855858173287075e7*eta6)*S3)*sqroot;}
return total;
}
function IMRPhenomXHM_Insp_Amp_44_iv1(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let eta6 = eta1 * eta5;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = (chidiff1*delta*(0.5697308729057493*eta1 + 8.895576813118867*eta2 - 34.98399465240273*eta3) + chidiff2*(1.6370346538130884*eta1 - 14.597095790380884*eta2 + 33.182723737396294*eta3))*sqroot + (5.2601381002242595 - 3.557926105832778*eta1 - 138.9749850448088*eta2 + 603.7453704122706*eta3 - 923.5495700703648*eta4)*sqroot + S1*(-0.41839636169678796*(5.143510231379954 + 104.62892421207803*eta1 - 4232.508174045782*eta2 + 50694.024801783446*eta3 - 283097.33358214336*eta4 + 758333.2655404843*eta5 - 788783.0559069642*eta6) - 0.05653522061311774*(5.605483124564013 + 694.00652410087*eta1 - 17551.398321516353*eta2 + 165236.6480734229*eta3 - 761661.9645651339*eta4 + 1.7440315410044065e6*eta5 - 1.6010489769238676e6*eta6)*S1 - 0.023693246676754775*(16.437107575918503 - 2911.2154288136217*eta1 + 89338.32554683842*eta2 - 1.0803340811860575e6*eta3 + 6.255666490084672e6*eta4 - 1.7434160932177313e7*eta5 + 1.883460394974573e7*eta6)*S2)*sqroot;}
return total;
}
function IMRPhenomXHM_Insp_Amp_33_iv3(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let eta6 = eta1 * eta5;
let eta7 = eta1 * eta6;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = chidiff1*delta*(-0.5869777957488564*eta1 + 32.65536124256588*eta2 - 110.10276573567405*eta3) + chidiff1*delta*(3.524800489907584*eta1 - 40.26479860265549*eta2 + 113.77466499598913*eta3)*S1 + delta*S1*(-1.2846335585108297*(0.09991079016763821 + 1.37856806162599*eta1 + 23.26434219690476*eta2 - 34.842921754693386*eta3 - 70.83896459998664*eta4) - 0.03496714763391888*(-0.230558571912664 + 188.38585449575902*eta1 - 3736.1574640444287*eta2 + 22714.70643022915*eta3 - 43221.0453556626*eta4)*S1) + chidiff1*eta7*(2667.3441342894776 + 47.94869769580204*chidiff2 + 793.5988192446642*S1 + 293.89657731755483*S2) + delta*(5.148353856800232 + 148.98231189649468*eta1 - 2774.5868652930294*eta2 + 29052.156454239772*eta3 - 162498.31493332976*eta4 + 460912.76402476896*eta5 - 521279.50781871413*eta6)*sqroot;}
return total;
}
function IMRPhenomXHM_Insp_Amp_33_iv2(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = chidiff1*eta5*(161.62678370819597 + 37.141092711336846*S1 - 0.16889712161410445*S2) + chidiff1*delta*(3.4895829486899825*eta1 + 51.07954458810889*eta2 - 249.71072528701757*eta3)*sqroot + delta*(12.501397517602173 + 35.75290806646574*eta1 - 357.6437296928763*eta2 + 1773.8883882162215*eta3 - 3100.2396041211605*eta4)*sqroot + chidiff1*delta*(13.854211287141906*eta1 - 135.54916401086845*eta2 + 327.2467193417936*eta3)*S1*sqroot + delta*S1*(-5.2580116732827085*(1.7794900975289085 - 48.20753331991333*eta1 + 861.1650630146937*eta2 - 6879.681319382729*eta3 + 25678.53964955809*eta4 - 36383.824902258915*eta5) + 0.028627002336747746*(-50.57295946557892 + 734.7581857539398*eta1 - 2287.0465658878725*eta2 + 15062.821881048358*eta3 - 168311.2370167227*eta4 + 454655.37836367317*eta5)*S1 - 0.15528289788512326*(-12.738184090548508 + 1129.44485109116*eta1 - 25091.14888164863*eta2 + 231384.03447562453*eta3 - 953010.5908118751*eta4 + 1.4516597366230418e6*eta5)*S2)*sqroot;}
return total;
}
function IMRPhenomXHM_Insp_Amp_33_iv1(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = chidiff1*eta5*(155.1434307076563 + 26.852777193715088*S1 + 1.4157230717300835*S2) + chidiff1*delta*(6.296698171560171*eta1 + 15.81328761563562*eta2 - 141.85538063933927*eta3)*sqroot + delta*(20.94372147101354 + 68.14577638017842*eta1 - 898.470298591732*eta2 + 4598.64854748635*eta3 - 8113.199260593833*eta4)*sqroot + chidiff1*delta*(29.221863857271703*eta1 - 348.1658322276406*eta2 + 965.4670353331536*eta3)*S1*sqroot + delta*S1*(-9.753610761811967*(1.7819678168496158 - 44.07982999150369*eta1 + 750.8933447725581*eta2 - 5652.44754829634*eta3 + 19794.855873435758*eta4 - 26407.40988450443*eta5) + 0.014210376114848208*(-196.97328616330392 + 7264.159472864562*eta1 - 125763.47850622259*eta2 + 1.1458022059130718e6*eta3 - 4.948175330328345e6*eta4 + 7.911048294733888e6*eta5)*S1 - 0.26859293613553986*(-8.029069605349488 + 888.7768796633982*eta1 - 16664.276483466252*eta2 + 128973.72291098491*eta3 - 462437.2690007375*eta4 + 639989.1197424605*eta5)*S2)*sqroot;}
return total;
}
function IMRPhenomXHM_Insp_Amp_21_iv3(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(chidiff1*eta5*(-2282.9983216879655 + 157.94791186394787*S1 + 16.379731479465033*S2) + chidiff1*delta*(21.935833431534224*eta1 - 460.7130131927895*eta2 + 1350.476411541137*eta3)*sqroot + delta*(5.390240326328237 + 69.01761987509603*eta1 - 568.0027716789259*eta2 + 2435.4098320959706*eta3 - 3914.3390484239667*eta4)*sqroot + chidiff1*delta*(29.731007410186827*eta1 - 372.09609843131386*eta2 + 1034.4897198648962*eta3)*S1*sqroot + delta*S1*(-7.1976397556450715*(0.7603360145475428 - 6.587249958654174*eta1 + 120.87934060776237*eta2 - 635.1835857158857*eta3 + 1109.0598539312573*eta4) - 0.0811847192323969*(7.951454648295709 + 517.4039644814231*eta1 - 9548.970156895082*eta2 + 52586.63520999897*eta3 - 93272.17990295641*eta4)*S1 - 0.28384547935698246*(-0.8870770459576875 + 180.0378964169756*eta1 - 2707.9572896559484*eta2 + 14158.178124971111*eta3 - 24507.800226675925*eta4)*S2)*sqroot);}
return total;
}
function IMRPhenomXHM_Insp_Amp_21_iv2(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
let chidiff2 = chidiff1 * chidiff1;
total = fabs(chidiff1*eta5*(-2898.9172078672705 + 580.9465034962822*S1 + 22.251142639924076*S2) + delta*(chidiff2*(-18.541685007214625*eta1 + 166.7427445020744*eta2 - 417.5186332459383*eta3) + chidiff1*(41.61457952037761*eta1 - 779.9151607638761*eta2 + 2308.6520892707795*eta3))*sqroot + delta*(11.414934585404561 + 30.883118528233638*eta1 - 260.9979123967537*eta2 + 1046.3187137392433*eta3 - 1556.9475493549746*eta4)*sqroot + delta*S1*(-10.809007068469844*(1.1408749895922659 - 18.140470190766937*eta1 + 368.25127088896744*eta2 - 3064.7291458207815*eta3 + 11501.848278358668*eta4 - 16075.676528787526*eta5) + 1.0088254664333147*(1.2322739396680107 - 192.2461213084741*eta1 + 4257.760834055382*eta2 - 35561.24587952242*eta3 + 130764.22485304279*eta4 - 177907.92440833704*eta5)*S1)*sqroot + delta*(chidiff1*(36.88578491943111*eta1 - 321.2569602623214*eta2 + 748.6659668096737*eta3)*S1 + chidiff1*(-95.42418611585117*eta1 + 1217.338674959742*eta2 - 3656.192371615541*eta3)*S2)*sqroot);}
return total;
}
function IMRPhenomXHM_Insp_Amp_21_iv1(pWF, InspAmpFlag) {
let total=0;
{let eta = pWF.eta;
let delta = pWF.delta;
let sqroot = sqrt(eta);
let S = pWF.chiPNHat;
let chidiff = pWF.dchi_half;
let eta1 = eta;
let eta2 = eta1 * eta1;
let eta3 = eta1 * eta2;
let eta4 = eta1 * eta3;
let eta5 = eta1 * eta4;
let S1 = S;
let S2 = S1 * S1;
let chidiff1 = chidiff;
total = fabs(chidiff1*eta5*(-3962.5020052272976 + 987.635855365408*S1 - 134.98527058315528*S2) + delta*(19.30531354642419 + 16.6640319856064*eta1 - 120.58166037019478*eta2 + 220.77233521626252*eta3)*sqroot + chidiff1*delta*(31.364509907424765*eta1 - 843.6414532232126*eta2 + 2638.3077554662905*eta3)*sqroot + chidiff1*delta*(32.374226994179054*eta1 - 202.86279451816662*eta2 + 347.1621871204769*eta3)*S1*sqroot + delta*S1*(-16.75726972301224*(1.1787350890261943 - 7.812073811917883*eta1 + 99.47071002831267*eta2 - 500.4821414428368*eta3 + 876.4704270866478*eta4) + 2.3439955698372663*(0.9373952326655807 + 7.176140122833879*eta1 - 279.6409723479635*eta2 + 2178.375177755584*eta3 - 4768.212511142035*eta4)*S1)*sqroot);}
return total;
}
function IMRPhenomXHM_SetHMWaveformVariables(ell, emm, wf, wf22, qnms, LALParams) {
wf.ell=ell;
wf.emm=emm;
wf.modeTag=ell*10+emm;
wf.ampNorm = wf22.ampNorm;
wf.fMECOlm = wf22.fMECO*emm*0.5;
wf.Ampzero = 0;
wf.AmpEMR = 0;
wf.RingdownAmpVeto=0;
switch(wf.modeTag){
case 21:{
wf.modeInt=0;
wf.MixingOn=0;
if(wf22.q == 1. && wf22.chi1L == wf22.chi2L){
wf.Ampzero = 1;
}
break;
}
case 33:{
wf.modeInt=1;
wf.MixingOn=0;
if(wf22.q == 1. && wf22.chi1L == wf22.chi2L){
wf.Ampzero = 1;
}
break;
}
case 44:{
wf.modeInt=3;
wf.MixingOn=0;
break;
}
}
wf.IMRPhenomXHMReleaseVersion = 122022;
wf.IMRPhenomXHMInspiralPhaseVersion = 122019;
wf.IMRPhenomXHMIntermediatePhaseVersion = 122019;
wf.IMRPhenomXHMRingdownPhaseVersion = 122019;
wf.IMRPhenomXHMInspiralAmpFitsVersion = 122018;
wf.IMRPhenomXHMIntermediateAmpFitsVersion = 122018;
wf.IMRPhenomXHMRingdownAmpFitsVersion = 122018;
wf.IMRPhenomXHMInspiralAmpVersion = 3;
wf.IMRPhenomXHMIntermediateAmpVersion = 2;
wf.MU1 = 0;
wf.MU2 = 0;
wf.MU3 = 0;
wf.NU0 = 0;
wf.NU4 = 0;
wf.ZETA1 = 0;
wf.ZETA2 = 0;
if(wf.modeTag==33){
wf.PNR_DEV_PARAMETER = wf22.delta * (wf22.PNR_DEV_PARAMETER);
{
wf.MU1 = 0;
wf.MU2 = 0;
wf.MU3 = 0;
wf.NU0 = 0;
wf.NU4 = 0;
wf.ZETA1 = 0;
wf.ZETA2 = 0;
}
}
wf.IMRPhenomXHMIntermediatePhaseFitsVersion = wf.IMRPhenomXHMIntermediatePhaseVersion;
{
wf.IMRPhenomXHMInspiralAmpFitsVersion = 122022;
wf.IMRPhenomXHMIntermediateAmpFitsVersion = 122022;
wf.IMRPhenomXHMRingdownAmpFitsVersion = 122022;
wf.IMRPhenomXHMInspiralAmpVersion = 123;
wf.IMRPhenomXHMIntermediateAmpVersion = 211112;
if (wf.modeTag == 21){
wf.IMRPhenomXHMIntermediateAmpVersion = 110102;
}
else ;
wf.nCollocPtsInspAmp = snprintf(NULL, 0, "", wf.IMRPhenomXHMInspiralAmpVersion);
wf.nCollocPtsInterAmp = snprintf(NULL, 0, "", wf.IMRPhenomXHMIntermediateAmpVersion);
}
{
wf.nCollocPtsInterPhase=5;
}
wf.etaEMR=0.05;
wf.chi_s = (wf22.chi1L + wf22.chi2L)*0.5;
wf.chi_a = (wf22.chi1L - wf22.chi2L)*0.5;
wf.fRING = (qnms.fring_lm[wf.modeInt](wf22.afinal))/wf22.Mfinal;
wf.fDAMP = (qnms.fdamp_lm[wf.modeInt](wf22.afinal))/wf22.Mfinal;
wf.timeshift =0;
wf.phaseshift=0;
let psi4tostrain=XLALSimIMRPhenomXPsi4ToStrain(wf22.eta, wf22.STotR, wf22.dchi);
wf.DeltaT= -2.*LAL_PI*(500+psi4tostrain);
wf.fAmpRDfalloff = 0.0;
}
function IMRPhenomXHM_Initialize_QNMs(qnms) {
qnms.fring_lm[0]=evaluate_QNMfit_fring21;
qnms.fring_lm[1]=evaluate_QNMfit_fring33;
qnms.fring_lm[2]=evaluate_QNMfit_fring32;
qnms.fring_lm[3]=evaluate_QNMfit_fring44;
qnms.fdamp_lm[0]=evaluate_QNMfit_fdamp21;
qnms.fdamp_lm[1]=evaluate_QNMfit_fdamp33;
qnms.fdamp_lm[2]=evaluate_QNMfit_fdamp32;
qnms.fdamp_lm[3]=evaluate_QNMfit_fdamp44;
}
function evaluate_QNMfit_fdamp44(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
let x6= x3*x3;
return_val = (0.014986847152355699 - 0.01722587715950451*finalDimlessSpin - 0.0016734788189065538*x2 + 0.0002837322846047305*x3 + 0.002510528746148588*x4 + 0.00031983835498725354*x5 + 0.000812185411753066*x6)/(1 - 1.1350205970682399*finalDimlessSpin - 0.0500827971270845*x2 + 0.13983808071522857*x4 + 0.051876225199833995*x6);
return return_val;
}
function evaluate_QNMfit_fdamp32(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
return_val = (0.014754148319335946 - 0.03445752346074498*finalDimlessSpin + 0.02168855041940869*x2 + 0.0014945908223317514*x3 - 0.0034761714223258693*x4)/(1 - 2.320722660848874*finalDimlessSpin + 1.5096146036915865*x2 - 0.18791187563554512*x4);
return return_val;
}
function evaluate_QNMfit_fdamp33(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
return_val = (0.014754148319335946 - 0.03124423610028678*finalDimlessSpin + 0.017192623913708124*x2 + 0.001034954865629645*x3 - 0.0015925124814622795*x4 - 0.0001414350555699256*x5)/(1 - 2.0963684630756894*finalDimlessSpin + 1.196809702382645*x2 - 0.09874113387889819*x4);
return return_val;
}
function evaluate_QNMfit_fdamp21(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
return_val = (2.0696914454467294 - 3.1358071947583093*finalDimlessSpin + 0.14456081596393977*x2 + 1.2194717985037946*x3 - 0.2947372598589144*x4 + 0.002943057145913646*x5)/(146.1779212636481 - 219.81790388304876*finalDimlessSpin + 17.7141194900164*x2 + 75.90115083917898*x3 - 18.975287709794745*x4);
return return_val;
}
function evaluate_QNMfit_fring44(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
let x6= x3*x3;
return_val = (0.1287821193485683 - 0.21224284094693793*finalDimlessSpin + 0.0710926778043916*x2 + 0.015487322972031054*x3 - 0.002795401084713644*x4 + 0.000045483523029172406*x5 + 0.00034775290179000503*x6)/(1 - 1.9931645124693607*finalDimlessSpin + 1.0593147376898773*x2 - 0.06378640753152783*x4);
return return_val;
}
function evaluate_QNMfit_fring32(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
let x6= x3*x3;
return_val = (0.09540436245212061 - 0.13628306966373951*finalDimlessSpin + 0.030099881830507727*x2 - 0.000673589757007597*x3 + 0.0118277880067919*x4 + 0.0020533816327907334*x5 - 0.0015206141948469621*x6)/(1 - 1.6531854335715193*finalDimlessSpin + 0.5634705514193629*x2 + 0.12256204148002939*x4 - 0.027297817699401976*x6);
return return_val;
}
function evaluate_QNMfit_fring33(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
let x6= x3*x3;
return_val = (0.09540436245212061 - 0.22799517865876945*finalDimlessSpin + 0.13402916709362475*x2 + 0.03343753057911253*x3 - 0.030848060170259615*x4 - 0.006756504382964637*x5 + 0.0027301732074159835*x6)/(1 - 2.7265947806178334*finalDimlessSpin + 2.144070539525238*x2 - 0.4706873667569393*x4 + 0.05321818246993958*x6);
return return_val;
}
function evaluate_QNMfit_fring21(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
return_val = (0.059471695665734674 - 0.07585416297991414*finalDimlessSpin + 0.021967909664591865*x2 - 0.0018964744613388146*x3 + 0.001164879406179587*x4 - 0.0003387374454044957*x5)/(1 - 1.4437415542456158*finalDimlessSpin + 0.49246920313191234*x2);
return return_val;
}
function IMRPhenomX_Amplitude_22(ff, powers_of_f, pAmp, pWF) {
let AmpPreFac = pWF.ampNorm / powers_of_f.seven_sixths;
if (!IMRPhenomX_StepFuncBool(ff, pAmp.fAmpMatchIN))
{
let AmpIns = AmpPreFac * IMRPhenomX_Inspiral_Amp_22_Ansatz(ff, powers_of_f, pWF, pAmp);
return AmpIns;
}
if (IMRPhenomX_StepFuncBool(ff, pAmp.fAmpRDMin))
{
let AmpMRD = AmpPreFac * IMRPhenomX_Ringdown_Amp_22_Ansatz(ff, pWF, pAmp);
return AmpMRD;
}
let AmpInt = AmpPreFac * IMRPhenomX_Intermediate_Amp_22_Ansatz(ff, powers_of_f, pWF, pAmp);
return AmpInt;
}
function IMRPhenomX_Intermediate_Amp_22_Ansatz(ff, powers_of_f, pWF, pAmp) {
let a0 = pAmp.delta0;
let a1 = pAmp.delta1;
let a2 = pAmp.delta2;
let a3 = pAmp.delta3;
let a4 = pAmp.delta4;
let ff7o6 = powers_of_f.seven_sixths;
let polynomial;
{polynomial = a0 + ff*(a1 + ff*(a2 + ff*(a3 + ff*a4)));}
return ff7o6 / polynomial;
}
function IMRPhenomX_Ringdown_Amp_22_Ansatz(ff, pWF, pAmp) {
let gammaR = pAmp.gammaR;
let gammaD13 = pAmp.gammaD13;
let gammaD2 = pAmp.gammaD2;
let dfr = ff - pWF.fRING;
let ampRD;
{ampRD = exp(- dfr * gammaR ) * (gammaD13) / (dfr*dfr + gammaD2);}
return ampRD;
}
function IMRPhenomX_Inspiral_Amp_22_Ansatz(Mf, powers_of_Mf, pWF, pAmp) {
let pnAmp;
{pnAmp = (
pAmp.pnInitial
+ powers_of_Mf.one_third * pAmp.pnOneThird
+ powers_of_Mf.two_thirds * pAmp.pnTwoThirds
+ Mf * pAmp.pnThreeThirds
+ Mf*(
+ powers_of_Mf.one_third * pAmp.pnFourThirds
+ powers_of_Mf.two_thirds * pAmp.pnFiveThirds
+ Mf * pAmp.pnSixThirds
+ Mf*(
+ powers_of_Mf.one_third * pAmp.rho1
+ powers_of_Mf.two_thirds * pAmp.rho2
+ Mf * pAmp.rho3
)
)
);}
return pnAmp;
}
function IMRPhenomXGetPhaseCoefficients(pWF, pPhase) {
let b, x;
let A;
let p;
let s;
let deltax;
let xmin;
let fi;
let gpoints4 = [0.0, 1.0/4.0, 3.0/4.0, 1.0];
let gpoints5 = [0.0, 1.0/2 - 1.0/(2*sqrt(2.0)), 1.0/2.0, 1.0/2 + 1.0/(2.0*sqrt(2.0)), 1.0];
let fIMmatch = 0.6 * (0.5 * pWF.fRING + pWF.fISCO);
let fINmatch = pWF.fMECO;
let deltaf = (fIMmatch - fINmatch) * 0.03;
pPhase.fPhaseMatchIN = fINmatch - 1.0*deltaf;
pPhase.fPhaseMatchIM = fIMmatch + 0.5*deltaf;
pPhase.fPhaseInsMin = 0.0026;
pPhase.fPhaseInsMax = 1.020 * pWF.fMECO;
pPhase.fPhaseRDMin = fIMmatch;
pPhase.fPhaseRDMax = pWF.fRING + 1.25*pWF.fDAMP;
pPhase.phiNorm = -(3.0 * powers_of_lalpi.m_five_thirds) / (128.0);
let chi1L = pWF.chi1L;
let chi2L = pWF.chi2L;
let chi1L2L = chi1L * chi2L;
let chi1L2 = pWF.chi1L * pWF.chi1L;
let chi1L3 = pWF.chi1L * chi1L2;
let chi2L2 = pWF.chi2L * pWF.chi2L;
let chi2L3 = pWF.chi2L * chi2L2;
let eta = pWF.eta;
let eta2 = eta*eta;
let eta3 = eta*eta2;
let delta = pWF.delta;
pPhase.a0 = 0.0;
pPhase.a1 = 0.0;
pPhase.a2 = 0.0;
pPhase.a3 = 0.0;
pPhase.a4 = 0.0;
pPhase.b0 = 0.0;
pPhase.b1 = 0.0;
pPhase.b2 = 0.0;
pPhase.b3 = 0.0;
pPhase.b4 = 0.0;
pPhase.c0 = 0.0;
pPhase.c1 = 0.0;
pPhase.c2 = 0.0;
pPhase.c4 = 0.0;
pPhase.cL = 0.0;
pPhase.sigma1 = 0.0;
pPhase.sigma2 = 0.0;
pPhase.sigma3 = 0.0;
pPhase.sigma4 = 0.0;
pPhase.sigma5 = 0.0;
deltax = pPhase.fPhaseRDMax - pPhase.fPhaseRDMin;
xmin = pPhase.fPhaseRDMin;
let i;
let phaseRD;
for(i = 0; i < 5; i++)
{
pPhase.CollocationPointsPhaseRD[i] = gpoints5[i] * deltax + xmin;
}
pPhase.CollocationPointsPhaseRD[3] = pWF.fRING;
{pPhase.NCollocationPointsRD = 5;}
let RDv4 = IMRPhenomX_Ringdown_Phase_22_v4(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXRingdownPhaseVersion);
pPhase.CollocationValuesPhaseRD[0] = IMRPhenomX_Ringdown_Phase_22_d12(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXRingdownPhaseVersion);
pPhase.CollocationValuesPhaseRD[1] = IMRPhenomX_Ringdown_Phase_22_d24(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXRingdownPhaseVersion);
pPhase.CollocationValuesPhaseRD[2] = IMRPhenomX_Ringdown_Phase_22_d34( pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXRingdownPhaseVersion);
pPhase.CollocationValuesPhaseRD[3] = RDv4;
pPhase.CollocationValuesPhaseRD[4] = IMRPhenomX_Ringdown_Phase_22_d54(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXRingdownPhaseVersion);
pPhase.CollocationValuesPhaseRD[4] = pPhase.CollocationValuesPhaseRD[4] + pPhase.CollocationValuesPhaseRD[3];
pPhase.CollocationValuesPhaseRD[2] = pPhase.CollocationValuesPhaseRD[2] + pPhase.CollocationValuesPhaseRD[3];
pPhase.CollocationValuesPhaseRD[1] = pPhase.CollocationValuesPhaseRD[1] + pPhase.CollocationValuesPhaseRD[3];
pPhase.CollocationValuesPhaseRD[0] = pPhase.CollocationValuesPhaseRD[0] + pPhase.CollocationValuesPhaseRD[1];
phaseRD = pPhase.CollocationValuesPhaseRD[0];
p = gsl_permutation_alloc(pPhase.NCollocationPointsRD);
b = gsl_vector_alloc(pPhase.NCollocationPointsRD);
x = gsl_vector_alloc(pPhase.NCollocationPointsRD);
A = gsl_matrix_alloc(pPhase.NCollocationPointsRD,pPhase.NCollocationPointsRD);
gsl_vector_set(b,0,pPhase.CollocationValuesPhaseRD[0]);
gsl_vector_set(b,1,pPhase.CollocationValuesPhaseRD[1]);
gsl_vector_set(b,2,pPhase.CollocationValuesPhaseRD[2]);
gsl_vector_set(b,3,pPhase.CollocationValuesPhaseRD[3]);
gsl_vector_set(b,4,pPhase.CollocationValuesPhaseRD[4]);
let ff, invff, ff0, ff1, ff2, ff3, ff4;
ff = pPhase.CollocationPointsPhaseRD[0];
invff = 1.0 / ff;
ff1 = cbrt(invff);
ff2 = invff * invff;
ff3 = ff2 * ff2;
ff4 = -(pWF.dphase0) / (pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,0,0,1.0);
gsl_matrix_set(A,0,1,ff1);
gsl_matrix_set(A,0,2,ff2);
gsl_matrix_set(A,0,3,ff3);
gsl_matrix_set(A,0,4,ff4);
ff = pPhase.CollocationPointsPhaseRD[1];
invff = 1.0 / ff;
ff1 = cbrt(invff);
ff2 = invff * invff;
ff3 = ff2 * ff2;
ff4 = -(pWF.dphase0) / (pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,1,0,1.0);
gsl_matrix_set(A,1,1,ff1);
gsl_matrix_set(A,1,2,ff2);
gsl_matrix_set(A,1,3,ff3);
gsl_matrix_set(A,1,4,ff4);
ff = pPhase.CollocationPointsPhaseRD[2];
invff = 1.0 / ff;
ff1 = cbrt(invff);
ff2 = invff * invff;
ff3 = ff2 * ff2;
ff4 = -(pWF.dphase0) / (pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,2,0,1.0);
gsl_matrix_set(A,2,1,ff1);
gsl_matrix_set(A,2,2,ff2);
gsl_matrix_set(A,2,3,ff3);
gsl_matrix_set(A,2,4,ff4);
ff = pPhase.CollocationPointsPhaseRD[3];
invff = 1.0 / ff;
ff1 = cbrt(invff);
ff2 = invff * invff;
ff3 = ff2 * ff2;
ff4 = -(pWF.dphase0) / (pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,3,0,1.0);
gsl_matrix_set(A,3,1,ff1);
gsl_matrix_set(A,3,2,ff2);
gsl_matrix_set(A,3,3,ff3);
gsl_matrix_set(A,3,4,ff4);
ff = pPhase.CollocationPointsPhaseRD[4];
invff = 1.0 / ff;
ff1 = cbrt(invff);
ff2 = invff * invff;
ff3 = ff2 * ff2;
ff4 = -(pWF.dphase0) / (pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,4,0,1.0);
gsl_matrix_set(A,4,1,ff1);
gsl_matrix_set(A,4,2,ff2);
gsl_matrix_set(A,4,3,ff3);
gsl_matrix_set(A,4,4,ff4);
gsl_linalg_LU_decomp(A,p,s);
gsl_linalg_LU_solve(A,p,b,x);
pPhase.c0 = gsl_vector_get(x,0);
pPhase.c1 = gsl_vector_get(x,1);
pPhase.c2 = gsl_vector_get(x,2);
pPhase.c4 = gsl_vector_get(x,3);
pPhase.cRD = gsl_vector_get(x,4);
pPhase.cL = -(pWF.dphase0 * pPhase.cRD);
pPhase.cL = pPhase.cL + ( pWF.PNR_DEV_PARAMETER * pWF.NU4 );
deltax = pPhase.fPhaseInsMax - pPhase.fPhaseInsMin;
xmin = pPhase.fPhaseInsMin;
{
pPhase.NCollocationPointsPhaseIns = 4;}
p = gsl_permutation_alloc(pPhase.NCollocationPointsPhaseIns);
b = gsl_vector_alloc(pPhase.NCollocationPointsPhaseIns);
x = gsl_vector_alloc(pPhase.NCollocationPointsPhaseIns);
A = gsl_matrix_alloc(pPhase.NCollocationPointsPhaseIns,pPhase.NCollocationPointsPhaseIns);
{
for(i = 0; i < pPhase.NCollocationPointsPhaseIns; i++)
{
fi = gpoints4[i] * deltax + xmin;
pPhase.CollocationPointsPhaseIns[i] = fi;
}
pPhase.CollocationValuesPhaseIns[0] = IMRPhenomX_Inspiral_Phase_22_d13(pWF.eta,pWF.chiPNHat,pWF.dchi,pWF.delta,pWF.IMRPhenomXInspiralPhaseVersion);
pPhase.CollocationValuesPhaseIns[1] = IMRPhenomX_Inspiral_Phase_22_d23(pWF.eta,pWF.chiPNHat,pWF.dchi,pWF.delta,pWF.IMRPhenomXInspiralPhaseVersion);
pPhase.CollocationValuesPhaseIns[2] = IMRPhenomX_Inspiral_Phase_22_v3( pWF.eta,pWF.chiPNHat,pWF.dchi,pWF.delta,pWF.IMRPhenomXInspiralPhaseVersion);
pPhase.CollocationValuesPhaseIns[3] = IMRPhenomX_Inspiral_Phase_22_d43(pWF.eta,pWF.chiPNHat,pWF.dchi,pWF.delta,pWF.IMRPhenomXInspiralPhaseVersion);
pPhase.CollocationValuesPhaseIns[0] = pPhase.CollocationValuesPhaseIns[0] + pPhase.CollocationValuesPhaseIns[2];
pPhase.CollocationValuesPhaseIns[1] = pPhase.CollocationValuesPhaseIns[1] + pPhase.CollocationValuesPhaseIns[2];
pPhase.CollocationValuesPhaseIns[3] = pPhase.CollocationValuesPhaseIns[3] + pPhase.CollocationValuesPhaseIns[2];
gsl_vector_set(b,0,pPhase.CollocationValuesPhaseIns[0]);
gsl_vector_set(b,1,pPhase.CollocationValuesPhaseIns[1]);
gsl_vector_set(b,2,pPhase.CollocationValuesPhaseIns[2]);
gsl_vector_set(b,3,pPhase.CollocationValuesPhaseIns[3]);
ff = pPhase.CollocationPointsPhaseIns[0];
ff1 = cbrt(ff);
ff2 = ff1 * ff1;
ff3 = ff;
ff0 = 1.0;
gsl_matrix_set(A,0,0,1.0);
gsl_matrix_set(A,0,1,ff1);
gsl_matrix_set(A,0,2,ff2);
gsl_matrix_set(A,0,3,ff3);
ff = pPhase.CollocationPointsPhaseIns[1];
ff1 = cbrt(ff);
ff2 = ff1 * ff1;
ff3 = ff;
ff0 = 1.0;
gsl_matrix_set(A,1,0,1.0);
gsl_matrix_set(A,1,1,ff1);
gsl_matrix_set(A,1,2,ff2);
gsl_matrix_set(A,1,3,ff3);
ff = pPhase.CollocationPointsPhaseIns[2];
ff1 = cbrt(ff);
ff2 = ff1 * ff1;
ff3 = ff;
ff0 = 1.0;
gsl_matrix_set(A,2,0,1.0);
gsl_matrix_set(A,2,1,ff1);
gsl_matrix_set(A,2,2,ff2);
gsl_matrix_set(A,2,3,ff3);
ff = pPhase.CollocationPointsPhaseIns[3];
ff1 = cbrt(ff);
ff2 = ff1 * ff1;
ff3 = ff;
ff0 = 1.0;
gsl_matrix_set(A,3,0,1.0);
gsl_matrix_set(A,3,1,ff1);
gsl_matrix_set(A,3,2,ff2);
gsl_matrix_set(A,3,3,ff3);
gsl_linalg_LU_decomp(A,p,s);
gsl_linalg_LU_solve(A,p,b,x);
pPhase.a0 = gsl_vector_get(x,0);
pPhase.a1 = gsl_vector_get(x,1);
pPhase.a2 = gsl_vector_get(x,2);
pPhase.a3 = gsl_vector_get(x,3);
pPhase.a4 = 0.0;
}
pPhase.sigma1 = (-5.0/3.0) * pPhase.a0;
pPhase.sigma2 = (-5.0/4.0) * pPhase.a1;
pPhase.sigma3 = (-5.0/5.0) * pPhase.a2;
pPhase.sigma4 = (-5.0/6.0) * pPhase.a3;
pPhase.sigma5 = (-5.0/7.0) * pPhase.a4;
pPhase.dphi0 = 0.0;
pPhase.dphi1 = 0.0;
pPhase.dphi2 = 0.0;
pPhase.dphi3 = 0.0;
pPhase.dphi4 = 0.0;
pPhase.dphi5 = 0.0;
pPhase.dphi6 = 0.0;
pPhase.dphi7 = 0.0;
pPhase.dphi8 = 0.0;
pPhase.dphi9 = 0.0;
pPhase.dphi6L = 0.0;
pPhase.dphi8L = 0.0;
pPhase.dphi9L = 0.0;
pPhase.phi0 = 0.0;
pPhase.phi1 = 0.0;
pPhase.phi2 = 0.0;
pPhase.phi3 = 0.0;
pPhase.phi4 = 0.0;
pPhase.phi5 = 0.0;
pPhase.phi6 = 0.0;
pPhase.phi7 = 0.0;
pPhase.phi8 = 0.0;
pPhase.phi9 = 0.0;
pPhase.phi5L = 0.0;
pPhase.phi6L = 0.0;
pPhase.phi8L = 0.0;
pPhase.phi9L = 0.0;
let phi0S = 0.0, phi2S = 0.0;
let phi0NS = 0.0, phi1NS = 0.0, phi2NS = 0.0;
let phi3NS = 0.0, phi3S = 0.0, phi4NS = 0.0, phi4S = 0.0, phi5NS = 0.0, phi5S = 0.0;
let phi5LNS = 0.0, phi5LS = 0.0, phi6NS = 0.0, phi6S = 0.0, phi6LNS = 0.0, phi6LS = 0.0;
let phi7NS = 0.0, phi7S = 0.0, phi8NS = 0.0, phi8S = 0.0, phi8LNS = 0.0;
let phi8LS = 0.0, phi9NS = 0.0, phi9S = 0.0, phi9LNS = 0.0, phi9LS = 0.0;
phi0NS = 1.0;
phi1NS = 0.0;
phi2NS = (3715/756. + (55*eta)/9.) * powers_of_lalpi.two_thirds;
phi3NS = -16.0 * powers_of_lalpi.two;
phi3S = ( (113*(chi1L + chi2L + chi1L*delta - chi2L*delta) - 76*(chi1L + chi2L)*eta)/6. ) * powers_of_lalpi.itself;
phi4NS = ( 15293365/508032. + (27145*eta)/504. + (3085*eta2)/72. ) * powers_of_lalpi.four_thirds;
phi4S = ( (-5*(81*chi1L2*(1 + delta - 2*eta) + 316*chi1L2L*eta - 81*chi2L2*(-1 + delta + 2*eta)))/16. ) * powers_of_lalpi.four_thirds;
phi5NS = 0.0;
phi5S = 0.0;
phi5LNS = ( (5*(46374 - 6552*eta)*LAL_PI)/4536. ) * powers_of_lalpi.five_thirds;
phi5LS = ( (-732985*(chi1L + chi2L + chi1L*delta - chi2L*delta) - 560*(-1213*(chi1L + chi2L)
+ 63*(chi1L - chi2L)*delta)*eta + 85680*(chi1L + chi2L)*eta2)/4536. ) * powers_of_lalpi.five_thirds;
phi6NS = ( 11583231236531/4.69421568e9 - (5*eta*(3147553127 + 588*eta*(-45633 + 102260*eta)))/3.048192e6 - (6848*LAL_GAMMA)/21.
- (640*powers_of_lalpi.two)/3. + (2255*eta*powers_of_lalpi.two)/12. - (13696*log(2))/21. - (6848*powers_of_lalpi.log)/63. ) * powers_of_lalpi.two;
phi6S = ( (5*(227*(chi1L + chi2L + chi1L*delta - chi2L*delta) - 156*(chi1L + chi2L)*eta)*LAL_PI)/3. ) * powers_of_lalpi.two;
phi6S += ( (5*(20*chi1L2L*eta*(11763 + 12488*eta) + 7*chi2L2*(-15103*(-1 + delta) + 2*(-21683 + 6580*delta)*eta - 9808*eta2) -
7*chi1L2*(-15103*(1 + delta) + 2*(21683 + 6580*delta)*eta + 9808*eta2)))/4032. ) * powers_of_lalpi.two;
phi6LNS = (-6848/63.) * powers_of_lalpi.two;
phi6LS = 0.0;
phi7NS = ( (5*(15419335 + 168*(75703 - 29618*eta)*eta)*LAL_PI)/254016. ) * powers_of_lalpi.seven_thirds;
phi7S = ( (5*(-5030016755*(chi1L + chi2L + chi1L*delta - chi2L*delta) + 4*(2113331119*(chi1L + chi2L) + 675484362*(chi1L - chi2L)*delta)*eta - 1008*(208433*(chi1L + chi2L) + 25011*(chi1L - chi2L)*delta)*eta2 + 90514368*(chi1L + chi2L)*eta3))/6.096384e6 ) * powers_of_lalpi.seven_thirds;
phi7S += ( -5*(57*chi1L2*(1 + delta - 2*eta) + 220*chi1L2L*eta - 57*chi2L2*(-1 + delta + 2*eta))*LAL_PI ) * powers_of_lalpi.seven_thirds;
phi7S += ( (14585*(-(chi2L3*(-1 + delta)) + chi1L3*(1 + delta)) - 5*(chi2L3*(8819 - 2985*delta) + 8439*chi1L*chi2L2*(-1 + delta) - 8439*chi1L2*chi2L*(1 + delta) + chi1L3*(8819 + 2985*delta))*eta + 40*(chi1L + chi2L)*(17*chi1L2 - 14*chi1L2L + 17*chi2L2)*eta2)/48. ) * powers_of_lalpi.seven_thirds;
phi8NS = 0.0;
phi8S = ( (-5*(1263141*(chi1L + chi2L + chi1L*delta - chi2L*delta) - 2*(794075*(chi1L + chi2L) + 178533*(chi1L - chi2L)*delta)*eta + 94344*(chi1L + chi2L)*eta2)*LAL_PI*(-1 + powers_of_lalpi.log))/9072. ) * powers_of_lalpi.eight_thirds;
phi8LNS = 0.0;
phi8LS = ((-5*(1263141*(chi1L + chi2L + chi1L*delta - chi2L*delta) - 2*(794075*(chi1L + chi2L) + 178533*(chi1L - chi2L)*delta)*eta
+ 94344*(chi1L + chi2L)*eta2)*LAL_PI)/9072.) * powers_of_lalpi.eight_thirds;
phi9NS = 0.0;
phi9S = 0.0;
phi9LNS = 0.0;
phi9LS = 0.0;
pPhase.phi0 = phi0NS;
pPhase.phi1 = phi1NS;
pPhase.phi2 = phi2NS;
pPhase.phi3 = phi3NS + phi3S;
pPhase.phi4 = phi4NS + phi4S;
pPhase.phi5 = phi5NS + phi5S;
pPhase.phi5L = phi5LNS + phi5LS;
pPhase.phi6 = phi6NS + phi6S;
pPhase.phi6L = phi6LNS + phi6LS;
pPhase.phi7 = phi7NS + phi7S;
pPhase.phi8 = phi8NS + phi8S;
pPhase.phi8L = phi8LNS + phi8LS;
pPhase.phi9 = phi9NS + phi9S;
pPhase.phi9L = phi9LNS + phi9LS;
pPhase.dphi0 = pPhase.phi0;
pPhase.dphi1 = 4.0 / 5.0 * pPhase.phi1;
pPhase.dphi2 = 3.0 / 5.0 * pPhase.phi2;
pPhase.dphi3 = 2.0 / 5.0 * pPhase.phi3;
pPhase.dphi4 = 1.0 / 5.0 * pPhase.phi4;
pPhase.dphi5 = -3.0 / 5.0 * pPhase.phi5L;
pPhase.dphi6 = -1.0 / 5.0 * pPhase.phi6 - 3.0 / 5.0 * pPhase.phi6L;
pPhase.dphi6L = -1.0 / 5.0 * pPhase.phi6L;
pPhase.dphi7 = -2.0 / 5.0 * pPhase.phi7;
pPhase.dphi8 = -3.0 / 5.0 * pPhase.phi8 - 3.0 / 5.0 * pPhase.phi8L;
pPhase.dphi8L = -3.0 / 5.0 * pPhase.phi8L;
pPhase.dphi9 = -4.0 / 5.0 * pPhase.phi9 - 3.0 / 5.0 * pPhase.phi9L;
pPhase.dphi9L = -3.0 / 5.0 * pPhase.phi9L;
let powers_of_fmatchIN = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_fmatchIN,pPhase.fPhaseMatchIN);
let phaseIN;
phaseIN = pPhase.dphi0;
phaseIN += pPhase.dphi1 * powers_of_fmatchIN.one_third;
phaseIN += pPhase.dphi2 * powers_of_fmatchIN.two_thirds;
phaseIN += pPhase.dphi3 * powers_of_fmatchIN.itself;
phaseIN += pPhase.dphi4 * powers_of_fmatchIN.four_thirds;
phaseIN += pPhase.dphi5 * powers_of_fmatchIN.five_thirds;
phaseIN += pPhase.dphi6 * powers_of_fmatchIN.two;
phaseIN += pPhase.dphi6L * powers_of_fmatchIN.two * powers_of_fmatchIN.log;
phaseIN += pPhase.dphi7 * powers_of_fmatchIN.seven_thirds;
phaseIN += pPhase.dphi8 * powers_of_fmatchIN.eight_thirds;
phaseIN += pPhase.dphi8L * powers_of_fmatchIN.eight_thirds * powers_of_fmatchIN.log;
phaseIN += pPhase.dphi9 * powers_of_fmatchIN.three;
phaseIN += pPhase.dphi9L * powers_of_fmatchIN.three * powers_of_fmatchIN.log;
phaseIN += ( pPhase.a0 * powers_of_fmatchIN.eight_thirds
+ pPhase.a1 * powers_of_fmatchIN.three
+ pPhase.a2 * powers_of_fmatchIN.eight_thirds * powers_of_fmatchIN.two_thirds
+ pPhase.a3 * powers_of_fmatchIN.eight_thirds * powers_of_fmatchIN.itself
+ pPhase.a4 * powers_of_fmatchIN.eight_thirds * powers_of_fmatchIN.four_thirds
);
phaseIN = phaseIN * powers_of_fmatchIN.m_eight_thirds * pWF.dphase0;
deltax = pPhase.fPhaseMatchIM - pPhase.fPhaseMatchIN;
xmin = pPhase.fPhaseMatchIN;
{pPhase.NCollocationPointsInt = 5;}
p = gsl_permutation_alloc(pPhase.NCollocationPointsInt);
b = gsl_vector_alloc(pPhase.NCollocationPointsInt);
x = gsl_vector_alloc(pPhase.NCollocationPointsInt);
A = gsl_matrix_alloc(pPhase.NCollocationPointsInt,pPhase.NCollocationPointsInt);
{
for(i = 0; i < 5; i++)
{
fi = gpoints5[i] * deltax + xmin;
pPhase.CollocationPointsPhaseInt[i] = fi;
}
pPhase.CollocationValuesPhaseInt[0] = phaseIN;
pPhase.CollocationValuesPhaseInt[4] = phaseRD;
let v2IMmRDv4 = IMRPhenomX_Intermediate_Phase_22_v2mRDv4(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXIntermediatePhaseVersion);
let v3IMmRDv4 = IMRPhenomX_Intermediate_Phase_22_v3mRDv4(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXIntermediatePhaseVersion);
let v2IM = IMRPhenomX_Intermediate_Phase_22_v2(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXIntermediatePhaseVersion);
pPhase.CollocationValuesPhaseInt[1] = 0.75*(v2IMmRDv4 + RDv4) + 0.25*v2IM;
pPhase.CollocationValuesPhaseInt[2] = v3IMmRDv4 + RDv4;
pPhase.CollocationValuesPhaseInt[3] = IMRPhenomX_Intermediate_Phase_22_d43(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXIntermediatePhaseVersion);
pPhase.CollocationValuesPhaseInt[3] = pPhase.CollocationValuesPhaseInt[3] + pPhase.CollocationValuesPhaseInt[2];
ff = pPhase.CollocationPointsPhaseInt[0];
ff1 = pWF.fRING / ff;
ff2 = ff1 * ff1;
ff3 = ff1 * ff2;
ff4 = ff2 * ff2;
ff0 = (4.0 * pPhase.cL) / ((2.0*pWF.fDAMP)*(2.0*pWF.fDAMP) + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,0,0,1.0);
gsl_matrix_set(A,0,1,ff1);
gsl_matrix_set(A,0,2,ff2);
gsl_matrix_set(A,0,3,ff3);
gsl_matrix_set(A,0,4,ff4);
gsl_vector_set(b,0,pPhase.CollocationValuesPhaseInt[0] - ff0);
ff = pPhase.CollocationPointsPhaseInt[1];
ff1 = pWF.fRING / ff;
ff2 = ff1 * ff1;
ff3 = ff1 * ff2;
ff4 = ff2 * ff2;
ff0 = (4 * pPhase.cL) / (4.0*pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,1,0,1.0);
gsl_matrix_set(A,1,1,ff1);
gsl_matrix_set(A,1,2,ff2);
gsl_matrix_set(A,1,3,ff3);
gsl_matrix_set(A,1,4,ff4);
gsl_vector_set(b,1,pPhase.CollocationValuesPhaseInt[1] - ff0);
ff = pPhase.CollocationPointsPhaseInt[2];
ff1 = pWF.fRING / ff;
ff2 = ff1 * ff1;
ff3 = ff1 * ff2;
ff4 = ff2 * ff2;
ff0 = (4 * pPhase.cL) / (4.0*pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,2,0,1.0);
gsl_matrix_set(A,2,1,ff1);
gsl_matrix_set(A,2,2,ff2);
gsl_matrix_set(A,2,3,ff3);
gsl_matrix_set(A,2,4,ff4);
gsl_vector_set(b,2,pPhase.CollocationValuesPhaseInt[2] - ff0);
ff = pPhase.CollocationPointsPhaseInt[3];
ff1 = pWF.fRING / ff;
ff2 = ff1 * ff1;
ff3 = ff1 * ff2;
ff4 = ff2 * ff2;
ff0 = (4 * pPhase.cL) / (4.0*pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,3,0,1.0);
gsl_matrix_set(A,3,1,ff1);
gsl_matrix_set(A,3,2,ff2);
gsl_matrix_set(A,3,3,ff3);
gsl_matrix_set(A,3,4,ff4);
gsl_vector_set(b,3,pPhase.CollocationValuesPhaseInt[3] - ff0);
ff = pPhase.CollocationPointsPhaseInt[4];
ff1 = pWF.fRING / ff;
ff2 = ff1 * ff1;
ff3 = ff1 * ff2;
ff4 = ff2 * ff2;
ff0 = (4 * pPhase.cL) / (4.0*pWF.fDAMP*pWF.fDAMP + (ff - pWF.fRING)*(ff - pWF.fRING));
gsl_matrix_set(A,4,0,1.0);
gsl_matrix_set(A,4,1,ff1);
gsl_matrix_set(A,4,2,ff2);
gsl_matrix_set(A,4,3,ff3);
gsl_matrix_set(A,4,4,ff4);
gsl_vector_set(b,4,pPhase.CollocationValuesPhaseInt[4] - ff0);
gsl_linalg_LU_decomp(A,p,s);
gsl_linalg_LU_solve(A,p,b,x);
pPhase.b0 = gsl_vector_get(x,0);
pPhase.b1 = gsl_vector_get(x,1) * pWF.fRING;
pPhase.b2 = gsl_vector_get(x,2) * pWF.fRING * pWF.fRING;
pPhase.b3 = gsl_vector_get(x,3) * pWF.fRING * pWF.fRING * pWF.fRING;
pPhase.b4 = gsl_vector_get(x,4) * pWF.fRING * pWF.fRING * pWF.fRING * pWF.fRING;
}
let nonGR_dc1 = 0;
let nonGR_dc2 = 0;
let nonGR_dc4 = 0;
let nonGR_dcl = 0;
let nonGR_db1 = 0;
let nonGR_db2 = 0;
let nonGR_db3 = 0;
let nonGR_db4 = 0;
let dchi_minus2 = 0;
let dchi_minus1 = 0;
let dchi0 = 0;
let dchi1 = 0;
let dchi2 = 0;
let dchi3 = 0;
let dchi4 = 0;
let dchi5 = 0;
let dchi5L = 0;
let dchi6 = 0;
let dchi6L = 0;
let dchi7 = 0;
let dchi8 = 0.0;
let dchi8L = 0.0;
let dchi9 = 0.0;
let dchi9L = 0.0;
pPhase.cLGR = pPhase.cL;
pPhase.c1 *= (1.0 + nonGR_dc1);
pPhase.c2 *= (1.0 + nonGR_dc2);
pPhase.c4 *= (1.0 + nonGR_dc4);
pPhase.cL *= (1.0 + nonGR_dcl);
pPhase.c4ov3 = pPhase.c4 / 3.0;
pPhase.cLovfda = pPhase.cL / pWF.fDAMP;
pPhase.b1 = pPhase.b1 + ( pWF.PNR_DEV_PARAMETER * pWF.ZETA2 );
pPhase.b4 = pPhase.b4 + ( pWF.PNR_DEV_PARAMETER * pWF.ZETA1 );
{
pPhase.b1 *= (1.0 + nonGR_db1);
pPhase.b2 *= (1.0 + nonGR_db2);
pPhase.b3 *= (1.0 + nonGR_db3);
pPhase.b4 *= (1.0 + nonGR_db4);
}
pPhase.phi_minus2 = 0.0;
pPhase.dphi_minus2 = 0.0;
pPhase.phi_minus1 = 0.0;
pPhase.dphi_minus1 = 0.0;
{
pPhase.phi_minus2 = dchi_minus2 / powers_of_lalpi.two_thirds;
pPhase.phi_minus1 = dchi_minus1 / powers_of_lalpi.one_third;
pPhase.phi0 = phi0NS*(1.0 + dchi0) + phi0S;
pPhase.phi1 = dchi1 * powers_of_lalpi.one_third;
pPhase.phi2 = phi2NS*(1.0 + dchi2) + phi2S;
pPhase.phi3 = phi3NS*(1.0 + dchi3)+ phi3S;
pPhase.phi4 = phi4NS*(1.0 + dchi4) + phi4S;
pPhase.phi5 = phi5NS*(1.0 + dchi5) + phi5S;
pPhase.phi5L = phi5LNS*(1.0 + dchi5L) + phi5LS;
pPhase.phi6 = phi6NS*(1.0 + dchi6) + phi6S;
pPhase.phi6L = phi6LNS*(1.0 + dchi6L) + phi6LS;
pPhase.phi7 = phi7NS*(1.0 + dchi7) + phi7S;
pPhase.phi8 = phi8NS*(1.0 + dchi8) + phi8S;
pPhase.phi8L = phi8LNS*(1.0 + dchi8L) + phi8LS;
pPhase.phi9 = phi9NS*(1.0 + dchi9) + phi9S;
pPhase.phi9L = phi9LNS*(1.0 + dchi9L) + phi9LS;
}
pPhase.dphi_minus2 = +(7.0 / 5.0) * pPhase.phi_minus2;
pPhase.dphi_minus1 = +(6.0 / 5.0) * pPhase.phi_minus1;
pPhase.dphi0 = +(5.0 / 5.0) * pPhase.phi0;
pPhase.dphi1 = +(4.0 / 5.0) * pPhase.phi1;
pPhase.dphi2 = +(3.0 / 5.0) * pPhase.phi2;
pPhase.dphi3 = +(2.0 / 5.0) * pPhase.phi3;
pPhase.dphi4 = +(1.0 / 5.0) * pPhase.phi4;
pPhase.dphi5 = -(3.0 / 5.0) * pPhase.phi5L;
pPhase.dphi6 = -(1.0 / 5.0) * pPhase.phi6 - (3.0 / 5.0) * pPhase.phi6L;
pPhase.dphi6L = -(1.0 / 5.0) * pPhase.phi6L;
pPhase.dphi7 = -(2.0 / 5.0) * pPhase.phi7;
pPhase.dphi8 = -(3.0 / 5.0) * pPhase.phi8 - (3.0 / 5.0) * pPhase.phi8L;
pPhase.dphi8L = -(3.0 / 5.0) * pPhase.phi8L;
pPhase.dphi9 = -(4.0 / 5.0) * pPhase.phi9 - (3.0 / 5.0) * pPhase.phi9L;
pPhase.dphi9L = -(3.0 / 5.0) * pPhase.phi9L;
pPhase.C1Int = 0;
pPhase.C2Int = 0;
pPhase.C1MRD = 0;
pPhase.C2MRD = 0;
return XLAL_SUCCESS;
}
function IMRPhenomX_Intermediate_Phase_22_d43(eta, S, dchi, delta, IntPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let eta4 = eta3*eta;
let S2 = S*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (0.4248820426833804 - 906.746595921514*eta - 282820.39946006844*eta2 - 967049.2793750163*eta3 + 670077.5414916876*eta4)/(1. + 1670.9440812294847*eta + 19783.077247023448*eta2);
eqSpin = (S*(0.22814271667259703 + 1.1366593671801855*S + eta3*(3499.432393555856 - 877.8811492839261*S - 4974.189172654984*S2) + eta*(12.840649528989287 - 61.17248283184154*S2) + 0.4818323187946999*S2 + eta2*(-711.8532052499075 + 269.9234918621958*S + 941.6974723887743*S2) + eta4*(-4939.642457025497 - 227.7672020783411*S + 8745.201037897836*S2)))/(-1.2442293719740283 + 1.*S);
uneqSpin = dchi*delta*(-514.8494071830514 + 1493.3851099678195*eta)*eta3;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Intermediate_Phase_22_v2(eta, S, dchi, delta, IntPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let S2 = S*S;
let S3 = S2*S;
let S4 = S3*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (-82.54500000000004 - 5.58197349185435e6*eta - 3.5225742421184325e8*eta2 + 1.4667258334378073e9*eta3)/(1. + 66757.12830903867*eta + 5.385164380400193e6*eta2 + 2.5176585751772933e6*eta3);
eqSpin = (S*(19.416719811164853 - 36.066611959079935*S - 0.8612656616290079*S2 + eta2*(170.97203068800542 - 107.41099349364234*S - 647.8103976942541*S3) + 5.95010003393006*S3 + eta3*(-1365.1499998427248 + 1152.425940764218*S + 415.7134909564443*S2 + 1897.5444343138167*S3 - 866.283566780576*S4) + 4.984750041013893*S4 + eta*(207.69898051583655 - 132.88417400679026*S - 17.671713040498304*S2 + 29.071788188638315*S3 + 37.462217031512786*S4)))/(-1.1492259468169692 + 1.*S);
uneqSpin = dchi*delta*eta3*(7343.130973149263 - 20486.813161100774*eta + 515.9898508588834*S);}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Intermediate_Phase_22_v3mRDv4(eta, S, dchi, delta, IntPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let eta6 = eta3*eta3;
let S2 = S*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (eta*(-5.126358906504587 - 227.46830225846668*eta + 688.3609087244353*eta2 - 751.4184178636324*eta3))/(-0.004551938711031158 - 0.7811680872741462*eta + 1.*eta2);
eqSpin = (S*(0.1549280856660919 - 0.9539250460041732*S - 539.4071941841604*eta2*S + eta*(73.79645135116367 - 8.13494176717772*S2) - 2.84311102369862*S2 + eta3*(-936.3740515136005 + 1862.9097047992134*S + 224.77581754671272*S2)))/(-1.5308507364054487 + 1.*S);
uneqSpin = 2993.3598520496153*dchi*delta*eta6;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Intermediate_Phase_22_v2mRDv4(eta, S, dchi, delta, IntPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let S2 = S*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (eta*(0.9951733419499662 + 101.21991715215253*eta + 632.4731389009143*eta2))/(0.00016803066316882238 + 0.11412314719189287*eta + 1.8413983770369362*eta2 + 1.*eta3);
eqSpin = (S*(18.694178521101332 + 16.89845522539974*S + 4941.31613710257*eta2*S + eta*(-697.6773920613674 - 147.53381808989846*S2) + 0.3612417066833153*S2 + eta3*(3531.552143264721 - 14302.70838220423*S + 178.85850322465944*S2)))/(2.965640445745779 - 2.7706595614504725*S + 1.*S2);
uneqSpin = dchi*delta*eta2*(356.74395864902294 + 1693.326644293169*eta2*S);}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Inspiral_Phase_22_d43(eta, S, dchi, delta, InspPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let S2 = S*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (2439.000000000001 - 31133.52170083207*eta + 28867.73328134167*eta2)/(1. + 0.41143032589262585*eta);
eqSpin = (S*(16116.057657391262 + eta3*(-375818.0132734753 - 386247.80765802023*S) + eta*(-82355.86732027541 - 25843.06175439942*S) + 9861.635308837876*S + eta2*(229284.04542668918 + 117410.37432997991*S)))/(-3.7385208695213668 + 0.25294420589064653*S + 1.*S2);
uneqSpin = 194.5554531509207*dchi*delta*eta;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Inspiral_Phase_22_v3(eta, S, dchi, delta, InspPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let eta4 = eta3*eta;
let S2 = S*S;
let S3 = S2*S;
let dchi2 = dchi*dchi;
let noSpin, eqSpin, uneqSpin;
{noSpin = (15415.000000000007 + 873401.6255736464*eta + 376665.64637025696*eta2 - 3.9719980569125614e6*eta3 + 8.913612508054944e6*eta4)/(1. + 46.83697749859996*eta);
eqSpin = (S*(397951.95299014193 - 207180.42746987*S + eta3*(4.662143741417853e6 - 584728.050612325*S - 1.6894189124921719e6*S2) + eta*(-1.0053073129700898e6 + 1.235279439281927e6*S - 174952.69161683554*S2) - 130668.37221912303*S2 + eta2*(-1.9826323844247842e6 + 208349.45742548333*S + 895372.155565861*S2)))/(-9.675704197652225 + 3.5804521763363075*S + 2.5298346636273306*S2 + 1.*S3);
uneqSpin = -1296.9289110696955*dchi2*eta + dchi*delta*eta*(-24708.109411857182 + 24703.28267342699*eta + 47752.17032707405*S);}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Inspiral_Phase_22_d23(eta, S, dchi, delta, InspPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let S2 = S*S;
let S3 = S2*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (-7579.300000000004 - 120297.86185566607*eta + 1.1694356931282217e6*eta2 - 557253.0066989232*eta3)/(1. + 18.53018618227582*eta);
eqSpin = (S*(-27089.36915061857 - 66228.9369155027*S + eta2*(150022.21343386435 - 50166.382087278434*S - 399712.22891153296*S2) - 44331.41741405198*S2 + eta*(50644.13475990821 + 157036.45676788126*S + 126736.43159783827*S2) + eta3*(-593633.5370110178 - 325423.99477314285*S + 847483.2999508682*S2)))/(-1.5232497464826662 - 3.062957826830017*S - 1.130185486082531*S2 + 1.*S3);
uneqSpin = 3843.083992827935*dchi*delta*eta;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Inspiral_Phase_22_d13(eta, S, dchi, delta, InspPhaseFlag) {
let eta2 = eta*eta;
let S2 = S*S;
let S3 = S2*S;
let S4 = S3*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (-17294.000000000007 - 19943.076428555978*eta + 483033.0998073767*eta2)/(1. + 4.460294035404433*eta);
eqSpin = (S*(68384.62786426462 + 67663.42759836042*S - 2179.3505885609297*S2 + eta*(-58475.33302037833 + 62190.404951852535*S + 18298.307770807573*S2 - 303141.1945565486*S3) + 19703.894135534803*S3 + eta2*(-148368.4954044637 - 758386.5685734496*S - 137991.37032619823*S2 + 1.0765877367729193e6*S3) + 32614.091002011017*S4))/(2.0412979553629143 + 1.*S);
uneqSpin = 12017.062595934838*dchi*delta*eta;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Phase_22_d54(eta, S, dchi, delta, RDPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let noSpin, eqSpin, uneqSpin;
{noSpin = (eta*(7.05731400277692 + 22.455288821807095*eta + 119.43820622871043*eta2))/(0.26026709603623255 + 1.*eta);
eqSpin = (eta2*(134.88158268621922 - 56.05992404859163*S)*S + eta*S*(-7.9407123129681425 + 9.486783128047414*S) + eta3*S*(-316.26970506215554 + 90.31815139272628*S))/(1. - 0.7162058321905909*S);
uneqSpin = 43.82713604567481*dchi*delta*eta3;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Phase_22_d34(eta, S, dchi, delta, RDPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let eta5 = eta3*eta2;
let S2 = S*S;
let S3 = S2*S;
let S4 = S3*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (eta*(-8.506898502692536 + 13.936621412517798*eta))/(-0.40919671232073945 + 1.*eta);
eqSpin = (eta*(1.7280582989361533*S + 18.41570325463385*S3 - 13.743271480938104*S4) + eta2*(73.8367329022058*S - 95.57802408341716*S3 + 215.78111099820157*S4) + 0.046849371468156265*S2 + eta3*S*(-27.976989112929353 + 6.404060932334562*S - 633.1966645925428*S3 + 109.04824706217418*S2))/(1. - 0.6862449113932192*S);
uneqSpin = 641.8965762829259*dchi*delta*eta5;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Phase_22_d24(eta, S, dchi, delta, RDPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let eta4 = eta3*eta;
let S2 = S*S;
let S3 = S2*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (eta*(-9.460253118496386 + 9.429314399633007*eta + 64.69109972468395*eta2))/(-0.0670554310666559 - 0.09987544893382533*eta + 1.*eta2);
eqSpin = (17.36495157980372*eta*S + eta3*S*(930.3458437154668 + 808.457330742532*S) + eta4*S*(-774.3633787391745 - 2177.554979351284*S - 1031.846477275069*S2) + eta2*S*(-191.00932194869588 - 62.997389062600035*S + 64.42947340363101*S2) + 0.04497628581617564*S3)/(1. - 0.7267610313751913*S);
uneqSpin = dchi*delta*(-36.66374091965371 + 91.60477826830407*eta)*eta2;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Phase_22_d12(eta, S, dchi, delta, RDPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let eta4 = eta3*eta;
let S2 = S*S;
let S3 = S2*S;
let S4 = S3*S;
let S5 = S4*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (eta*(0.7207992174994245 - 1.237332073800276*eta + 6.086871214811216*eta2))/(0.006851189888541745 + 0.06099184229137391*eta - 0.15500218299268662*eta2 + 1.*eta3);
eqSpin = ((0.06519048552628343 - 25.25397971063995*eta - 308.62513664956975*eta4 + 58.59408241189781*eta2 + 160.14971486043524*eta3)*S + eta*(-5.215945111216946 + 153.95945758807616*eta - 693.0504179144295*eta2 + 835.1725103648205*eta3)*S2 + (0.20035146870472367 - 0.28745205203100666*eta - 47.56042058800358*eta4)*S3 + eta*(5.7756520242745735 - 43.97332874253772*eta + 338.7263666984089*eta3)*S4 + (-0.2697933899920511 + 4.917070939324979*eta - 22.384949087140086*eta4 - 11.61488280763592*eta2)*S5)/(1. - 0.6628745847248266*S);
uneqSpin = -23.504907495268824*dchi*delta*eta2;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Phase_22_v4(eta, S, dchi, delta, RDPhaseFlag) {
let eta2 = eta*eta;
let eta3 = eta2*eta;
let eta4 = eta3*eta;
let eta5 = eta4*eta;
let S2 = S*S;
let S3 = S2*S;
let S4 = S3*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (-85.86062966719405 - 4616.740713893726*eta - 4925.756920247186*eta2 + 7732.064464348168*eta3 + 12828.269960300782*eta4 - 39783.51698102803*eta5)/(1. + 50.206318806624004*eta);
eqSpin = (S*(33.335857451144356 - 36.49019206094966*S + eta3*(1497.3545918387515 - 101.72731770500685*S)*S - 3.835967351280833*S2 + 2.302712009652155*S3 + eta2*(93.64156367505917 - 18.184492163348665*S + 423.48863373726243*S2 - 104.36120236420928*S3 - 719.8775484010988*S4) + 1.6533417657003922*S4 + eta*(-69.19412903018717 + 26.580344399838758*S - 15.399770764623746*S2 + 31.231253209893488*S3 + 97.69027029734173*S4) + eta4*(1075.8686153198323 - 3443.0233614187396*S - 4253.974688619423*S2 - 608.2901586790335*S3 + 5064.173605639933*S4)))/(-1.3705601055555852 + 1.*S);
uneqSpin = dchi*delta*eta*(22.363215261437862 + 156.08206945239374*eta);}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomXGetAmplitudeCoefficients(pWF, pAmp) {
let V1, V2, V3, V4;
let F1, F2, F3, F4;
let d1, d4;
let chi1L = pWF.chi1L;
let chi2L = pWF.chi2L;
let chi1L2 = pWF.chi1L2;
let chi1L3 = pWF.chi1L3;
let chi2L2 = pWF.chi2L2;
let delta = pWF.delta;
let eta = pWF.eta;
let eta2 = pWF.eta2;
let eta3 = pWF.eta3;
pAmp.gamma2 = IMRPhenomX_Ringdown_Amp_22_gamma2(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXRingdownAmpVersion);
pAmp.gamma3 = IMRPhenomX_Ringdown_Amp_22_gamma3(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXRingdownAmpVersion);
pAmp.gamma3 = pAmp.gamma3 + ( pWF.PNR_DEV_PARAMETER * pWF.MU2 );
pAmp.fAmpRDMin = IMRPhenomX_Ringdown_Amp_22_PeakFrequency(pAmp.gamma2,pAmp.gamma3,pWF.fRING,pWF.fDAMP,pWF.IMRPhenomXRingdownAmpVersion);
pAmp.v1RD = IMRPhenomX_Ringdown_Amp_22_v1(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXRingdownAmpVersion);
F1 = pAmp.fAmpRDMin;
pAmp.v1RD = pAmp.v1RD + ( pWF.PNR_DEV_PARAMETER * pWF.MU1 );
pAmp.gamma1 = ( pAmp.v1RD / (pWF.fDAMP * pAmp.gamma3) ) * (F1*F1 - 2.0*F1*pWF.fRING + pWF.fRING*pWF.fRING + pWF.fDAMP*pWF.fDAMP*pAmp.gamma3*pAmp.gamma3)
* exp( ( (F1 - pWF.fRING) * pAmp.gamma2 ) / (pWF.fDAMP * pAmp.gamma3) );
pAmp.gammaR = pAmp.gamma2 / (pWF.fDAMP * pAmp.gamma3);
pAmp.gammaD2 = (pAmp.gamma3 * pWF.fDAMP) * (pAmp.gamma3 * pWF.fDAMP);
pAmp.gammaD13 = pWF.fDAMP * pAmp.gamma1 * pAmp.gamma3;
pAmp.fAmpInsMax = pWF.fMECO + 0.25*(pWF.fISCO - pWF.fMECO);
pAmp.fAmpMatchIN = pAmp.fAmpInsMax;
pAmp.pnInitial = 1.0;
pAmp.pnOneThird = 0.0;
pAmp.pnTwoThirds = ( (-969 + 1804*eta)/672. ) * powers_of_lalpi.two_thirds;
pAmp.pnThreeThirds = ( (81*(chi1L + chi2L) + 81*chi1L*delta - 81*chi2L*delta - 44*(chi1L + chi2L)*eta)/48. ) * powers_of_lalpi.itself;
pAmp.pnFourThirds = ( (-27312085 - 10287648*chi1L2*(1 + delta)
+ 24*(428652*chi2L2*(-1 + delta) + (-1975055 + 10584*(81*chi1L2 - 94*chi1L*chi2L + 81*chi2L2))*eta
+ 1473794*eta2))/8.128512e6 ) * powers_of_lalpi.one_third * powers_of_lalpi.itself;
pAmp.pnFiveThirds = ( (-6048*chi1L3*(-1 - delta + (3 + delta)*eta) + chi2L*(-((287213 + 6048*chi2L2)*(-1 + delta))
+ 4*(-93414 + 1512*chi2L2*(-3 + delta) + 2083*delta)*eta - 35632*eta2)
+ chi1L*(287213*(1 + delta) - 4*eta*(93414 + 2083*delta + 8908*eta))
+ 42840*(-1 + 4*eta)*LAL_PI)/32256. ) * powers_of_lalpi.five_thirds;
pAmp.pnSixThirds = ( (-1242641879927 + 12.0*(28.0*(-3248849057.0
+ 11088*(163199*chi1L2 - 266498*chi1L*chi2L + 163199*chi2L2))*eta2
+ 27026893936*eta3 - 116424*(147117*(-(chi2L2*(-1.0 + delta)) + chi1L2*(1.0 + delta))
+ 60928*(chi1L + chi2L + chi1L*delta - chi2L*delta)*LAL_PI)
+ eta*(545384828789.0 - 77616*(638642*chi1L*chi2L + chi1L2*(-158633 + 282718*delta)
- chi2L2*(158633.0 + 282718.0*delta) - 107520.0*(chi1L + chi2L)*LAL_PI
+ 275520*powers_of_lalpi.two))))/6.0085960704e10 ) * powers_of_lalpi.two;
{pAmp.CollocationValuesAmpIns[0] = 0.0;
pAmp.CollocationValuesAmpIns[1] = IMRPhenomX_Inspiral_Amp_22_v2(pWF.eta,pWF.chiPNHat,pWF.dchi,pWF.delta,pWF.IMRPhenomXInspiralAmpVersion);
pAmp.CollocationValuesAmpIns[2] = IMRPhenomX_Inspiral_Amp_22_v3(pWF.eta,pWF.chiPNHat,pWF.dchi,pWF.delta,pWF.IMRPhenomXInspiralAmpVersion);
pAmp.CollocationValuesAmpIns[3] = IMRPhenomX_Inspiral_Amp_22_v4(pWF.eta,pWF.chiPNHat,pWF.dchi,pWF.delta,pWF.IMRPhenomXInspiralAmpVersion);
pAmp.CollocationPointsAmpIns[0] = 0.25 * pAmp.fAmpMatchIN;
pAmp.CollocationPointsAmpIns[1] = 0.50 * pAmp.fAmpMatchIN;
pAmp.CollocationPointsAmpIns[2] = 0.75 * pAmp.fAmpMatchIN;
pAmp.CollocationPointsAmpIns[3] = 1.00 * pAmp.fAmpMatchIN;}
V1 = pAmp.CollocationValuesAmpIns[1];
V2 = pAmp.CollocationValuesAmpIns[2];
V3 = pAmp.CollocationValuesAmpIns[3];
F1 = pAmp.CollocationPointsAmpIns[1];
F2 = pAmp.CollocationPointsAmpIns[2];
F3 = pAmp.CollocationPointsAmpIns[3];
pAmp.rho1 = IMRPhenomX_Inspiral_Amp_22_rho1(V1,V2,V3,F1,F2,F3,pWF.IMRPhenomXInspiralAmpVersion);
pAmp.rho2 = IMRPhenomX_Inspiral_Amp_22_rho2(V1,V2,V3,F1,F2,F3,pWF.IMRPhenomXInspiralAmpVersion);
pAmp.rho3 = IMRPhenomX_Inspiral_Amp_22_rho3(V1,V2,V3,F1,F2,F3,pWF.IMRPhenomXInspiralAmpVersion);
F1 = pAmp.fAmpMatchIN;
F4 = pAmp.fAmpRDMin;
let powers_of_F1 = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_F1,F1);
let powers_of_F4 = NEW.IMRPhenomX_UsefulPowers();
IMRPhenomX_Initialize_Powers(powers_of_F4,F4);
d1 = IMRPhenomX_Inspiral_Amp_22_DAnsatz(F1,pWF,pAmp);
d4 = IMRPhenomX_Ringdown_Amp_22_DAnsatz(F4,pWF,pAmp);
let inspF1 = IMRPhenomX_Inspiral_Amp_22_Ansatz(F1,powers_of_F1,pWF,pAmp);
let rdF4 = IMRPhenomX_Ringdown_Amp_22_Ansatz(F4,pWF,pAmp);
d1 = ((7.0/6.0) * powers_of_F1.one_sixth / inspF1) - ( powers_of_F1.seven_sixths * d1 / (inspF1*inspF1) );
d4 = ((7.0/6.0) * powers_of_F4.one_sixth / rdF4) - ( powers_of_F4.seven_sixths * d4 / (rdF4*rdF4) );
{F2 = F1 + (1.0/2.0) * (F4-F1);
F3 = 0.0;
V1 = powers_of_F1.m_seven_sixths * inspF1;
V2 = IMRPhenomX_Intermediate_Amp_22_vA(pWF.eta,pWF.STotR,pWF.dchi,pWF.delta,pWF.IMRPhenomXIntermediateAmpVersion);
V4 = powers_of_F4.m_seven_sixths * rdF4;
V1 = 1.0 / V1;
V2 = 1.0 / V2;
V3 = 0.0;
V4 = 1.0 / V4;}
V2 = V2 + ( pWF.PNR_DEV_PARAMETER * pWF.MU3 );
pAmp.delta0 = IMRPhenomX_Intermediate_Amp_22_delta0(d1,d4,V1,V2,V3,V4,F1,F2,F3,F4,pWF.IMRPhenomXIntermediateAmpVersion);
pAmp.delta1 = IMRPhenomX_Intermediate_Amp_22_delta1(d1,d4,V1,V2,V3,V4,F1,F2,F3,F4,pWF.IMRPhenomXIntermediateAmpVersion);
pAmp.delta2 = IMRPhenomX_Intermediate_Amp_22_delta2(d1,d4,V1,V2,V3,V4,F1,F2,F3,F4,pWF.IMRPhenomXIntermediateAmpVersion);
pAmp.delta3 = IMRPhenomX_Intermediate_Amp_22_delta3(d1,d4,V1,V2,V3,V4,F1,F2,F3,F4,pWF.IMRPhenomXIntermediateAmpVersion);
pAmp.delta4 = IMRPhenomX_Intermediate_Amp_22_delta4(d1,d4,V1,V2,V3,V4,F1,F2,F3,F4,pWF.IMRPhenomXIntermediateAmpVersion);
pAmp.delta5 = IMRPhenomX_Intermediate_Amp_22_delta5(d1,d4,V1,V2,V3,V4,F1,F2,F3,F4,pWF.IMRPhenomXIntermediateAmpVersion);
return XLAL_SUCCESS;
}
function IMRPhenomX_Intermediate_Amp_22_delta5(d1, d4, v1, v2, v3, v4, f1, f2, f3, f4, IntAmpFlag) {
let retVal;
{retVal = 0.0;}
return retVal;
}
function IMRPhenomX_Intermediate_Amp_22_delta4(d1, d4, v1, v2, v3, v4, f1, f2, f3, f4, IntAmpFlag) {
let retVal;
{let f12 = f1*f1;
let f13 = f12*f1;
let f22 = f2*f2;
let f23 = f22*f2;
let f42 = f4*f4;
let f43 = f42*f4;
let f1mf2 = f1-f2;
let f1mf4 = f1-f4;
let f2mf4 = f2-f4;
let f1mf22 = f1mf2*f1mf2;
let f2mf42 = f2mf4*f2mf4;
let f1mf43 = f1mf4*f1mf4*f1mf4;
retVal = ((-(d4*f1mf22*f1mf4*f2mf4) + d1*f1mf2*f1mf4*f2mf42 - 3*f1*f22*v1 + 2*f23*v1 + 6*f1*f2*f4*v1 - 3*f22*f4*v1
- 3*f1*f42*v1 + f43*v1 + f13*v2 - 3*f12*f4*v2 + 3*f1*f42*v2 - f43*v2 - f1mf22*(f1 + 2*f2 - 3*f4)*v4)/(f1mf22*f1mf43*f2mf42));}
return retVal;
}
function IMRPhenomX_Intermediate_Amp_22_delta3(d1, d4, v1, v2, v3, v4, f1, f2, f3, f4, IntAmpFlag) {
let retVal;
{let f12 = f1*f1;
let f13 = f12*f1;
let f14 = f13*f1;
let f22 = f2*f2;
let f23 = f22*f2;
let f24 = f23*f2;
let f42 = f4*f4;
let f43 = f42*f4;
let f44 = f43*f4;
let f1mf2 = f1-f2;
let f1mf4 = f1-f4;
let f2mf4 = f2-f4;
let f1mf22 = f1mf2*f1mf2;
let f2mf42 = f2mf4*f2mf4;
let f1mf43 = f1mf4*f1mf4*f1mf4;
retVal = ((d4*f1mf22*f1mf4*f2mf4*(2*f1 + f2 + f4) - d1*f1mf2*f1mf4*f2mf42*(f1 + f2 + 2*f4)
+ 2*(f44*(-v1 + v2) + 2*f12*f2mf42*(v1 - v4) + 2*f22*f42*(v1 - v4)
+ 2*f13*f4*(v2 - v4) + f24*(-v1 + v4) + f14*(-v2 + v4) + 2*f1*f4*(f42*(v1 - v2) + f22*(v1 - v4) + 2*f2*f4*(-v1 + v4)))) / (f1mf22*f1mf43*f2mf42));}
return retVal;
}
function IMRPhenomX_Intermediate_Amp_22_delta2(d1, d4, v1, v2, v3, v4, f1, f2, f3, f4, IntAmpFlag) {
let retVal;
{let f12 = f1*f1;
let f13 = f12*f1;
let f14 = f13*f1;
let f15 = f14*f1;
let f22 = f2*f2;
let f23 = f22*f2;
let f24 = f23*f2;
let f42 = f4*f4;
let f43 = f42*f4;
let f44 = f43*f4;
let f45 = f44*f4;
let f1mf2 = f1-f2;
let f1mf4 = f1-f4;
let f2mf4 = f2-f4;
let f1mf22 = f1mf2*f1mf2;
let f2mf42 = f2mf4*f2mf4;
let f1mf43 = f1mf4*f1mf4*f1mf4;
retVal = ((-(d4*f1mf22*f1mf4*f2mf4*(f12 + f2*f4 + 2*f1*(f2 + f4))) + d1*f1mf2*f1mf4*f2mf42*(f1*f2 + 2*(f1 + f2)*f4 + f42)
- 4*f12*f23*v1 + 3*f1*f24*v1 - 4*f1*f23*f4*v1 + 3*f24*f4*v1 + 12*f12*f2*f42*v1 -
4*f23*f42*v1 - 8*f12*f43*v1 + f1*f44*v1 + f45*v1 + f15*v2 + f14*f4*v2 - 8*f13*f42*v2 + 8*f12*f43*v2 - f1*f44*v2 - f45*v2 -
f1mf22*(f13 + f2*(3*f2 - 4*f4)*f4 + f12*(2*f2 + f4) + f1*(3*f2 - 4*f4)*(f2 + 2*f4))*v4)/(f1mf22*f1mf43*f2mf42));}
return retVal;
}
function IMRPhenomX_Intermediate_Amp_22_delta1(d1, d4, v1, v2, v3, v4, f1, f2, f3, f4, IntAmpFlag) {
let retVal;
{let f12 = f1*f1;
let f13 = f12*f1;
let f14 = f13*f1;
let f22 = f2*f2;
let f23 = f22*f2;
let f24 = f23*f2;
let f42 = f4*f4;
let f43 = f42*f4;
let f44 = f43*f4;
let f1mf2 = f1-f2;
let f1mf4 = f1-f4;
let f2mf4 = f2-f4;
let f1mf22 = f1mf2*f1mf2;
let f2mf42 = f2mf4*f2mf4;
let f1mf43 = f1mf4*f1mf4*f1mf4;
retVal = ((d4*f1*f1mf22*f1mf4*f2mf4*(2*f2*f4 + f1*(f2 + f4)) + f4*(-(d1*f1mf2*f1mf4*f2mf42*(2*f1*f2 + (f1 + f2)*f4)) -
2*f1*(f44*(v1 - v2) + 3*f24*(v1 - v4) + f14*(v2 - v4) + 4*f23*f4*(-v1 + v4)
+ 2*f13*f4*(-v2 + v4) + f1*(2*f43*(-v1 + v2) + 6*f22*f4*(v1 - v4) + 4*f23*(-v1 + v4)))))/(f1mf22*f1mf43*f2mf42));}
return retVal;
}
function IMRPhenomX_Intermediate_Amp_22_delta0(d1, d4, v1, v2, v3, v4, f1, f2, f3, f4, IntAmpFlag) {
let retVal;
{let f12 = f1*f1;
let f42 = f4*f4;
let f1mf2 = f1-f2;
let f1mf4 = f1-f4;
let f2mf4 = f2-f4;
let f1mf22 = f1mf2*f1mf2;
let f2mf42 = f2mf4*f2mf4;
let f1mf43 = f1mf4*f1mf4*f1mf4;
retVal = ((-(d4*f12*f1mf22*f1mf4*f2*f2mf4*f4) + d1*f1*f1mf2*f1mf4*f2*f2mf42*f42 + f42*(f2*f2mf42*(-4*f12 + 3*f1*f2 + 2*f1*f4 - f2*f4)*v1 + f12*f1mf43*v2) +
f12*f1mf22*f2*(f1*f2 - 2*f1*f4 - 3*f2*f4 + 4*f42)*v4)/(f1mf22*f1mf43*f2mf42));}
return retVal;
}
function IMRPhenomX_Intermediate_Amp_22_vA(eta, S, dchi, delta, IntAmpFlag) {
let eta2 = (eta*eta);
let eta3 = (eta2*eta);
let S2 = S*S;
let noSpin, eqSpin, uneqSpin;
{noSpin = (1.4873184918202145 + 1974.6112656679577*eta + 27563.641024162127*eta2 - 19837.908020966777*eta3)/(1. + 143.29004876335128*eta + 458.4097306093354*eta2);
eqSpin = (S*(27.952730865904343 + eta*(-365.55631765202895 - 260.3494489873286*S) + 3.2646808851249016*S + 3011.446602208493*eta2*S - 19.38970173389662*S2 + eta3*(1612.2681322644232 - 6962.675551371755*S + 1486.4658089990298*S2)))/(12.647425554323242 - 10.540154508599963*S + 1.*S2);
uneqSpin = dchi*delta*(-0.016404056649860943 - 296.473359655246*eta)*eta2;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Amp_22_DAnsatz(ff, pWF, pAmp) {
let g1 = pAmp.gamma1;
let g2 = pAmp.gamma2;
let g3 = pAmp.gamma3;
let frd = pWF.fRING;
let fda = pWF.fDAMP;
let dfr = ff - frd;
let dfd = fda * g3;
let numerator, denominator, prefactor;
let DampRD;
{prefactor = - exp(- g2 * dfr / dfd) * g1;
numerator = (dfr*dfr*g2 + 2.0*fda*dfr*g3 + fda*fda*g2*g3*g3);
denominator = (dfr*dfr + dfd*dfd) * (dfr*dfr + dfd*dfd);
DampRD = prefactor * numerator / denominator;}
return DampRD;
}
function IMRPhenomX_Inspiral_Amp_22_DAnsatz(Mf, pWF, pAmp) {
let DAmpIns;
{let eta = pWF.eta;
let chi1L = pWF.chi1L;
let chi2L = pWF.chi2L;
let rho1 = pAmp.rho1;
let rho2 = pAmp.rho2;
let rho3 = pAmp.rho3;
let chi1L2 = chi1L * chi1L;
let chi1L3 = chi1L2 * chi1L;
let chi2L2 = chi2L * chi2L;
let eta2 = eta*eta;
let eta3 = eta*eta2;
let Mf2 = Mf*Mf;
let LALPi = LAL_PI;
let delta = pWF.delta;
DAmpIns =
( ((chi2L*(81 - 81*delta - 44*eta) + chi1L*(81*(1 + delta) - 44*eta))*LALPi)/48.
+ ((-969 + 1804*eta)*pow(LALPi,2./3.))/(1008.*pow(Mf,1/3.))
+ ((-27312085 - 10287648*chi2L2 + 10287648*chi2L2*delta - 10287648*chi1L2*(1 + delta)
+ 24*(-1975055 + 857304*chi1L2 - 994896*chi1L*chi2L + 857304*chi2L2)*eta + 35371056*eta2)*pow(LALPi,4./3.)*pow(Mf,1./3.))/6.096384e6
+ (5*pow(LALPi,5./3.)*(-6048*chi1L3*(-1 - delta + (3 + delta)*eta) + chi1L*(287213*(1 + delta) - 4*(93414 + 2083*delta)*eta - 35632*eta2)
+ chi2L*(-((287213 + 6048*chi2L2)*(-1 + delta)) + 4*(-93414 + 1512*chi2L2*(-3 + delta) + 2083*delta)*eta - 35632*eta2)
+ 42840*(-1 + 4*eta)*LALPi)*pow(Mf,2./3.))/96768.
- (pow(LALPi,2.0)*(-336*(-3248849057 + 1809550512*chi1L2 - 2954929824*chi1L*chi2L + 1809550512*chi2L2)*eta2 - 324322727232*eta3
+ 7*(177520268561 + 29362199328*chi2L2 - 29362199328*chi2L2*delta + 29362199328*chi1L2*(1 + delta)
+ 12160253952*(chi1L + chi2L + chi1L*delta - chi2L*delta)*LALPi)
+ 12*eta*(-545384828789 + 49568837472*chi1L*chi2L - 12312458928*chi2L2 - 21943440288*chi2L2*delta
+ 77616*chi1L2*(-158633 + 282718*delta) - 8345272320*(chi1L + chi2L)*LALPi
+ 21384760320*pow(LALPi,2.0)))*Mf)/3.0042980352e10
+ (7.0/3.0)*pow(Mf,4.0/3.0)*rho1 + (8.0/3.0)*pow(Mf,5.0/3.0)*rho2 + 3*Mf2*rho3 );}
return DAmpIns;
}
function IMRPhenomX_Inspiral_Amp_22_rho3(v1, v2, v3, F1, F2, F3, InsAmpFlag) {
let retVal;
{let f1p1o3, f2p1o3, f3p1o3;
let f1p7o3, f1p8o3, f2p7o3, f2p8o3, f3p7o3, f3p8o3;
f1p1o3 = cbrt(F1);
f2p1o3 = cbrt(F2);
f3p1o3 = cbrt(F3);
f1p7o3 = pow_7_of(f1p1o3);
f1p8o3 = f1p7o3 * f1p1o3;
f2p7o3 = pow_7_of(f2p1o3);
f2p8o3 = f2p7o3 * f2p1o3;
f3p7o3 = pow_7_of(f3p1o3);
f3p8o3 = f3p7o3 * f3p1o3;
retVal = ( f2p8o3*f3p7o3*v1 - f2p7o3*f3p8o3*v1 - f1p8o3*f3p7o3*v2 + f1p7o3*f3p8o3*v2 + f1p8o3*f2p7o3*v3 - f1p7o3*f2p8o3*v3 )
/ ( f1p7o3*(f1p1o3 - f2p1o3)*f2p7o3*(f1p1o3 - f3p1o3)*(f2p1o3 - f3p1o3)*f3p7o3 );}
return retVal;
}
function pow_7_of(number) {
let pow2 = pow_2_of(number);
return pow2 * pow2 * pow2 * number;
}
function pow_2_of(number) {
return (number*number);
}
function IMRPhenomX_Inspiral_Amp_22_rho2(v1, v2, v3, F1, F2, F3, InsAmpFlag) {
let retVal;
{let f1p1o3, f2p1o3, f3p1o3;
let f1p7o3, f2p7o3, f3p7o3;
f1p1o3 = cbrt(F1);
f2p1o3 = cbrt(F2);
f3p1o3 = cbrt(F3);
f1p7o3 = pow_7_of(f1p1o3);
f2p7o3 = pow_7_of(f2p1o3);
f3p7o3 = pow_7_of(f3p1o3);
retVal = ( f2p7o3*(F3*F3*F3)*v1 - F2*F2*F2*f3p7o3*v1 - f1p7o3*(F3*F3*F3)*v2 + F1*F1*F1*f3p7o3*v2 + f1p7o3*(F2*F2*F2)*v3 - F1*F1*F1*f2p7o3*v3 )
/ (f1p7o3*(f1p1o3 - f2p1o3)*f2p7o3*(f1p1o3 - f3p1o3)*(f2p1o3 - f3p1o3)*f3p7o3);}
return retVal;
}
function IMRPhenomX_Inspiral_Amp_22_rho1(v1, v2, v3, F1, F2, F3, InsAmpFlag) {
let retVal;
{let f1p1o3, f2p1o3, f3p1o3;
let f1p7o3, f1p8o3, f2p7o3, f2p8o3, f3p7o3, f3p8o3;
f1p1o3 = cbrt(F1);
f2p1o3 = cbrt(F2);
f3p1o3 = cbrt(F3);
f1p7o3 = pow_7_of(f1p1o3);
f1p8o3 = f1p7o3 * f1p1o3;
f2p7o3 = pow_7_of(f2p1o3);
f2p8o3 = f2p7o3 * f2p1o3;
f3p7o3 = pow_7_of(f3p1o3);
f3p8o3 = f3p7o3 * f3p1o3;
retVal = (-(f2p8o3*(F3*F3*F3)*v1) + F2*F2*F2*f3p8o3*v1 + f1p8o3*(F3*F3*F3)*v2 - F1*F1*F1*f3p8o3*v2 - f1p8o3*(F2*F2*F2)*v3 + F1*F1*F1*f2p8o3*v3)
/ (f1p7o3*(f1p1o3 - f2p1o3)*f2p7o3*(f1p1o3 - f3p1o3)*(f2p1o3 - f3p1o3)*f3p7o3);}
return retVal;
}
function IMRPhenomX_Inspiral_Amp_22_v4(eta, S, dchi, delta, InsAmpFlag) {
let eta2 = (eta*eta);
let eta3 = (eta2*eta);
let eta4 = (eta3*eta);
let S2 = (S*S);
let noSpin, eqSpin, uneqSpin;
{noSpin = (-0.16212854591357853 + 1.617404703616985*eta - 3.186012733446088*eta2 + 5.629598195000046*eta3)/(1. + 0.04507019231274476*eta);
eqSpin = (S*(1.0055835408962206 + eta2*(18.353433894421833 - 18.80590889704093*S) - 0.31443470118113853*S
+ eta*(-4.127597118865669 + 5.215501942120774*S) + eta3*(-41.0378120175805
+ 19.099315016873643*S)))/(5.852706459485663 - 5.717874483424523*S + 1.*S2);
uneqSpin = dchi*delta*eta4*(0.05575955418803233 + 208.92352600701068*eta);}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Inspiral_Amp_22_v3(eta, S, dchi, delta, InsAmpFlag) {
let eta2 = (eta*eta);
let eta3 = (eta2*eta);
let eta4 = (eta3*eta);
let noSpin, eqSpin, uneqSpin;
{noSpin = (-0.058572000924124644 - 1.1970535595488723*eta + 8.4630293045015*eta2)/(1. + 15.430818840453686*eta);
eqSpin = ((-0.08746408292050666 + eta*(-0.20646621646484237 - 0.21291764491897636*S)
+ eta2*(0.788717372588848 + 0.8282888482429105*S) - 0.018924013869130434*S)*S)/(-1.332123330797879 + 1.*S);
uneqSpin = dchi*delta*eta4*(0.004389995099201855 + 105.84553997647659*eta);}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Inspiral_Amp_22_v2(eta, S, dchi, delta, InsAmpFlag) {
let eta2 = (eta*eta);
let eta3 = (eta2*eta);
let eta4 = (eta3*eta);
let S2 = (S*S);
let S3 = (S2*S);
let noSpin, eqSpin, uneqSpin;
{noSpin = (-0.015178276424448592 - 0.06098548699809163*eta + 0.4845148547154606*eta2)/(1. + 0.09799277215675059*eta);
eqSpin = ((0.02300153747158323 + 0.10495263104245876*eta2)*S + (0.04834642258922544 - 0.14189350657140673*eta)*eta*S3
+ (0.01761591799745109 - 0.14404522791467844*eta2)*S2)/(1. - 0.7340448493183307*S);
uneqSpin = dchi*delta*eta4*(0.0018724905795891192 + 34.90874132485147*eta);}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Amp_22_v1(eta, S, dchi, delta, RDAmpFlag) {
let eta2 = (eta*eta);
let eta3 = (eta2*eta);
let S2 = S * S;
let S3 = S * S2;
let S4 = S * S3;
let noSpin, eqSpin, uneqSpin;
{noSpin = (0.03689164742964719 + 25.417967754401182*eta + 162.52904393600332*eta2)/(1. + 61.19874463331437*eta - 29.628854485544874*eta2);
eqSpin = (S*(-0.14352506969368556 + 0.026356911108320547*S + 0.19967405175523437*S2 - 0.05292913111731128*S3 + eta3*(-48.31945248941757 - 3.751501972663298*S + 81.9290740950083*S2 + 30.491948143930266*S3 - 132.77982622925845*S4) + eta*(-4.805034453745424 + 1.11147906765112*S + 6.176053843938542*S2 - 0.2874540719094058*S3 - 8.990840289951514*S4) - 0.18147275151697131*S4 + eta2*(27.675454081988036 - 2.398327419614959*S - 47.99096500250743*S2 - 5.104257870393138*S3 + 72.08174136362386*S4)))/(-1.4160870461211452 + 1.*S);
uneqSpin = -0.04426571511345366*dchi*delta*eta2;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Amp_22_PeakFrequency(gamma2, gamma3, frd, fda, RDAmpFlag) {
let fpeak;
{if(gamma2 <= 1.0)
{
fpeak = fabs(frd + fda * gamma3 * (sqrt(1.0 - gamma2 * gamma2) - 1.0) / gamma2);
}
else
{
fpeak = fabs(frd + fda*(-1.0)*gamma3/gamma2);
}}
return fpeak;
}
function IMRPhenomX_Ringdown_Amp_22_gamma3(eta, S, dchi, delta, RDAmpFlag) {
let eta2 = (eta*eta);
let eta3 = (eta2*eta);
let noSpin, eqSpin, uneqSpin;
{noSpin = (1.3666000000000007 - 4.091333144596439*eta + 2.109081209912545*eta2 - 4.222259944408823*eta3)/(1. - 2.7440263888207594*eta);
eqSpin = (0.07179105336478316 + eta2*(2.331724812782498 - 0.6330998412809531*S) + eta*(-0.8752427297525086 + 0.4168560229353532*S) - 0.05633734476062242*S)*S;
uneqSpin = 0. * delta * dchi;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomX_Ringdown_Amp_22_gamma2(eta, S, dchi, delta, RDAmpFlag) {
let S2 = S*S;
let eta2 = (eta*eta);
let noSpin, eqSpin, uneqSpin;
{noSpin = (0.8312293675316895 + 7.480371544268765*eta - 18.256121237800397*eta2)/(1. + 10.915453595496611*eta - 30.578409433912874*eta2);
eqSpin = (S*(0.5869408584532747 + eta*(-0.1467158405070222 - 2.8489481072076472*S) + 0.031852563636196894*S + eta2*(0.25295441250444334 + 4.6849496672664594*S)))/(3.8775263105069953 - 3.41755361841226*S + 1.*S2);
uneqSpin = -0.00548054788508203*dchi*delta*eta;}
return (noSpin + eqSpin + uneqSpin);
}
function IMRPhenomXSetWaveformVariables(wf, m1_SI, m2_SI, chi1L_In, chi2L_In, deltaF, fRef, phi0, f_min, f_max, distance, inclination, LALParams, debug) {
wf.IMRPhenomXInspiralPhaseVersion = 104;
wf.IMRPhenomXIntermediatePhaseVersion = 105;
wf.IMRPhenomXRingdownPhaseVersion = 105;
wf.IMRPhenomXInspiralAmpVersion = 103;
wf.IMRPhenomXIntermediateAmpVersion = 104;
wf.IMRPhenomXRingdownAmpVersion = 103;
let m1_In = m1_SI / LAL_MSUN_SI;
let m2_In = m2_SI / LAL_MSUN_SI;
let m1, m2, chi1L, chi2L;
if(m1_In >= m2_In)
{
chi1L = chi1L_In;
chi2L = chi2L_In;
m1 = m1_In;
m2 = m2_In;
}
else
{
chi1L = chi2L_In;
chi2L = chi1L_In;
m1 = m2_In;
m2 = m1_In;
}
if(chi1L > 1.0)
{
IMRPhenomX_InternalNudge(chi1L,1.0,1e-6);
}
if(chi2L > 1.0)
{
IMRPhenomX_InternalNudge(chi2L,1.0,1e-6);
}
if(chi1L < -1.0)
{
IMRPhenomX_InternalNudge(chi1L,-1.0,1e-6);
}
if(chi2L < -1.0)
{
IMRPhenomX_InternalNudge(chi2L,-1.0,1e-6);
}
let delta = fabs((m1 - m2) / (m1+m2));
let eta = fabs(0.25 * (1.0 - delta*delta) );
let q = ((m1 > m2) ? (m1 / m2) : (m2 / m1));
if(eta > 0.25)
{
eta = 0.25;
}
if(eta == 0.25) q = 1.;
wf.q = q;
wf.eta = eta;
wf.Mtot = m1 + m2;
wf.M_sec = wf.Mtot * LAL_MTSUN_SI;
wf.delta = delta;
wf.eta2 = eta * eta;
wf.eta3 = eta * wf.eta2;
wf.chi1L = chi1L;
wf.chi2L = chi2L;
wf.chi1L2 = chi1L*chi1L;
wf.chi1L3 = chi1L*chi1L*chi1L;
wf.chi2L2 = chi2L*chi2L;
wf.chiEff = XLALSimIMRPhenomXchiEff(eta,chi1L,chi2L);
wf.chiPNHat = XLALSimIMRPhenomXchiPNHat(eta,chi1L,chi2L);
wf.STotR = XLALSimIMRPhenomXSTotR(eta,chi1L,chi2L);
wf.dchi = XLALSimIMRPhenomXdchi(chi1L,chi2L);
wf.dchi_half = wf.dchi*0.5;
wf.fRef = (fRef == 0.0) ? f_min : fRef;
wf.phi0 = phi0;
wf.MfRef = XLALSimIMRPhenomXUtilsHztoMf(wf.fRef,wf.Mtot);
wf.fCutDef = 0.3;
if(wf.chiEff > 0.99) wf.fCutDef = 0.33;
wf.fMax = f_max;
wf.fCut = wf.fCutDef / wf.M_sec;
wf.f_max_prime = wf.fMax;
wf.f_max_prime = wf.fMax ? wf.fMax : wf.fCut;
wf.f_max_prime = (wf.f_max_prime > wf.fCut) ? wf.fCut : wf.f_max_prime;
wf.Mfinal = XLALSimIMRPhenomXFinalMass2017(wf.eta,wf.chi1L,wf.chi2L);
wf.afinal = XLALSimIMRPhenomXFinalSpin2017(wf.eta,wf.chi1L,wf.chi2L);
wf.fRING = evaluate_QNMfit_fring22(wf.afinal) / (wf.Mfinal);
wf.fDAMP = evaluate_QNMfit_fdamp22(wf.afinal) / (wf.Mfinal);
wf.fMECO = XLALSimIMRPhenomXfMECO(wf.eta,wf.chi1L,wf.chi2L);
wf.fISCO = XLALSimIMRPhenomXfISCO(wf.afinal);
wf.distance = distance;
wf.amp0 = wf.Mtot * LAL_MRSUN_SI * wf.Mtot * LAL_MTSUN_SI / wf.distance;
wf.ampNorm = sqrt(2.0/3.0) * sqrt(wf.eta) * powers_of_lalpi.m_one_sixth;
wf.dphase0 = 5.0 / (128.0 * pow(LAL_PI,5.0/3.0));
wf.a1 = 0.0;
wf.PNR_DEV_PARAMETER = 0.0;
wf.MU1 = 0;
wf.MU2 = 0;
wf.MU3 = 0;
wf.NU0 = 0;
wf.NU4 = 0;
wf.ZETA1 = 0;
wf.ZETA2 = 0;
return XLAL_SUCCESS;
}
function XLALSimIMRPhenomXfISCO(chif) {
let OmegaISCO, rISCO;
let rISCOsq, rISCO3o2;
let Z1, Z2;
Z1 = 1.0 + cbrt( (1.0 - chif*chif) ) * ( cbrt(1 + chif) + cbrt(1 - chif) );
if(Z1>3) Z1=3.;
Z2 = sqrt(3.0*chif*chif + Z1*Z1);
rISCO = 3.0 + Z2 - XLALSimIMRPhenomXsign(chif)*sqrt( (3 - Z1) * (3 + Z1 + 2*Z2) );
rISCOsq = sqrt(rISCO);
rISCO3o2 = rISCOsq * rISCOsq * rISCOsq;
OmegaISCO = 1.0 / ( rISCO3o2 + chif);
return OmegaISCO / LAL_PI;
}
function XLALSimIMRPhenomXsign(x) {
return (x > 0.) ? 1.0 : ((x < 0.0) ? -1.0 : 0.0);
}
function XLALSimIMRPhenomXfMECO(eta, chi1L, chi2L) {
let eta2 = (eta*eta);
let eta3 = (eta2*eta);
let eta4 = (eta3*eta);
let delta = sqrt(1.0 - 4.0*eta);
let S = XLALSimIMRPhenomXchiPNHat(eta,chi1L,chi2L);
let S2 = (S*S);
let S3 = (S2*S);
let noSpin, eqSpin, uneqSpin;
let dchi = chi1L - chi2L;
let dchi2 = (dchi*dchi);
noSpin = (0.018744340279608845 + 0.0077903147004616865*eta + 0.003940354686136861*eta2 - 0.00006693930988501673*eta3)/(1. - 0.10423384680638834*eta);
eqSpin = (S*(0.00027180386951683135 - 0.00002585252361022052*S + eta4*(-0.0006807631931297156 + 0.022386313074011715*S - 0.0230825153005985*S2) + eta2*(0.00036556167661117023 - 0.000010021140796150737*S - 0.00038216081981505285*S2) + eta*(0.00024422562796266645 - 0.00001049013062611254*S - 0.00035182990586857726*S2) + eta3*(-0.0005418851224505745 + 0.000030679548774047616*S + 4.038390455349854e-6*S2) - 0.00007547517256664526*S2))/(0.026666543809890402 + (-0.014590539285641243 - 0.012429476486138982*eta + 1.4861197211952053*eta4 + 0.025066696514373803*eta2 + 0.005146809717492324*eta3)*S + (-0.0058684526275074025 - 0.02876774751921441*eta - 2.551566872093786*eta4 - 0.019641378027236502*eta2 - 0.001956646166089053*eta3)*S2 + (0.003507640638496499 + 0.014176504653145768*eta + 1.*eta4 + 0.012622225233586283*eta2 - 0.00767768214056772*eta3)*S3);
uneqSpin = dchi2*(0.00034375176678815234 + 0.000016343732281057392*eta)*eta2 + dchi*delta*eta*(0.08064665214195679*eta2 + eta*(-0.028476219509487793 - 0.005746537021035632*S) - 0.0011713735642446144*S);
return (noSpin + eqSpin + uneqSpin);
}
function XLALSimIMRPhenomXchiPNHat(eta, chi1L, chi2L) {
let delta = sqrt(1.0 - 4.0*eta);
let mm1 = 0.5*(1.0 + delta);
let mm2 = 0.5*(1.0 - delta);
let chi_eff = (mm1*chi1L + mm2*chi2L);
return (chi_eff - (38.0/113.0)*eta*(chi1L + chi2L) ) / (1.0 - (76.0*eta/113.0));
}
function evaluate_QNMfit_fdamp22(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
let x6= x3*x3;
return_val = (0.014158792290965177 - 0.036989395871554566*finalDimlessSpin + 0.026822526296575368*x2 + 0.0008490933750566702*x3 - 0.004843996907020524*x4 - 0.00014745235759327472*x5 + 0.0001504546201236794*x6)/(1 - 2.5900842798681376*finalDimlessSpin + 1.8952576220623967*x2 - 0.31416610693042507*x4 + 0.009002719412204133*x6);
return return_val;
}
function evaluate_QNMfit_fring22(finalDimlessSpin) {
let return_val;
let x2= finalDimlessSpin*finalDimlessSpin;
let x3= x2*finalDimlessSpin;
let x4= x2*x2;
let x5= x3*x2;
let x6= x3*x3;
let x7= x4*x3;
return_val = (0.05947169566573468 - 0.14989771215394762*finalDimlessSpin + 0.09535606290986028*x2 + 0.02260924869042963*x3 - 0.02501704155363241*x4 - 0.005852438240997211*x5 + 0.0027489038393367993*x6 + 0.0005821983163192694*x7)/(1 - 2.8570126619966296*finalDimlessSpin + 2.373335413978394*x2 - 0.6036964688511505*x4 + 0.0873798215084077*x6);
return return_val;
}
function XLALSimIMRPhenomXFinalSpin2017(eta, chi1L, chi2L) {
let delta = sqrt(1.0 - 4.0*eta);
let m1 = 0.5 * (1.0 + delta);
let m2 = 0.5 * (1.0 - delta);
let m1Sq = m1*m1;
let m2Sq = m2*m2;
let eta2 = eta*eta;
let eta3 = eta2*eta;
let S = XLALSimIMRPhenomXSTotR(eta,chi1L,chi2L);
let S2 = S*S;
let S3 = S2*S;
let dchi = chi1L - chi2L;
let dchi2 = dchi*dchi;
let noSpin, eqSpin, uneqSpin;
noSpin = (3.4641016151377544*eta + 20.0830030082033*eta2 - 12.333573402277912*eta3)/(1 + 7.2388440419467335*eta);
eqSpin = (m1Sq + m2Sq)*S
+ ((-0.8561951310209386*eta - 0.09939065676370885*eta2 + 1.668810429851045*eta3)*S
+ (0.5881660363307388*eta - 2.149269067519131*eta2 + 3.4768263932898678*eta3)*S2
+ (0.142443244743048*eta - 0.9598353840147513*eta2 + 1.9595643107593743*eta3)*S3)
/ (1 + (-0.9142232693081653 + 2.3191363426522633*eta - 9.710576749140989*eta3)*S);
uneqSpin = 0.3223660562764661*dchi*delta*(1 + 9.332575956437443*eta)*eta2
- 0.059808322561702126*dchi2*eta3
+ 2.3170397514509933*dchi*delta*(1 - 3.2624649875884852*eta)*eta3*S;
return (noSpin + eqSpin + uneqSpin);
}
function XLALSimIMRPhenomXSTotR(eta, chi1L, chi2L) {
let delta = sqrt(1.0 - 4.0*eta);
let m1 = 0.5*(1 + delta);
let m2 = 0.5*(1 - delta);
let m1s = m1*m1;
let m2s = m2*m2;
return ((m1s * chi1L + m2s * chi2L) / (m1s + m2s));
}
function XLALSimIMRPhenomXFinalMass2017(eta, chi1L, chi2L) {
let delta = sqrt(1.0 - 4.0*eta);
let eta2 = eta*eta;
let eta3 = eta2*eta;
let eta4 = eta3*eta;
let S = XLALSimIMRPhenomXSTotR(eta,chi1L,chi2L);
let S2 = S*S;
let S3 = S2*S;
let dchi = chi1L - chi2L;
let dchi2 = dchi*dchi;
let noSpin, eqSpin, uneqSpin;
noSpin = 0.057190958417936644*eta + 0.5609904135313374*eta2 - 0.84667563764404*eta3 + 3.145145224278187*eta4;
eqSpin = ((0.057190958417936644*eta + 0.5609904135313374*eta2 - 0.84667563764404*eta3 + 3.145145224278187*eta4)*
( 1
+ (-0.13084389181783257 - 1.1387311580238488*eta + 5.49074464410971*eta2)*S
+ (-0.17762802148331427 + 2.176667900182948*eta2)*S2
+ (-0.6320191645391563 + 4.952698546796005*eta - 10.023747993978121*eta2)*S3))
/ (1 + (-0.9919475346968611 + 0.367620218664352*eta + 4.274567337924067*eta2)*S);
eqSpin = eqSpin - noSpin;
uneqSpin = - 0.09803730445895877*dchi*delta*(1 - 3.2283713377939134*eta)*eta2
+ 0.01118530335431078*dchi2*eta3
- 0.01978238971523653*dchi*delta*(1 - 4.91667749015812*eta)*eta*S;
return (1.0 - (noSpin + eqSpin + uneqSpin));
}
function XLALSimIMRPhenomXUtilsHztoMf(fHz, Mtot_Msun) {
return fHz * (LAL_MTSUN_SI * Mtot_Msun);
}
function XLALSimIMRPhenomXdchi(chi1L, chi2L) {
return chi1L - chi2L;
}
function XLALSimIMRPhenomXchiEff(eta, chi1L, chi2L) {
let delta = sqrt(1.0 - 4.0*eta);
let mm1 = 0.5*(1+delta);
let mm2 = 0.5*(1-delta);
return (mm1*chi1L + mm2*chi2L);
}
function IMRPhenomX_InternalNudge(x, X, epsilon) {
if (X != 0.0) {
if (IMRPhenomX_ApproxEqual(x, X, epsilon)) {
x = X;
}
}
else {
if (fabs(x - X) < epsilon)
x = X;
}
}
function IMRPhenomX_ApproxEqual(x, y, epsilon) {
return !gsl_fcmp(x, y, epsilon);
}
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
