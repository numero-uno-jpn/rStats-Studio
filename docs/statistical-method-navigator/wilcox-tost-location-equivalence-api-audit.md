# Wilcoxon-based location-equivalence TOST — API audit

Audit date: 2026-12-21  
Studio branch: `feature/statistical-method-navigator`  
Pinned implementation: `@numero-uno-jpn/rstats@1.43.0`

## Scope and source evidence

The candidate is `wilcox-tost-location-equivalence`. The public export is `wilcoxTOST` from `@numero-uno-jpn/rstats/tests`, implemented in [`src/htest/tostExtra.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/tostExtra.ts). The export is listed in [`src/entries/tests.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts).

## Statistical target and interpretation

The method performs two one-sided Wilcoxon tests for equivalence of a location shift (two independent samples) or a centre of symmetry (one sample / paired samples). It reports a Hodges–Lehmann estimate and interval, plus a rank-based standardized effect size.

The location-shift interpretation is conditional on distributional shape assumptions:
- For independent samples, a common-shape/location-shift interpretation is needed. With arbitrary unequal shapes, the Wilcoxon–Mann–Whitney test is a distributional comparison, not a general test of median difference.
- For one-sample and paired data, symmetry of the centered observations/differences is needed to interpret the Hodges–Lehmann pseudomedian/median as the intended location parameter.

Do not route a mean-equivalence target to this method.

## Verified API contract

- Signature: `wilcoxTOST(x, y?, options)`. Omitting `y` selects one-sample signed-rank TOST. `paired: true` requires `y`; paired tests use signed ranks of `x - y`.
- `eqb` is required, or both `lowEqbound` and `highEqbound`. A single numeric `eqb=e` creates symmetric bounds `[-|e|, |e|]`; a two-value array is sorted to lower/upper. Bounds must be finite and ordered.
- The API does not require the interval to include zero, but emits a warning if it does not. For an equivalence recommendation, the Studio must require a justified lower bound below zero and upper bound above zero.
- `mu` is the prespecified reference shift/centre, default 0. The one-sided tests use `mu + lowerBound` and `mu + upperBound`; the reported location estimate and interval subtract `mu`.
- `alpha` is each one-sided test's level, default 0.05 and strictly in (0, 0.5). The dual interval confidence level is `1 - 2 * alpha`. The Navigator should require a prespecified supported alpha rather than silently rely on the default.
- `hypothesis`: EQU (default) or MET. This method ID is for EQU only; do not expose MET under it.
- `ses`: `rb` (default rank-biserial correlation), `odds`, `logodds`, or `cstat` (concordance probability). The effect is oriented positively when the first sample exceeds the second, or when the sample exceeds `mu`.
- NaN values are dropped. Paired observations with a NaN in either member are removed together. Input arrays must be numeric; invalid inputs and downstream Wilcoxon errors are thrown.
- The three tests use the normal approximation with continuity correction (`exact: false`, `correct: true`), including when there are ties. Do not describe the method as an exact Wilcoxon test.
- Result fields: `test`, `lower`, `upper` (statistic and p-value); `pValue` (maximum one-sided p-value for EQU); `bounds`; `location` (label, estimate, interval); `ses` (type, label, estimate, interval); `confLevel`, `method`, `hypothesis`, and `warnings`.

## Design and intake requirements

1. Confirm the scientific target is a location shift / centre of symmetry, not a mean or arbitrary distributional difference.
2. For independent groups, confirm independent units and justify a common-shape location-shift interpretation. Record Group 1 / Group 2 orientation.
3. For paired data, require one genuine same-unit pair per row and independent pairs. Confirm the columns measure the same construct in compatible units.
4. For one-sample and paired data, ask whether symmetry of centered observations/differences is scientifically defensible.
5. Require explicit finite lower/upper bounds with lower < 0 < upper, a source/rationale, and confirmation that the bounds were fixed before outcome review. Never derive them from observed data or sample SD.
6. Ask for `mu` and confirm it was prespecified. The estimate is relative to this reference.
7. Require an explicit missingness policy; do not silently drop incomplete pairs.
8. Show ties, zero differences, complete sample/pair counts, excluded observations, and the method's normal-approximation/continuity-correction status.

## Validation required before executable status

- The R 4.6.2 TOSTER oracle fixture `fixtures/wilcox-tost-rstats-1.43.0.json` contains independent, paired, one-sample, nonzero-`mu`, and alpha 0.10 cases, preserving all three test statistics/p-values, bounds, Hodges–Lehmann estimates/intervals, effect sizes/intervals, confidence levels, and warnings.
- Add error tests for missing bounds, reversed bounds, invalid alpha, paired without y, mismatched pair lengths, insufficient observations, and incomplete pairs without a prespecified policy.
- Add browser flows for independent, paired, and one-sample routes; verify the direction and `mu) handling against the fixture and explicitly show that one-sample/paired symmetry and independent common-shape assumptions were confirmed.
- Keep the method non-runnable until the adapter, intake, reference, and production-browser gates pass.

## Source links

- [rStats.js v1.43.0 implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/tostExtra.ts)
- [rStats.js v1.43.0 public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [Wilcoxon (1945), Individual Comparisons by Ranking Methods](https://doi.org/10.1093/biomet/32.3-4.80)
- [Hodges & Lehmann (1963), Estimates of Location Based on Rank Tests](https://doi.org/10.1214/aoms/1177704172)
