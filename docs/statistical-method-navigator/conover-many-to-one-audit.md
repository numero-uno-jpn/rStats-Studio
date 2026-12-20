# Conover many-to-one API audit

Date: 2026-12-21  
Pinned dependency: `@numero-uno-jpn/rstats@1.43.0`  
Public entry: `@numero-uno-jpn/rstats/tests`  
Public export: `kwManyOneConoverTest`

## Verified public contract

Source: [`src/htest/conoverNemenyi.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/conoverNemenyi.ts); public re-export: [`src/entries/tests.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts).

- Signature: `kwManyOneConoverTest(x, g, options?)`; numeric response values and parallel group labels.
- Accepted options are `alternative` and `pAdjustMethod`. Defaults are `alternative: "two.sided"` and `pAdjustMethod: "single-step"`. The Navigator will request `single-step` and collect a prespecified direction; it will not silently substitute marginal t-p adjustments.
- The shared `layout()` drops NaN responses and missing group labels, then sorts group labels. The first sorted label is the control. The adapter must encode the selected control under a synthetic label that sorts first, preserving row alignment and mapping result labels back to the actual levels.
- `oneWayRanks()` computes pooled average ranks `R_j`, within-group rank residual sum of squares `SS_W`, and tie presence. With `df=N-k`, `s²=SS_W/df`, the treatment-control statistic is `t_j=(R_j-R_0)/sqrt(s²(1/n_j+1/n_0))`.
- For single-step inference, the simultaneous probabilities use a multivariate t with `N-k` degrees of freedom and Dunnett correlations `rho_ij=sqrt(lambda_i lambda_j)`, where `lambda_j=n_j/(n_j+n_0)`. Two-sided p-values are `P(max |T_i| >= |t_j|)`. This is a multivariate-t reference, unlike Dunn's multivariate-normal reference.
- If ties are present, the API returns a warning: `Ties are present. Quantiles were corrected for ties.` The warning must be displayed.
- With non-single-step `pAdjustMethod`, the API adjusts marginal t-distribution p-values. The Navigator route fixes `single-step` to preserve the simultaneous many-to-one procedure.
- The `PMCMRResult` contains one-column t-statistic and p-value matrices, treatment row names, control column name, `pAdjustMethod`, `dist: "t"`, `parameter: [k-1, N-k]`, `alternative`, and warnings. It does not return confidence intervals or raw-scale mean/median differences.
- The source notes that with only two groups the function reduces to a single t test; the Navigator requires at least three groups.

## Navigator eligibility and adapter requirements

- Continuous or ordinal outcome with explicit measurement-scale confirmation. For ordinal outcomes, every observed category must be included in the explicitly confirmed order; numeric codes preserve order only.
- At least three independent groups: one explicitly selected control and at least two treatments.
- A prespecified treatment-versus-control family and Conover as the prespecified rank post-hoc procedure.
- A rejected prespecified Kruskal–Wallis omnibus test.
- A prespecified direction for each treatment mean-rank minus control mean-rank contrast. One-sided direction must not be inferred from observed ranks.
- Explicit missingness policy. The adapter must show excluded rows and preserve outcome/group alignment.
- Re-encode the selected control as the first sorted API group label; preserve treatment order and map result labels back to user-visible group names.
- Request `pAdjustMethod: "single-step"`; other API adjustment methods are not exposed by this Navigator route.

The adapter may validate, recode ordinal values using the confirmed order, reorder groups, count exclusions, and format returned matrices. It must not calculate pooled ranks, rank residual sums of squares, t statistics, degrees of freedom, Dunnett correlations, simultaneous probabilities, p-values, or confidence intervals locally.

## Source example and independent numerical reference

The pinned TSDoc example uses:
- control a: `[1.2, 2.3, 1.8]`
- treatment b: `[2.9, 3.1, 3.6]`
- treatment c: `[4.0, 4.4, 5.2]`

The documented t statistics are 3.6742346141747673 and 7.3484692283495345; two-sided single-step p-values are 0.018423785554187288 and 0.0005886946524896095.

An independent SciPy 1.17.0 one-dimensional conditional-t integration of the bivariate-t rectangle probability yields p-values 0.018423785554187333 and 0.0005886946524896741. This is an independent numerical cross-check, not an R oracle fixture.

## Evidence

- Conover, W. J. (1999). Practical Nonparametric Statistics (3rd ed.). Wiley. https://www.wiley.com/en-us/Practical%2BNonparametric%2BStatistics%2C%2B3rd%2BEdition-p-9780471160687
- rStats.js v1.43.0 implementation and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/conoverNemenyi.ts
- rStats.js v1.43.0 public tests entry: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- PMCMRplus quick reference guide: https://ctan.stat.unipd.it/web/packages/PMCMRplus/vignettes/QuickReferenceGuide.html
- SciPy Student-t and integration references: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.t.html

## Status

**Implemented and production-browser-verified**

- The method record is `implemented` / `implemented-and-verified` for the pinned rStats.js v1.43.0 public export.
- Node.js and the production-catalog Chromium flow passed in GitHub Actions run [50647489425](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50647489425). The browser test used production method metadata with no test-server status override.
- The browser output matched the pinned TSDoc example and independent SciPy 1.17.0 conditional-t reference; it verified the selected control, single-step adjustment, degrees of freedom, and multivariate-t reference display.
- The route requires a prespecified family, explicit control, Conover as the rank post-hoc procedure, a rejected Kruskal–Wallis omnibus result, and a prespecified rank-direction alternative.
- The independent SciPy fixture is not an R oracle fixture; no R equivalence is claimed.
