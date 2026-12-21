# Independent-group mean all-pairs API audit

Updated: 2026-12-22  
Pinned package: `@numero-uno-jpn/rstats@1.43.0`  
Source revision: tag `v1.43.0`

## Public exports

The public entry point exports `tests.tukeyTest(x, g)` and `tests.gamesHowellTest(x, g)`. Both are implemented in `src/htest/multipleComparisons.ts` and accept a numeric response vector `x` plus parallel group labels `g`. The shared `layout` helper groups observations by sorted labels and requires at least two observed groups. The Navigator route is intentionally stricter: at least three independent groups and a prespecified all-pairs family.

## Inferential distinction

### Tukey HSD / Tukey–Kramer

- Uses the pooled within-group variance and residual degrees of freedom (N-k).
- Uses the studentized-range distribution for single-step familywise inference.
- Supports unequal group sizes through the Tukey–Kramer standard error.
- The pinned implementation rejects zero pooled within-group variance, zero residual degrees of freedom, and fewer than two residual degrees of freedom for the studentized-range calculation.
- Result metadata reports `pAdjustMethod: "single-step"`.

### Games–Howell

- Uses pair-specific variance estimates and Welch–Satterthwaite degrees of freedom.
- Uses studentized-range probabilities for simultaneous all-pairs inference.
- Does not pool the within-group variance.
- The result metadata reports `pAdjustMethod: "none"`; this must not be misread as unadjusted marginal p-values. The returned probabilities are the procedure's studentized-range simultaneous probabilities.

## Result contract

Both return the PMCMR-style `PMCMRResult` with `method`, `statistic`, `pValue`, `rowNames`, `colNames`, `pAdjustMethod`, and `warnings`. Pairwise statistics and p-values are lower-triangular matrices; row labels are groups 2..k and column labels are groups 1..k−1, with `NaN` above the diagonal. Group labels are sorted by the public grouping helper, so an adapter must map labels back to the user's observed category names rather than assuming the source column's original order.

## Navigator eligibility

The candidate rules require a confirmed continuous outcome and mean-difference estimand; at least three independent groups; a confirmed group column; a prespecified all-pairs comparison scope and family; and a declared missingness policy compatible with complete-case input preparation. `commonVarianceAssumed = true` selects Tukey; `false` selects Games–Howell. Hard abstentions withhold the wrong variance procedure, either method when the all-pairs family is not prespecified, and both methods when the target is omnibus-only, many-to-one, or selected contrasts. The many-to-one scenario routes to Dunnett instead.

## Execution status and verification

Both methods are now `implemented` / `implemented-and-verified` in the method catalog.

- The guarded adapters construct aligned complete-case `x` and `g` arrays from confirmed column roles, enforce the continuous-scale, variance-model, all-pairs-family, and group-count requirements, and validate the public result's lower-triangle shape, labels, finite values, and warnings.
- Eight upstream R 4.6.2 / PMCMRplus cases cover balanced and unbalanced three-, four-, and five-group layouts for both methods. Statistics, p-value matrices, method metadata, and original group-label mapping match the reference fixture.
- The Node suite passed **429/429 tests**. The Chromium browser oracle passed all eight cases against the pinned rStats.js v1.43.0 public exports.
- GitHub Actions run [50914335761](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50914335761) passed the complete Navigator Node and Chromium suites.
- For Games–Howell, `pAdjustMethod: "none"` is preserved as API metadata; the returned p-values remain simultaneous studentized-range probabilities, not unadjusted marginal p-values.

Remaining edge coverage to add in future work includes constant within-group variance, extremely small groups, and explicit complete-case exclusion fixtures. Do not change the pinned package version without rerunning the R oracle and Chromium checks.

Source locations in the pinned rStats.js tag: `src/entries/tests.ts`; `src/htest/multipleComparisons.ts` (`gamesHowellTest`, `tukeyTest`, `PMCMRResult`, `layout`, and `pooled`).
