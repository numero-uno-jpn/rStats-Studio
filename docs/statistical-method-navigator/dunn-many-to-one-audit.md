# Dunn many-to-one API audit

Date: 2026-12-21  
Pinned dependency: `@numero-uno-jpn/rstats@1.43.0`  
Public entry: `@numero-uno-jpn/rstats/tests`  
Public export: `kwManyOneDunnTest`

## Verified public contract

Source: [`src/htest/multipleComparisons.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts); public re-export: [`src/entries/tests.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts).

- Signature: `kwManyOneDunnTest(x, g, options?)`; numeric response values and parallel group labels.
- Accepted options are `pAdjustMethod` and `alternative`. Defaults are `pAdjustMethod: "single-step"` and `alternative: "two.sided"`. The Navigator will explicitly request `single-step` and collect a prespecified alternative; it will not silently switch to marginal p-value adjustments.
- The shared `layout()` drops NaN responses and missing group labels, then sorts group labels. The first sorted label is the control. The adapter must encode the selected control under a synthetic label that sorts first, preserving row alignment and mapping result labels back to the actual levels.
- `meanRanks()` computes pooled average ranks and the tie correction `C`. The variance term is `v = N(N+1)/12 - C`; the treatment-control statistic is `z_j = (Rbar_j - Rbar_0) / sqrt(v(1/n_0 + 1/n_j))`.
- For single-step inference, the simultaneous normal probabilities use correlation `rho_ij = sqrt(lambda_i lambda_j)`, where `lambda_j = n_j/(n_j+n_0)`. This is not the multivariate-t distribution used by Dunnett's mean procedure.
- If ties are present (`C !== 0`), the API returns a warning while applying the tie correction. The warning must be displayed, not suppressed.
- The `PMCMRResult` contains a one-column statistic matrix and one-column p-value matrix, treatment row names, control column name, `pAdjustMethod: "single-step"`, and warnings. It does not return confidence intervals or raw-scale mean/median differences.
- The default single-step p-values are exact simultaneous normal probabilities. The pinned TSDoc notes that the equivalent R PMCMRplus implementation approximates these probabilities by randomized integration.

## Navigator eligibility and adapter requirements

- Continuous or ordinal outcome with explicit measurement-scale confirmation. For ordinal outcomes, every observed category must be included in the explicitly confirmed order; numeric codes preserve order only and must not be interpreted as equal-interval measurements.
- At least three independent groups: one explicitly selected control and at least two treatments.
- A prespecified treatment-versus-control family; not an all-pairs family.
- A confirmed rank-based estimand, independent units, and a prespecified rank post-hoc procedure of Dunn.
- A prespecified direction for each treatment mean-rank minus control mean-rank contrast. One-sided direction must not be inferred from observed ranks.
- Explicit missingness policy. The adapter must show excluded rows and preserve the outcome/group alignment.
- Re-encode the selected control as the first sorted API group label; preserve original treatment order and map result row/column names back to user-visible group names.
- Request `pAdjustMethod: "single-step"`. The API's other p-adjustment options are not exposed by this Navigator route.

The adapter may validate, recode ordinal values using the confirmed order, reorder groups, count exclusions, and format returned matrices. It must not calculate pooled mean ranks, tie correction, z statistics, correlation parameters, simultaneous probabilities, p-values, or confidence intervals locally.

## Source example and independent numerical reference

The pinned TSDoc example uses:
- control a: `[1.2, 2.3, 1.8]`
- treatment b: `[2.9, 3.1, 3.6]`
- treatment c: `[4.0, 4.4, 5.2]`

The documented two-sided single-step p-values are approximately 0.30272579742071715 (b vs a) and 0.013938744281312318 (c vs a). The z statistics are approximately 1.3416407864998738 and 2.6832815729997477.

An independent SciPy 1.17.0 bivariate-normal rectangle-probability calculation for the same correlations and thresholds yields p-values 0.30272579742071715 and 0.013938744281312143. This is an independent numerical cross-check, not an R oracle fixture.

Before enabling the method, add adapter tests for non-alphabetical control selection, ordinal recoding, tie warnings, missingness, alternative forwarding, and malformed result shapes; then run a production-catalog Chromium check against the exact pinned bundle.

## Evidence

- Dunn, O. J. (1964). Multiple Comparisons Using Rank Sums. *Technometrics*, 6(3), 241–252. https://doi.org/10.1080/00401706.1964.10490181
- rStats.js v1.43.0 implementation and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts
- rStats.js v1.43.0 public tests entry: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- PMCMRplus quick reference guide: https://ctan.stat.unipd.it/web/packages/PMCMRplus/vignettes/QuickReferenceGuide.html
- SciPy multivariate normal reference: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.multivariate_normal.html

## Status

**Implemented and production-browser-verified**

- The method record is `implemented` / `implemented-and-verified` for the pinned rStats.js v1.43.0 public export.
- Node.js and the production-catalog Chromium flow passed in GitHub Actions run [50646085695](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50646085695). The browser run used the production method metadata with no test-server status override.
- The browser result matched the pinned TSDoc example and the independent SciPy 1.17.0 bivariate-normal reference; the UI displayed the selected control, single-step p-values, group counts, and Kruskal–Wallis prerequisite.
- The route requires a prespecified comparison family, an explicit control, Dunn as the prespecified rank post-hoc procedure, a rejected Kruskal–Wallis omnibus result, and a prespecified rank-direction alternative.
- The independent SciPy fixture is not an R oracle fixture; no R 4.6.2 comparison is claimed.
