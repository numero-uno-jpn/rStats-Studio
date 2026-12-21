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

## Integration decisions still required

This audit does not implement a Navigator route. Before enabling it, the Studio must explicitly define:

1. How the user confirms the rank/distributional versus common-shape location-shift target.
2. How group order is selected for one-sided alternatives and the sign of the optional estimate.
3. Whether exact mode is selectable or whether the app uses the API default; long exact conditional calculations must surface the API's `RangeError` without silently switching methods.
4. How complete-case exclusions, per-group valid counts, ties, and infinities are displayed.
5. How the route abstains for paired, repeated, clustered, or unclear sampling structures.

No local inferential statistic is authorized; the test, p-value, estimate, and interval must come from the pinned rStats.js export.

## Adapter checkpoint (2026-12-21)

- Added `prepareWilcoxonRankSumInputs` and `executeWilcoxonRankSum` in `navigator/method-execution.js`.
- The adapter requires exactly two explicit groups, explicit first-group orientation, confirmed independent units, a confirmed continuous or ordinal outcome, and a selected distributional or common-shape location-shift perspective.
- Ordinal outcomes are encoded only from a user-confirmed order and are restricted to distributional inference; no interval-scale Hodges–Lehmann shift is reported from arbitrary ordinal codes.
- Complete-case exclusion requires an explicit prespecified policy. Ambiguous mixed-type labels are rejected. All inferential results are delegated to the injected pinned `wilcoxTest` export, and its method/statistic/p-value/optional interval contract is checked.
- Unit tests cover sample orientation, ordinal coding, missingness, ties, unsupported assumptions, ambiguous labels, and malformed API results.
- The adapter is **not yet connected to Navigator questions/rules or the production run UI**. Do not mark the method runnable until those steps and an actual browser execution against the pinned package fixture pass.
