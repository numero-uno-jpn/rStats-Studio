# Steel many-to-one rank-sum API audit

Date: 2026-12-21  
Pinned dependency: `@numero-uno-jpn/rstats@1.43.0`  
Public entry: `@numero-uno-jpn/rstats/tests`  
Public export: `manyOneUTest`

## Verified public contract

Source: [`src/htest/multipleComparisons.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts); public re-export: [`src/entries/tests.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts).

- Signature: `manyOneUTest(x, g, options?)`; numeric response values and parallel group labels.
- Options are `alternative` and `pAdjustMethod`; defaults are two-sided and `single-step`. Single-step requires at least three groups. The Navigator will request `single-step` and collect a prespecified direction.
- Shared `layout()` sorts group labels; the first sorted label is the control. The adapter must encode the selected control under a synthetic label that sorts first and preserve observation alignment.
- Each treatment-control pair is ranked separately using midranks. The API computes pairwise Mann–Whitney U statistics internally, uses tie-corrected U variance, and returns signed standardized z statistics (positive when treatment values tend to rank higher than control). It does not return the raw U statistics.
- The single-step p-values are exact simultaneous normal probabilities for correlations `rho_ij=sqrt(lambda_i lambda_j)`, with `lambda_j=n_j/(n_j+n_0)`. This is a normal approximation to the pairwise U statistics, not Steel's original exact critical-value-table procedure.
- The API's `manyOne()` result includes one-column statistic and p-value matrices, treatment row names, control column name, `pAdjustMethod`, and a warnings array. The current `manyOneUTest` path does not emit a tie warning; tie correction is applied internally.
- The result does not expose raw U statistics, confidence intervals, or raw-scale mean/median differences.
- Alternative `pAdjustMethod` values adjust marginal normal p-values. The Navigator route fixes `single-step` for simultaneous many-to-one inference.

## Navigator eligibility and interpretation

- Continuous or ordinal outcome with explicit measurement-scale confirmation. For ordinal outcomes, every observed category must be included in the explicitly confirmed order; numeric codes preserve order only.
- At least three independent groups: one explicitly selected control and at least two treatments.
- A prespecified treatment-versus-control family; not an all-pairs family.
- A prespecified direction for each treatment-control rank comparison. One-sided direction must not be inferred from observed values.
- Explicit missingness policy. The adapter must show excluded rows and preserve outcome/group alignment.
- Re-encode the selected control as the first sorted API group label and map output labels back to user-visible levels.
- Ask whether group distribution shapes are sufficiently comparable for a location-shift interpretation. If not or unsure, interpret only as a stochastic/rank comparison, not as a pure median difference.
- Show group sizes and warn that the implementation is a normal approximation; severe imbalance may affect calibration. Do not claim original Steel exact-table inference.

The adapter may validate, recode ordinal values using the confirmed order, reorder groups, count exclusions, and format returned matrices. It must not calculate pairwise ranks, U statistics, tie-corrected variances, z statistics, correlation parameters, simultaneous probabilities, p-values, or confidence intervals locally.

## Source example and independent numerical reference

The pinned TSDoc example uses:
- control a: `[1.2, 2.3, 1.8]`
- treatment b: `[2.9, 3.1, 3.6]`
- treatment c: `[4.0, 4.4, 5.2]`

The documented z statistics are 1.9639610121239315 for both treatment-control comparisons. The two-sided single-step p-values are 0.08993551204759488 for both.

An independent SciPy 1.17.0 bivariate-normal rectangle-probability calculation with correlation 0.5 yields p=0.08993551204759465 for both comparisons. This is an independent numerical cross-check, not an R oracle fixture.

## Evidence

- Steel, R. G. D. (1959). A Multiple Comparison Rank Sum Test: Treatments versus Control. *Biometrics*, 15(4), 560–572. https://doi.org/10.2307/2527654
- rStats.js v1.43.0 implementation and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts
- rStats.js v1.43.0 public tests entry: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- PMCMRplus `manyOneUTest` documentation: https://rdrr.io/cran/PMCMRplus/man/manyOneUTest.html
- SciPy multivariate normal reference: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.multivariate_normal.html

## Status

Source/API audit complete. The method remains `needs-integration` / `not-integrated` until adapter tests and production-catalog browser verification pass.
