# Paired Wilcoxon signed-rank API audit

Updated: 2026-12-21  
Pinned implementation: rStats.js v1.43.0  
Reference oracle: R 4.6.2, `test/fixtures/wilcoxTest.json`

## Target and design

For one complete pair per independent unit, define the within-unit difference as first measurement minus second measurement. The signed-rank procedure targets the pseudomedian of this difference distribution. Under a defensible symmetric location-shift model, that is the location shift; it is not a generic test of the median difference under arbitrary asymmetry and it does not test the mean difference.

The scientific null is that the pseudomedian of the first-minus-second differences equals the prespecified reference value `mu` (zero is common but is not silently assumed). The signed-rank procedure requires a meaningful quantitative difference scale, correct same-unit pairing, independent pairs, and a defensible symmetry/location-shift interpretation.

## Verified public API

- Root public export: `wilcoxTest`, available from the pinned `tests` entry.
- Paired array overload: `wilcoxTest(x, y, { paired: true, mu, alternative, exact, correct, confInt, confLevel })`.
- The API's paired formula overload is `wilcoxTest("Pair(first, second) ~ 1", data, options)`; the Navigator uses the paired array overload after aligning two explicitly selected wide-format columns.
- The first array is the first measurement and the second array is the second measurement; the API forms first-minus-second differences.
- The API requires at least one complete pair. The adapter requires equal row counts and removes an incomplete pair only when complete-pair exclusion was prespecified.
- The statistic is V. The estimate is the pseudomedian of the paired differences on the original difference scale; the confidence interval is on that same scale. The null reference `mu` is tested but is not subtracted from the returned estimate/interval. Studio additionally reports the estimated shift and interval after subtracting the prespecified μ₀, while retaining the raw-scale estimate and interval.
- With `exact: null`, the API selects exact conditional inference below its documented size threshold; ties and zero differences use the conditional mid-rank distribution. Otherwise it uses the normal approximation with the requested continuity correction.
- Exact intervals are discrete and the achieved confidence level can exceed the nominal requested level. The UI reports the achieved level.
- One-sided confidence intervals can have infinite endpoints; exact small-sample two-sided intervals may be unbounded. These are displayed rather than silently clipped.

## Navigator requirements

- New purpose: paired quantitative location-shift comparison in wide format, one first/second pair per row.
- Both columns must be distinct, quantitative measurements of the same construct and compatible units.
- Pairing must be confirmed from study design, never inferred from row order alone. Different pairs must be independent.
- The target must be explicitly selected as signed-rank pseudomedian/location shift, not mean difference.
- A defensible symmetry assumption for the within-pair differences must be confirmed; a non-significant symmetry test alone is not evidence of symmetry.
- The reference difference, alternative, and confidence level are explicit. One-sided direction is always first-minus-second.
- Missing pairs are removed only under a prespecified complete-pair policy.
- The result reports complete/excluded pairs, missingness by column, positive/negative/zero centered differences, tied absolute deviations, method (exact/approximate), V, p-value, pseudomedian, shifted estimate relative to `mu`, and the achieved interval.

## R 4.6.2 fixtures

The Studio fixture extracts seven cases from rStats.js v1.43.0 `test/fixtures/wilcoxTest.json`. Chromium exercises exact two-sided, both one-sided alternatives, nonzero-null/tied data, and the n=50 normal-approximation case through the production Navigator. GitHub Actions run [50719272515](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50719272515) passed 336/336 Node tests and the full Chromium smoke suite.

| Source case | Coverage | n | μ₀ | Alternative | V | p-value |
|---:|---|---:|---:|---|---:|---:|
| 1196 | Two-sided exact paired result | 10 | 0 | two-sided | 25 | 0.845703125 |
| 1198 | One-sided lower-tail exact result | 10 | 0 | less | 25 | 0.4228515625 |
| 1200 | One-sided upper-tail exact result | 10 | 0 | greater | 25 | 0.615234375 |
| 1167 | Nonzero null, zero paired differences and tied centered deviations | 9 | 0.01 | two-sided | 7 | 0.0625 |
| 1238 | Tied absolute deviations | 15 | 0 | two-sided | 88.5 | 0.109619140625 |
| 1244 | All raw paired differences zero under nonzero null | 15 | 0.01 | two-sided | 0 | 0.00006103515625 |
| 1217 | Normal approximation at n=50 | 50 | 0 | two-sided | 797 | 0.124815... |

## Sources

- rStats.js v1.43.0 implementation and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/wilcoxTest.ts
- rStats.js v1.43.0 public tests entry: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- rStats.js v1.43.0 R 4.6.2 fixture: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/wilcoxTest.json
- R stats documentation: https://stat.ethz.ch/R-manual/R-devel/library/stats/html/wilcox.test.html
- Hodges, J. L., & Lehmann, E. L. (1963). Estimates of location based on rank tests. *Annals of Mathematical Statistics*, 34(2), 598–611. https://doi.org/10.1214/aoms/1177704172
