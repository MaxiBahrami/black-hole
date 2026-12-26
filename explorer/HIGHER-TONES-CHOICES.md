# Higher tones: what the rules did not say

**Written on 26 December 2026, before anybody here looked at the higher tones of the 20 newer crashes.** The [rules](HIGHER-TONES-RULES.md) stay as they are. While we tested with invented crashes, we had to make choices that the rules do not name. Here they are, so that everybody can see that they were made before the result.

## Three choices

1. **The error bar is the shortest one that holds 90% (or 99.7%).** The usual bar leaves out 5% at each end, so it can never include 0, even when the tone is not there.
2. **The mass ratios are learned from the group.** How unequal are the two black holes of a pair usually? A wrong guess pulls A away from the truth. So the 17 crashes tell us this together with A: all powers of the mass ratio from -2 to 8 count the same before looking.
3. **Recordings with a loud disturbance do not count in the tests.** Loud means more than twice as loud as usual, somewhere in the 32 seconds. This happened in about 6 of 100 pieces of noise. None of the 20 real recordings is that loud (at most 1.25 times), so no real crash is left out. With the loud pieces, the tests would have failed.

## How we will look

- Every crash is measured with `tools/strength.js`: start number 1, four teams, 10,000 steps after the warm-up. If the teams do not agree (R above 1.05), that crash walks four times as long.
- Then all of them are measured again with start number 2. We tell both answers. The first one counts.
- The 17 crashes are combined with `Z.together`. The answer from all 20 is only a warning example, see below.
- Nobody looks before we know why very heavy invented crashes failed one check of the ordinary measurement (pull request 18).

## The four tests

The first two rounds found mistakes, and we repaired them. So these are the results of the third round, with new crashes. The pass marks were written down before it.

| Test | 17 crashes | All 20 |
|---|---|---|
| 1. A = 1: the truth is inside the 90% bar | 36 of 40 | 33 of 40 |
| 1. A = 1: false hints (1 outside the 99.7% bar, at most 1 allowed) | 1 of 40 | **2 of 40, failed** |
| 2. A = 0: the truth is inside | 19 of 20 | 18 of 20 |
| 2. A = 2: the truth is inside | 19 of 20 | 18 of 20 |
| 3. Tilted spins move the answer by | +0.24 ± 0.11, that is 0.26 of the bar's half-width | +0.27 ± 0.10, that is **0.53**, too much |
| 4. GW190814 and GW190412 together | 1.6, 90% bar 0.9 to 2.8: agrees with Einstein | |

So the main answer may be used. The answer from all 20 is only shown as a warning example, as the rules say. The reason is mostly GW231123: its signal is so short that noise can make a completely wrong wave fit better than the true one.

## What we expect now

The bars are wider than the rules expected: about ± 0.9 for the 17 crashes, not ± 0.3 to 0.5. In the tests with A = 1, 0 was outside the 99.7% bar in 28 of 40 groups. With A = 2, 1 was outside the 99.7% bar in 12 of 20 groups. With A = 0, it was in only 2 of 20. **So we would miss many real differences.** "Einstein fits" will mean "within a wide bar".

The runs: [A = 1](https://github.com/MaxiBahrami/black-hole/actions/runs/51847235371), [A = 1 again](https://github.com/MaxiBahrami/black-hole/actions/runs/51847244120), [A = 0](https://github.com/MaxiBahrami/black-hole/actions/runs/51847247552), [A = 2](https://github.com/MaxiBahrami/black-hole/actions/runs/51847251358), [tilted spins](https://github.com/MaxiBahrami/black-hole/actions/runs/51847239724), [any strength](https://github.com/MaxiBahrami/black-hole/actions/runs/51847259236), [like the known crashes](https://github.com/MaxiBahrami/black-hole/actions/runs/51847255601).

## Added later on 26 December 2026: the tests run once more

Still nobody has looked. While testing very heavy crashes we found a real mistake in the walk: one kind of step could not always be undone, and that is not allowed (`Z.there` in `measure.js`, `tests/walk.test.js`). The four tests above used this step. So they are repeated with the repaired walk and new crashes. **The pass marks stay the same:** with A = 1 the truth is inside the 90% bar in at least 31 of 40 groups and there is at most 1 false hint. With A = 0 and A = 2 it is inside in at least 15 of 20 groups. Tilted spins move the answer by at most half of the bar's half-width. The two known crashes agree with Einstein.

If the main answer fails now, nobody looks, even though it passed before.

## Added on 26 December 2026, before the tilted-spin test of this last round

The tilted-spin test stopped before it measured anything. Before it uses LIGO's waves, it checks that they are our waves when nothing is tilted, and for crashes like GW241011 they were only alike to 0.993 (we ask for 0.995).

**The reason is not our wave.** LIGO's formula without tilt (IMRPhenomXHM) and ours are alike to 0.99998 for the same crashes. LIGO's formula with tilt (IMRPhenomXPHM) can calculate the wobble in several ways. Its usual way (PrecVersion 300) is a little off as soon as the black holes spin, also when nothing is tilted. The newer way (320, SpinTaylor) is exactly the formula without tilt then, and it worked for 150 of 150 chance crashes. The runs: [tone by tone](https://github.com/MaxiBahrami/black-hole/actions/runs/51958486408), [which setting](https://github.com/MaxiBahrami/black-hole/actions/runs/51958684482), [a little tilt](https://github.com/MaxiBahrami/black-hole/actions/runs/51958939739).

**So this test now uses the newer way.** We decided this before any tilted result of this round existed. The third round used the usual way. Both limits stay the same: 0.995 for the check, and half of the bar's half-width for the test.

## The results of this last round

| Test | Allowed | 17 crashes | All 20 |
|---|---|---|---|
| 1. A = 1: the truth is inside the 90% bar | at least 31 of 40 | 39 of 40 | 38 of 40 |
| 1. A = 1: false hints | at most 1 of 40 | 0 | 1 |
| 2. A = 0: the truth is inside | at least 15 of 20 | 18 of 20 | 18 of 20 |
| 2. A = 2: the truth is inside | at least 15 of 20 | 18 of 20 | 15 of 20 |
| 3. Tilted spins move the answer by | at most 0.5 of the bar's half-width | -0.02 ± 0.10, that is 0.02 | +0.23 ± 0.09, that is **0.51, too much** |
| 4. GW190814 and GW190412 together | 1 inside the 90% bar | 1.61, bar 0.89 to 2.77 | |

**All four tests passed for the main answer.** So the 17 crashes are opened now. The answer from all 20 stays only a warning example.

With A = 1, 0 was outside the 99.7% bar in 21 of 40 groups. With A = 2, 1 was outside in 14 of 20. So we may well miss a real difference, or not be able to say that we hear the tone at all.

The runs: [A = 1](https://github.com/MaxiBahrami/black-hole/actions/runs/51936950777), [A = 1 again](https://github.com/MaxiBahrami/black-hole/actions/runs/51936956439), [A = 0](https://github.com/MaxiBahrami/black-hole/actions/runs/51936959514), [A = 2](https://github.com/MaxiBahrami/black-hole/actions/runs/51936962624), [tilted spins](https://github.com/MaxiBahrami/black-hole/actions/runs/51959121337), [any strength](https://github.com/MaxiBahrami/black-hole/actions/runs/51936968392), [like the known crashes](https://github.com/MaxiBahrami/black-hole/actions/runs/51936965615).

`tools/together.js` combines the crashes and says what the result means. We wrote it before looking, and it gave the same numbers as our test program for 80 of 80 groups of invented crashes. `.github/workflows/real-tones.yml` measures the real ones.
