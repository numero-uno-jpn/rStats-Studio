# One-sample continuity-corrected proportion test — source audit

Audit date: 2026-12-20  
Pinned implementation: rStats.js v1.43.0  
Method record: `one-sample-proportion-chi-square`

## Verified public API

- The root `tests` entry exports `propTest`.
- The one-sample count overload is `propTest(successes, trials, { p: p0, alternative, confLevel, correct: true })`.
- The reference probability `p` must be strictly between 0 and 1. The default is 0.5, so the Studio must pass the prespecified p₀ explicitly.
- `correct` defaults to true. The one-sample method uses Yates' continuity correction, reduced so it does not overshoot the observed-versus-expected gap.
- The statistic is Pearson's chi-square with df=1. One-sided alternatives use the signed square root of the statistic as a normal deviate.
- The confidence interval is a Wilson score interval with continuity correction (Newcombe method 4). This is not the exact Clopper–Pearson interval.
- rStats.js emits `Chi-squared approximation may be incorrect` when either expected count n p₀ or n(1−p₀) is below 5. The Navigator only offers this route when both are at least 5 and the asymptotic procedure was prespecified.
- The result contains method, alternative, X-squared statistic, df, p-value, observed proportion, null probability, confidence interval, and warnings.

## Statistical contract and design limits

- One independent Bernoulli trial per row, with a common success probability. Paired, clustered, repeated, or heterogeneous-probability trials are outside scope.
- Event/success category is explicitly selected from two observed binary levels. Missing outcomes are not failures; complete-case exclusion is allowed only if prespecified.
- The asymptotic continuity-corrected procedure must be prespecified. If not, the exact binomial method remains available; do not switch methods after examining observed outcomes.
- Both null expected counts n p₀ and n(1−p₀) must be at least 5. p₀ must be in (0,1).
- The observed proportion and continuity-corrected Wilson interval are reported; the interval is not Clopper–Pearson.

## Pinned numerical reference

The local fixture extracts case index 11 from rStats.js v1.43.0 `test/fixtures/propTest.json`, generated against R 4.6.2.

- Successes = 25; trials = 170; failures = 145.
- p₀=0.183; alternative = greater; confidence level = 0.99; continuity correction = true.
- Expected successes = 31.11; expected failures = 138.89.
- X-squared = 1.2382366514838381; df=1; p=0.86709441755184646.
- Observed proportion = 0.14705882352941177.
- Continuity-corrected Wilson 99% interval = [0.09243856304741678, 1].

## Primary sources

- [rStats.js v1.43.0 propTest implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/propTest.ts)
- [rStats.js v1.43.0 public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [rStats.js v1.43.0 R 4.6.2 reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/propTest.json)
- [Wilson (1927)](https://doi.org/10.1080/01621459.1927.10502953)
- [Newcombe (1998)](https://doi.org/10.1002/(SICI)1097-0258(19980430)17:8<857::AID-SIM777>3.0.CO;2-E)

At this audit stage, the API and reference values are source-checked. The Studio adapter is added; the profile-first production browser execution remains pending. The method must remain non-runnable until its reference result and warning gates pass in Chromium against production metadata.
