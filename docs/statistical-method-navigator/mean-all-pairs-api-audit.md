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

## Execution status and remaining verification

The two methods are recommendation candidates, but their method-catalog execution status remains `not-integrated`. No adapter, independent numerical oracle, or production Chromium execution has been claimed by this audit. Before marking either method executable:

1. Add a guarded adapter that constructs aligned complete-case `x` and `g` arrays from confirmed column roles.
2. Validate group counts, residual degrees of freedom, zero pooled variance, finite statistics/p-values, lower-triangle shape, and group-label mapping.
3. Compare numerical results with an independent R 4.6.2 / PMCMRplus fixture for balanced and unbalanced group sizes, unequal variances, ties, and boundary cases.
4. Exercise the production browser path and preserve API warnings.

Source locations in the pinned rStats.js tag: `src/entries/tests.ts`; `src/htest/multipleComparisons.ts` (`gamesHowellTest`, `tukeyTest`, `PMCMRResult`, `layout`, and `pooled`).
