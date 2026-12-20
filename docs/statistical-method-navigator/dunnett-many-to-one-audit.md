# Dunnett many-to-one API audit

Date: 2026-12-21  
Pinned dependency: `@numero-uno-jpn/rstats@1.43.0`  
Public entry: `@numero-uno-jpn/rstats/tests`  
Public export: `dunnettTest`

## Verified public contract

Source: [`src/htest/multipleComparisons.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts); public re-export: [`src/entries/tests.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts).

- Signature: `dunnettTest(x, g, options?)`; `x) is a numeric response vector and `g` is a parallel group-label vector.
- The only accepted option is `alternative`; the default is `two.sided`. The API does not expose a p-adjustment option because it computes the simultaneous multivariate-t probabilities directly.
- `layout()` delegates to `labelledGroups()`. Observations with NaN responses or missing group labels are dropped; group labels are sorted before the procedure is run.
- The first sorted group label is the control. There is no separate control argument. The adapter must therefore transform the selected control to the first group in the exact data passed to the API, rather than relying on the natural alphabetical/numeric order.
- The returned `PMCMRResult` contains the method label, a one-column statistic matrix and one-column p-value matrix (one row per treatment versus control), row/column labels, `pAdjustMethod: "single-step"`, and warnings.
- The statistic is each treatment mean minus the control mean, divided by the pooled within-group standard error. The p-values use the simultaneous multivariate-t distribution, not independent unadjusted t tests.
- The pooled residual degrees of freedom are `N-k`. The implementation throws if residual degrees of freedom are zero or pooled within-group sum of squares is zero. The API does not itself establish the scientific validity of the common-variance model.
- The result contains no confidence intervals or separate effect-estimate field; the statistic and p-value matrices must not be presented as if they included either.
- The current public `tests` entry re-exports `dunnettTest`; this is not a private/subpath-only API.

## Navigator eligibility and adapter requirements

The existing method record and rules require:
- A continuous outcome and at least three independent groups (one control plus at least two treatments).
- One independent observational unit per row; paired, repeated, and clustered designs are ineligible.
- A common pooled within-group variance model that the user explicitly accepts. Do not use Levene/Bartlett p-values as automatic gates.
- A treatment-versus-control family specified before outcome inspection. This is not an all-pairs procedure.
- Explicit identification of the control and explicit alternative direction. One-sided direction must be prespecified.
- A prespecified complete-case policy when the selected outcome or group label is missing.
- A control-first transformation after selection, preserving all other group labels and the response-to-group alignment. The UI must show the actual control and resulting treatment order.

The adapter may validate and reorder inputs, count exclusions, and format the returned matrices. It must not calculate pooled variance, standard errors, t statistics, simultaneous probabilities, p-values, or confidence intervals locally.

## Source example and numerical-validation boundary

The pinned source TSDoc uses three groups with three observations each:
- control a: `[1.2, 2.3, 1.8]`
- treatment b: `[2.9, 3.1, 3.6]`
- treatment c: `[4.0, 4.4, 5.2]`

The documented two-sided p-values are approximately 0.026103399464872296 (b vs a) and 0.0011111316275120736 (c vs a). This is a source example, not an independent R reference fixture. It is sufficient to pin the expected public result shape and orientation, but not to mark Studio execution as verified.

An independent SciPy 1.17.0 cross-check is now recorded in [`fixtures/dunnett-scipy-1.17.0.json`](../../fixtures/dunnett-scipy-1.17.0.json). The pooled t statistics agree to numerical precision; the simultaneous p-values differ slightly between the independent integration implementations and are compared with an absolute tolerance of 1e-4. This is an independent-library check, not an R oracle fixture. Adapter tests now cover control-first reordering, alternative forwarding, missingness, and malformed result shapes. Before enabling the method, add a production-catalog Chromium run against the exact pinned bundle and test each supported alternative, insufficient residual degrees of freedom, and zero pooled variance.

## Evidence

- Dunnett, C. W. (1955). A Multiple Comparison Procedure for Comparing Several Treatments with a Control. *Journal of the American Statistical Association*, 50(272), 1096–1121. https://doi.org/10.1080/01621459.1955.10501294
- rStats.js v1.43.0 source and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts
- rStats.js v1.43.0 public tests entry: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- SciPy `stats.dunnett` documentation for an independently implemented comparison of the same inferential family: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.dunnett.html

## Status

<badge>Implemented and browser-verified</badge>

- The production method record now marks Studio execution as `implemented-and-verified` for the pinned rStats.js v1.43.0 public export.
- The production-catalog Playwright run passed the exact rStats.js TSDoc example, control selection, contrast order, result matrices, group counts, single-step marker, assumption display, and independent SciPy 1.17.0 cross-check. GitHub Actions run: https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50644184585.
- The browser test ran against production metadata with no test-server status override.
- The separate R 4.6.2 oracle fixture is still absent. The independent SciPy comparison is explicitly tolerance-based; it does not claim R equivalence.
