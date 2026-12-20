# One-sample Wilcoxon signed-rank test — source audit

Audit date: 2026-12-20  
Pinned implementation: rStats.js v1.43.0  
Method record: `one-sample-wilcoxon-signed-rank`

## Verified public API

- The public root `tests` entry exports `wilcoxTest`.
- The one-sample form is `wilcoxTest(x, { mu, alternative, exact, correct, confInt, confLevel })`.
- The Navigator explicitly passes the prespecified `mu`, alternative, `exact: null` (automatic selection), `correct: true`, `confInt: true`, and confidence level.
- With `exact: null`, exact p-values are selected automatically below n=50; for larger samples the normal approximation is used. When ties or zero differences are present, the exact procedure is conditional on mid-ranks.
- The returned statistic is V. The API estimate and confidence interval are on the original outcome location scale, not pre-subtracted by μ₀. The location shift and shifted interval are therefore translated by μ₀ for display.
- Exact confidence intervals are discrete: the returned achieved confidence level may exceed the nominal requested level. The UI displays the achieved level from the result.

## Statistical contract and design limits

- The target must explicitly be a pseudomedian/location-shift comparison, not the mean and not a generic median test under arbitrary asymmetry.
- The centered differences X−μ₀ must have a defensible symmetry/location-shift model. A non-significant symmetry test alone does not establish symmetry.
- Observations must be independent. The outcome must be quantitative enough for magnitudes of deviations from μ₀ to be meaningfully ranked.
- Missing observations are excluded only when complete-case handling was prespecified. The Navigator requires at least two complete observations for an informative result.
- The result panel reports positive/negative/zero centered differences and tied absolute-deviation groups/pairs so the user can inspect the signed-rank structure.

## Pinned numerical reference

The local fixture extracts case index 215 from rStats.js v1.43.0 `test/fixtures/wilcoxTest.json`, generated against R 4.6.2.

- n=10; μ₀=0; two-sided; requested confidence level=0.95; automatic exact selection.
- V=25; exact p=0.845703125.
- Hodges–Lehmann pseudomedian estimate on the outcome scale=−0.13392499853775763.
- Exact interval=[−0.7888015397148749, 0.8778977588831114]; achieved confidence level=0.951171875.
- The same source fixture's case 221 uses μ₀=0.5 but returns the same location estimate and interval while changing the null value and p-value. This confirms that the API reports the location scale; the shift estimate/interval must subtract μ₀.

## Primary sources

- [rStats.js v1.43.0 wilcoxTest implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/wilcoxTest.ts)
- [rStats.js v1.43.0 public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [rStats.js v1.43.0 R 4.6.2 reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/wilcoxTest.json)

The production-catalog profile-first Chromium flow passed. It required a signed-rank location-shift estimand, reference value, explicit symmetry confirmation, prespecified alternative, and confidence level; missingness was correctly skipped because the fixture has no missing observations. It matched R 4.6.2 fixture case 215: n=10, μ₀=0, V=25, exact p=0.845703125, pseudomedian estimate=−0.13392499853775763, location interval=[−0.7888015397148749, 0.8778977588831114], achieved confidence level=0.951171875. The browser also displayed positive/negative/zero counts (4/6/0) and tied absolute-deviation diagnostics. GitHub Actions run [50630417023](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50630417023) passed 243/243 Node.js tests and the complete Chromium suite against production metadata. The method is now implemented and verified.
