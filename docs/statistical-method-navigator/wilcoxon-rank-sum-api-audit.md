# Wilcoxon rank-sum API audit

Date: 2026-12-21  
Pinned dependency: `@numero-uno-jpn/rstats@1.43.0`  
Public entry: `tests` / `wilcoxTest`

## Verified public API

Source: [`src/htest/wilcoxTest.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/wilcoxTest.ts)  
Root entry: [`src/entries/tests.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)

- The public array overload is `wilcoxTest(x, y, options)`; with two unpaired samples it performs the Wilcoxon rank-sum test (Mann–Whitney).
- `paired` defaults to `false`; the Navigator must not set it to true for this route.
- `alternative` accepts `two.sided`, `less`, or `greater` (and documented unambiguous abbreviations). The contrast direction is based on the supplied order of `x` and `y`.
- `mu` is the null location shift and defaults to zero.
- `exact` defaults to `null`: exact inference is selected when both sample sizes are below 50. With ties, the exact calculation is conditional on the mid-ranks.
- `correct` defaults to `true`; it controls continuity correction for the normal approximation. Numeric values 0–3 are also accepted for the documented Edgeworth terms.
- `confInt` defaults to `false`. The Hodges–Lehmann location-shift estimate and confidence interval are only returned when it is true. `confLevel` defaults to 0.95.
- The result reports statistic name `W` for the rank-sum test; it does not report a degrees-of-freedom parameter. The optional estimate is a location-shift estimate, not a difference between sample medians.
- The vector overload drops `NaN`; it keeps infinities. The Studio adapter must normalize `null`, `undefined`, and blank strings before calling it, and must not silently convert missing values to zero.
- Exact conditional calculations with ties can be expensive. The source documents a guard that can throw a `RangeError` when the estimated computation exceeds about eight seconds, suggesting `exact: false`.

## Versioned R reference fixture

Source: [`test/fixtures/wilcoxTest.json` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/wilcoxTest.json), generated with R 4.6.2.

A two-sample, unpaired case in the fixture uses:

- Group 1: `[0.80, 0.83, 1.89, 1.04, 1.45, 1.38, 1.91, 1.64, 0.73, 1.46]`
- Group 2: `[1.15, 0.88, 0.90, 0.74, 1.21]`
- Two-sided exact rank-sum statistic: `W = 35`
- p-value: `0.2544122544122544`
- Hodges–Lehmann location-shift estimate: `0.305`
- Achieved confidence level: approximately `0.96004`
- Confidence interval: approximately `[-0.15, 0.76]`

The fixture's exact and approximate variants also demonstrate that the p-value and interval can differ by inference mode. This is a package fixture, not a new Studio computation.

## Navigator eligibility and interpretation constraints

The existing method-knowledge entry is source-checked and defines the intended route:

- Exactly two observed, independent groups; one independent unit per observation.
- Outcome is at least ordinal and its ordering is scientifically meaningful.
- The target is a rank/distributional comparison, or a defensible common-shape location-shift interpretation; it is not a mean-difference test.
- A significant result must not automatically be described as a median difference. The WMW test is not generally a test of the relative-effect null of one half under arbitrary unequal distribution shapes.
- Paired, repeated, matched, or clustered observations are ineligible.
- Do not choose this method solely because a normality test is significant, and do not choose between Welch and WMW by comparing observed p-values.
- Brunner–Munzel is a distinct alternative when the target is the relative effect `P(X < Y) + 0.5 P(X = Y)` and unequal distribution shapes are allowed.

## Integration decisions resolved in the production route

1. The adaptive target question separates a rank/distributional comparison from a common-shape location-shift interpretation. The location-shift option is offered only for quantitative outcomes; ordinal outcomes are restricted to distributional inference.
2. The first group is explicitly selected before the alternative. One-sided alternatives and the optional estimate are oriented as first group minus second group.
3. The route forwards `exact: null`, preserving the pinned API's default exact/normal decision. API `RangeError` is surfaced through the execution error UI; the app does not silently switch inference modes.
4. The result panel reports complete observations, excluded rows split by missing group/outcome, per-group valid counts, tied-value groups, and infinite-value counts. Distributional inference preserves the API's documented treatment of infinities; a Hodges–Lehmann interval is withheld when quantitative outcomes contain infinities.
5. The existing shared study-dependence intake is reused. Paired, repeated, matched, clustered, and unclear structures do not satisfy the method rule; the route abstains unless independent units are explicitly confirmed.

No local inferential statistic is authorized; the test, p-value, estimate, and interval must come from the pinned rStats.js export.

## Production implementation and verification (2026-12-21)

- Added `prepareWilcoxonRankSumInputs` and `executeWilcoxonRankSum` in `navigator/method-execution.js`, connected the adaptive question/rule path, and added the bilingual production result panel in `index.html`.
- The adapter requires exactly two explicit groups, explicit first-group orientation, confirmed independent units, a confirmed continuous or ordinal outcome, a selected target perspective, and a prespecified alternative. Complete-case exclusion requires an explicit prespecified policy. Ambiguous mixed-type labels are rejected.
- Ordinal outcomes are encoded only from a user-confirmed order and are restricted to distributional inference; no interval-scale Hodges–Lehmann shift is reported from arbitrary ordinal codes.
- All inferential results are delegated to the injected pinned `wilcoxTest` export. The adapter validates the returned method, W statistic bounds, p-value, and optional interval contract.
- Unit tests cover sample orientation, ordinal coding, missingness, ties, infinite values, unsupported assumptions, ambiguous labels, and malformed API results.
- GitHub Actions run [50709485083](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50709485083) passed 317/317 Node.js tests and the full Chromium smoke suite, including the R 4.6.2 fixture case 1350 with exact W, p-value, Hodges–Lehmann estimate, and interval.
