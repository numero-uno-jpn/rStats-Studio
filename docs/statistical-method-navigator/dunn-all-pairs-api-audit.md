# Dunn all-pairs post-hoc API audit

Updated: 2026-12-21  
Pinned implementation: rStats.js v1.43.0  
Reference oracle: R 4.6.2, `test/fixtures/mcompPMCMR.json`

## Target and design

Dunn's all-pairs procedure compares pooled mean ranks for every pair of at least three independent groups. It is not a generic median-difference test. A location-shift interpretation needs additional common-shape assumptions. The full all-pairs family is (k(k-1)/2) contrasts and must be prespecified independently of observed p-values.

The Navigator computes the Kruskal–Wallis omnibus gate from the same complete-case data using the pinned rStats.js API. Dunn comparisons are executed only when the omnibus p-value is below the prespecified alpha. Otherwise, the app withholds all post-hoc contrasts and reports the omnibus result.

## Verified public API

- Public export: `kwAllPairsDunnTest` from the pinned rStats.js `tests` entry.
- Signature: `kwAllPairsDunnTest(x, g, { pAdjustMethod })`; default adjustment is Holm.
- The API returns the Dunn method label, a lower-triangular matrix of absolute z statistics, a matching lower-triangular matrix of adjusted p-values, row/column group labels, selected adjustment method, and warnings.
- For (k) groups, the lower-triangle contains exactly (k(k-1)/2) contrasts. The matrix diagonal and upper triangle are `NaN`.
- The all-pairs procedure is two-sided. It does not return a confidence interval for a median difference.
- Ties are corrected in the z quantiles and produce a warning. The Navigator preserves this warning.
- The Navigator exposes only Holm and Bonferroni in its confirmatory UI because both control familywise error under arbitrary dependence. Other API adjustments (e.g. FDR procedures) are not offered by this confirmatory route.
- The Navigator computes the Kruskal–Wallis omnibus p-value with the pinned `kruskalWallisTest(x, g)` export and gates post-hoc execution at the prespecified alpha.

## R 4.6.2 fixtures

The Studio fixture extracts cases from rStats.js v1.43.0 `test/fixtures/mcompPMCMR.json`:

| Source case | Groups | Adjustment | Coverage |
|---:|---:|---|---|
| 1 | 3 | Holm | Three-group all-pairs, no ties |
| 5 | 3 | Bonferroni | Bonferroni-adjusted matrix |
| 15 | 4 | Holm | Ties and tie-correction warning |
| 19 | 4 | Bonferroni | Tied data with Bonferroni |
| 29 | 5 | Holm | Ten contrasts and significant adjusted pairs |
| 33 | 5 | Bonferroni | Five-group Bonferroni family |
| 7, 21, 35 | 3–5 | BH | Source references only; not exposed by confirmatory UI |

## Navigator requirements

- Outcome and group columns are selected from the preloaded profile; at least three observed groups are required.
- Independent units and ordinal ordering (when applicable) must be confirmed. Paired, repeated, matched, or clustered data abstain.
- The target is explicitly confirmed as pooled mean-rank comparisons, not a generic median difference.
- The all-pairs family, Holm/Bonferroni adjustment, and omnibus alpha are prespecified.
- Missing outcome/group rows are excluded only under a prespecified complete-case policy.
- The app computes the Kruskal–Wallis gate from the same prepared data. No post-hoc result is returned when the omnibus p-value is not below alpha.
- The output maps the API's lower triangle back to original user group labels and reports all contrasts, absolute z, adjusted p-values, group sizes, ties, missingness, and omnibus results.

## Sources

- rStats.js v1.43.0 implementation and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/multipleComparisons.ts
- rStats.js v1.43.0 public tests entry: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- rStats.js v1.43.0 R 4.6.2 fixtures: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/mcompPMCMR.json
- Dunn, O. J. (1964). Multiple Comparisons Using Rank Sums. *Technometrics*, 6(3), 241–252. https://doi.org/10.1080/00401706.1964.10490181
