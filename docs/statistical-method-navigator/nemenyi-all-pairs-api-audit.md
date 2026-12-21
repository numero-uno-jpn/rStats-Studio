# Nemenyi all-pairs post-hoc API audit

Updated: 2026-12-21  
Pinned implementation: rStats.js v1.43.0  
Reference data: R 4.6.2, PMCMRplus 1.9.12, InsectSprays

## Target and design

Nemenyi's one-way all-pairs procedure compares every pair of independent groups using differences in pooled mean ranks. It is a simultaneous all-pairs rank comparison, not a raw-scale mean or generic median-difference test. It requires at least three groups for this Navigator route and a scientifically meaningful outcome ordering.

The Navigator should require the user to identify Nemenyi as the prespecified post-hoc procedure, confirm the all-pairs family, confirm independent observational units, and specify the omnibus Kruskal–Wallis gate and alpha before presenting confirmatory pairwise results. The public API itself does not calculate the Kruskal–Wallis omnibus test; the Navigator must calculate that separately and withhold post-hoc contrasts when the prespecified gate is not rejected.

## Verified public API

- Public export: `kwAllPairsNemenyiTest` from the pinned rStats.js `tests` entry.
- Signature: `kwAllPairsNemenyiTest(x, g, { dist })`; the default is `dist: "Tukey"`.
- `dist: "Tukey"` returns the Tukey-Kramer-Nemenyi statistic (studentized range, k means, infinite df). Its p-values are single-step familywise probabilities. The approximation does **not** correct for ties; the API emits a warning when ties are present.
- `dist: "Chisquare"` returns the squared standardized mean-rank statistic divided by Sachs's tie factor, with a chi-square reference distribution on k−1 df. This branch applies the tie correction and emits a distinct warning when ties are present.
- The result uses lower-triangular `statistic` and `pValue` matrices, with `rowNames` for groups 2..k and `colNames` for groups 1..k−1. The diagonal/upper triangle are NaN.
- The API reports `pAdjustMethod: "single-step"`; there is no separate p-adjustment option. Both approximations are two-sided.
- The result does not provide a median-difference confidence interval.

## R 4.6.2 oracle and independent formula check

The fixture `fixtures/nemenyi-all-pairs-guide06-rstats-1.43.0.json` uses the InsectSprays example from rStats.js Analysis Guide 6. The pinned guide test compares `kwAllPairsNemenyiTest(count, spray)` with the R 4.6.2 PMCMRplus fixture. Its Tukey p-value matrix is therefore an R oracle, with the guide test's stated studentized-range tolerance.

The same fixture contains a separate `Chisquare` check. Its statistic matrix is derived from the published Sachs tie factor and its p-values were independently evaluated with SciPy 1.17.0's chi-square survival function. This second set is explicitly **not** represented as an R oracle.

## Navigator constraints

- Three or more independent groups; paired, repeated, clustered, or nested observations abstain.
- Continuous or ordinal outcomes are eligible only after scientific measurement-scale confirmation; ordinal outcomes additionally require a complete confirmed category order.
- The scientific target is pairwise pooled mean-rank comparison, not a mean or median difference.
- Nemenyi must be selected as the prespecified post-hoc procedure; the all-pairs family and Kruskal–Wallis gate must be prespecified independently of observed p-values.
- Missing outcome/group rows are omitted only under a prespecified complete-case policy.
- The selected approximation must be explicit. If Tukey is selected with ties, the uncorrected-for-ties warning must remain visible. Chisquare applies Sachs's tie correction.
- Do not select Nemenyi because its p-values are more favourable than Dunn or Conover.

## Sources

- rStats.js v1.43.0 source and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/conoverNemenyi.ts
- Public export: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- R 4.6.2 guide fixture: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/guide06.json
- Guide regression test: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/guide06.test.ts
- Analysis guide: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/06-posthoc-agreement-diagnosis.md
- Nemenyi, P. (1963). Distribution-free Multiple Comparisons. Ph.D. thesis, Princeton University.
