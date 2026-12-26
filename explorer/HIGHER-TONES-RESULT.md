# Higher tones: our result

**26 December 2026.** The question, the [rules](HIGHER-TONES-RULES.md) and [all choices](HIGHER-TONES-CHOICES.md) were public before anybody looked.

## The answer: no clear answer

A is the strength of the tone (3,3). 1 = as strong as Einstein's theory says, 0 = not there.

| 17 crashes together | A | 90% bar | 99.7% bar |
|---|---|---|---|
| **Main answer** | **0.34** | 0.00 to 0.93 | 0.00 to 2.13 |
| The repeat, with another start number | 0.34 | 0.00 to 0.93 | 0.00 to 2.14 |

By our rules this means:

- **1 lies outside the 90% bar, but inside the 99.7% bar. So this is no clear answer.** It does not show that Einstein's theory is wrong, and it is not a hint either.
- **We cannot say that we hear this tone in these 17 crashes,** because 0 lies inside the 99.7% bar.
- With 99.7% certainty the tone is not more than 2.1 times as strong as the theory says.

No single crash says much: every one of the 17 bars reaches from 0 to 3 or more. The answers for each crash are in [this run](https://github.com/MaxiBahrami/black-hole/actions/runs/51993597885) and in `tools/tones`. To combine them again: `node tools/together.js tools/tones`.

## The warning example: all 20 crashes

With the three crashes with tilted spins, A would be 4.6 (90% bar 4.05 to 5.00). **This is wrong, and we expected it.** It comes from GW231123, one of the heaviest crashes, with fast and tilted spins. In our tests its short signal gave wrong answers of this kind, up to A = 5. The tests had shown that the answer from all 20 must not be used, and the rules said before that it never counts alone.

## Seen afterwards

These things we noticed after looking. They prove nothing, but it would not be honest to leave them out.

- **Our number is lower than we would expect.** We compared it with all our invented groups of 17 crashes. With A = 1, only 1 of 100 groups had the 1 as far out as the real one. With A = 0 it was 16 of 40. In the rules we wrote that 1 lies outside the 90% bar in 1 of 10 cases. That is how such a bar is usually meant, but in our tests it was only 1 of 100. The groups share the same pieces of real noise, so they are not fully independent.
- **It does not come from one crash.** Without any single one of them, A lies between 0.32 and 0.43. In 5 of these 17 cases the 90% bar reaches 1 or more.
- **The two known crashes say that the tone exists.** GW190814 and GW190412 have very unequal masses, so their higher tones are the loudest. Together they give 1.61 (90% bar 0.89 to 2.77), and 0 is far outside. The 17 crashes and these two together give 1.13 (0.78 to 1.51), which fits Einstein's theory.

So the most likely explanation is chance. A mistake of ours that the tests did not show is possible too.

## What would give a clear answer

More crashes, chosen by a rule before anybody looks, with the same program and the same rules. Crashes with very unequal masses help most.

## What this is not

It is our result, from one program without tilted spins. No physicist has reviewed the method yet. The search for what others have published must be done again before we call anything new.
