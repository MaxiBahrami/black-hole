# Are the higher tones as strong as Einstein's theory says?

**These rules were written on 25 December 2026, before anybody here looked at the higher tones of the 20 newer crashes.** They must not change after we have looked. If one of them turns out to be wrong, we say so openly and keep the old one next to the new one.

## The question

A crash of two black holes has one main tone and several weaker, higher ones. Einstein's theory says exactly how strong the higher tones are. We measure one number, **A**, for the strongest of them, the tone (3,3):

- A = 1: as strong as Einstein's theory says
- A = 0: the tone is not there
- A = 2: twice as strong

A can be anything from 0 to 5, and before looking every value counts the same. The masses, spins, distance, tilt and direction are measured at the same time, as always. The other tones stay as the theory says.

## Which crashes

The 20 crashes in `tools/twenty.txt`, chosen by a fixed rule before we measured them. No crash may be taken out because of its result.

- **Main answer: 17 crashes together.** Three are left out here, because published papers report tilted spins and our wave formula has none: GW231123_135430, GW241011_233834 and GW241127_061008.
- **Second answer: all 20 together.** It is more exact, but it can be wrong because of the tilted spins. It never counts alone.

## What we expect

Calculated from official values only. If Einstein is right, the 17 crashes should give A = 1 with an error bar of about ± 0.3 to 0.5, and all 20 about ± 0.2 to 0.3. **So we can only see a big difference, not a small one.** The most likely result by far is that Einstein is right.

## Tests that must pass first

With invented crashes only. Until all four pass, nobody looks at the real ones.

1. **Honest error bars.** Invented crashes with A = 1 in real noise: the truth must lie inside the 90% bar in about 90 of 100 cases.
2. **It can see a difference.** Invented crashes with A = 0 and A = 2 must give 0 and 2, inside their bars.
3. **Tilted spins.** LIGO's own program invents crashes with tilted spins and A = 1. We write down how far that moves our answer. If it is more than half an error bar, the second answer is only shown as a warning example.
4. **Known crashes.** GW190814 and GW190412 were tested by others, and Einstein was right. Our answer must agree.

## What the result means

| Main answer (17 crashes) | What we say |
|---|---|
| 1 lies inside the 90% bar | Einstein's theory holds here, and our bar says how exactly |
| 1 lies outside the 90% bar, but inside the 99.7% bar | No clear answer. This happens by chance in 1 of 10 cases |
| 1 lies outside the 99.7% bar | A hint. First we look for our own mistake, with the list below |

We say "we hear the higher tones" only if 0 lies outside the 99.7% bar.

## If there is a hint: try to destroy it

1 must stay outside the 95% bar in every one of these repeats. If one of them fails, the hint is gone, and we say that too.

1. Other start numbers.
2. Without each single crash, one after the other.
3. Without each single detector.
4. With the noise measured from another piece of the recording.
5. Without the crashes for which the page shows a warning.
6. For GW241127 without the tones below 50 hertz in Livingston. LIGO reports a disturbance there.
7. With invented crashes from another wave formula (SEOBNRv4HM).

Even then it is a hint, not a discovery. It becomes more only when somebody else finds the same with another program.

## What we promise

- We publish the result, whatever it is.
- There is one main question. Everything else we notice on the way is called "seen afterwards" and proves nothing.
- We say "our result", and that no physicist has reviewed the method yet.

## What others have done

- LIGO, Virgo and KAGRA made this test for crashes up to the first part of the fourth run ([arXiv:2603.19019](https://arxiv.org/abs/2603.19019)).
- For the second part they left it out, because it is weak with today's data and works for few crashes ([arXiv:2607.19293](https://arxiv.org/abs/2607.19293)).
- GW241011 was tested alone, and Einstein was right ([arXiv:2511.11886](https://arxiv.org/abs/2511.11886)). So for that crash we already know an answer.
- We have not found a combined answer for the crashes since April 2024. We search again just before we publish.
