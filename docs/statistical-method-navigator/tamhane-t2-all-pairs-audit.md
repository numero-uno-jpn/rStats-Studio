# Tamhane T2 all-pairs API audit

Date: 2026-12-21  
Pinned dependency: `@numero-uno-jpn/rstats@1.43.0`  
Public entry: `tests.tamhaneT2Test`

## Verified public API contract

Source: [`src/htest/multipleComparisons.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts)  
Entry export: [`src/entries/tests.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)

- The public function accepts `tamhaneT2Test(x, g, options)`; `x` is the numeric response and `g` contains parallel group labels. The function also accepts a list of samples without `g`, but the Studio adapter should use its column-oriented data contract.
- Group labels are ordered using the library's factor-like sorted-label convention. The result is a lower-triangular all-pairs table: rows represent groups 2..k, columns groups 1..k-1, and cells above the diagonal are `NaN`.
- `welch` defaults to `true`, selecting Tamhane T2 with pair-specific Welch–Satterthwaite degrees of freedom. `welch: false` selects T2' with pooled pairwise degrees of freedom (n_i+n_j-2); it is not the default for heteroscedastic data.
- For each pair, the signed statistic is the difference in group means divided by the square root of the sum of the two estimated variance-over-sample-size terms.
- Two-sided raw t probabilities use the pair-specific degrees of freedom. The familywise p-values use the Sidak transformation over all (m=k(k-1)/2) pairwise comparisons.
- The returned `PMCMRResult` includes `method`, lower-triangular `statistic` and `pValue`, `rowNames`, `colNames`, `pAdjustMethod` (`T2 (Sidak)` or `T2' (Sidak)`), and `warnings`. It does not return simultaneous confidence intervals or per-comparison degrees of freedom.
- The public `tests` entry re-exports `tamhaneT2Test`; the export is present in the pinned 1.43.0 package entry.

## Independent numerical reference

The Studio integration fixture uses three deliberately unequal groups:

- A: `[1.2, 2.4, 3.1, 4.8]`
- B: `[2.0, 3.7, 4.1, 8.3, 9.0]`
- C: `[0.5, 1.3, 1.8, 2.1, 3.0, 4.5]`

Independent SciPy 1.17.0 calculations using pairwise Welch standard errors, Welch–Satterthwaite degrees of freedom, two-sided t tails, and the Sidak family adjustment give:

| Pair (row − column) | t | df | Sidak p |
|---|---:|---:|---:|
| B − A | 1.6289271916008738 | 6.043666629756397 | 0.3947066397807840 |
| C − A | -0.7145791732318524 | 6.220866197834114 | 0.8755938878546082 |
| C − B | -2.1699045987617260 | 5.384156130323149 | 0.2168835984152783 |

This is an independently calculated numerical cross-check of the documented formula, not an R oracle or a claim that the Studio computes these quantities itself. The Studio must delegate inference to the pinned rStats.js export.

## Navigator eligibility and guardrails

- The target is the complete family of all pairwise raw-scale population mean differences, not treatment-versus-control only.
- Require at least three independent groups for this route, at least two complete observations per group to estimate each variance, and an explicitly confirmed continuous outcome.
- Require independent observational units and a prespecified all-pairs comparison family with Tamhane T2 named before outcome inspection.
- The default execution is `welch: true`. Do not silently select T2' or choose between Tamhane T2 and Games–Howell based on observed p-values.
- Missing outcome/group rows may be excluded only under an explicitly prespecified complete-case policy; report valid and excluded counts by group.
- Show group means, SDs, sample sizes, and the pairwise statistics/p-values. Do not fabricate confidence intervals or per-pair df that the API does not return.
- Do not use for paired, repeated, or clustered observations; ordinal/binary outcomes; many-to-one families; or equivalence claims. A non-significant result is not evidence of equivalence.
- Normality and outlier diagnostics are interpretive cautions, especially for small samples; do not turn a normality test into an automatic method switch.

## Not covered by this audit

This audit does not implement Games–Howell, pooled-variance Tukey, all-pairs rank tests, many-to-one unequal-variance comparisons, or confidence intervals. Each requires its own explicit route and API/result audit.
