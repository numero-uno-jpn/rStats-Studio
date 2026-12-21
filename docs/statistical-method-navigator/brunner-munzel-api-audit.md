# Brunner–Munzel relative-effect API audit

Updated: 2026-12-21  
Branch: `feature/statistical-method-navigator`  
Pinned implementation: `@numero-uno-jpn/rstats@1.43.0`  
Reference oracle: R 4.6.2, `test/fixtures/brunnerMunzelTest.json`

## Scientific target and direction

For independent samples X and Y, the target is

`θ = P(X < Y) + 0.5 P(X = Y)`.

The estimate is the relative probability that a randomly selected X observation is lower than a randomly selected Y observation, with half weight for ties. It is not a mean difference, median difference, or a statement that the two full distributions are equal when θ = 0.5.

The null is `H0: θ = 0.5`. The method allows the two distributions to differ in shape and spread. It is therefore distinct from the Wilcoxon–Mann–Whitney rank-sum null under a common-shape/location-shift interpretation.

The pinned TSDoc defines `alternative: "greater"` as X tending to be larger than Y (θ < 0.5), and `"less"` as X tending to be smaller than Y (θ > 0.5). The first group is explicitly selected as X before the direction is asked. The estimate and confidence interval always remain θ for that X/Y ordering.

## Verified public API

- Root public export: `brunnerMunzelTest`, re-exported by `src/entries/tests.ts`.
- Signature: `brunnerMunzelTest(x, y, { alternative, confLevel })`.
- `alternative` defaults to `"two.sided"`; the Navigator asks for a prespecified direction rather than relying on the default.
- `confLevel` defaults to 0.95; the API always returns a two-sided interval.
- Each sample must contain at least two non-NaN observations. The API drops `NaN`; the Studio adapter removes missing group/outcome rows only after the user confirms a prespecified complete-case policy.
- The API returns the relative-effect estimate, two-sided interval, Brunner–Munzel statistic, Satterthwaite degrees of freedom, p-value, and warnings.
- The interval is not clipped to [0, 1]. Its endpoints may therefore fall outside the parameter space; the UI reports the API interval without silently changing it.
- If a placement-variance estimate is zero (including complete separation or all ties), the API can return infinite/NaN statistic, df, p-value, and interval. The UI labels inferential output unavailable and never interprets NaN as significance.

The source calculates pooled midranks and within-sample midranks (placements), then a Welch/Satterthwaite-type t statistic and degrees of freedom. All inferential calculations remain inside the pinned API; Studio only validates roles, encodes confirmed ordinal order, aligns complete cases, and reports diagnostics.

## Design and measurement gates

- Exactly two observed groups and independent observational units are required.
- Paired, repeated, matched, clustered, and unclear dependence structures are ineligible.
- The outcome must be confirmed continuous or ordinal. Ordinal outcomes require a complete, user-confirmed category order; equal category spacing is never assumed.
- At least two complete observations are required in each group after the declared missing-data handling.
- The X group, alternative, and confidence level are explicitly selected. One-sided direction is never inferred from observed results.
- Missing rows are not silently removed. Complete-case handling is accepted only when prespecified.
- Non-finite continuous values are rejected by the adapter; missing `NaN` values follow the explicit missing-data gate.

## R 4.6.2 reference fixtures

The versioned Studio fixture extracts cases from rStats.js v1.43.0 `test/fixtures/brunnerMunzelTest.json`:

| Source case | Coverage | Expected relative effect | Expected p-value |
|---:|---|---:|---:|
| 153 | Small unequal-shape samples, two-sided interval extending outside [0,1] | 0.5833333333 | 0.7691377374 |
| 157 | One-sided alternative: X tends to be smaller than Y (θ > 0.5) | 0.5833333333 | 0.3845688687 |
| 161 | One-sided alternative: X tends to be larger than Y (θ < 0.5) | 0.5833333333 | 0.6154311313 |
| 166 | Ties / repeated values | 0.625 | 0.6376180914 |
| 163 | Complete separation / zero placement variance | 1 | NaN |
| 168 | Missing values in both samples, after complete-case handling | 0.8888888889 | 0.0685871056 |

The production browser smoke tests exercise source cases 153, 157, 161, and 166, plus a profile-safe complete-separation browser variant for source case 163, through the full Navigator intake and run button. This covers two-sided inference, both one-sided directions, ties, and zero-variance non-finite results. Adapter tests additionally cover ordinal coding, missingness, minimum sample sizes, group orientation, malformed API output, and zero-variance handling.

## Production integration

- `navigator/method-execution.js`: `prepareBrunnerMunzelInputs` and `executeBrunnerMunzel`.
- `navigator/decision-engine.js`: synchronizes the selected outcome/group and clears stale X/alternative choices when columns or observed groups change.
- `question-catalog.v0.json`: asks for X, prespecified alternative, missing policy when needed, and confidence level. The shared intake confirms measurement scale, group structure, estimand, and independence; the existing ordinal-order question is reused.
- `decision-rules.v0.json`: recommends only for an explicitly selected relative-effect target in two confirmed independent groups; abstains for dependent/unclear observations and unresolved analysis choices.
- `index.html`: executes the pinned `tests.brunnerMunzelTest` export and displays θ, the untruncated two-sided interval, statistic, df, p-value, group counts, missingness, ties, and non-finite-result warnings.
- `navigator/browser-smoke.mjs`: full Chromium execution against the R 4.6.2 fixture.

## Sources

- Brunner, E., & Munzel, U. (2000). The Nonparametric Behrens–Fisher Problem: Asymptotic Theory and a Small-Sample Approximation. *Biometrical Journal*, 42(1), 17–25. https://doi.org/10.1002/(SICI)1521-4036(200001)42:1<17::AID-BIMJ17>3.0.CO;2-U
- rStats.js v1.43.0 implementation and TSDoc: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/brunnerMunzelTest.ts
- rStats.js v1.43.0 public export: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts
- rStats.js v1.43.0 R reference fixture: https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/brunnerMunzelTest.json
- Fay, M. P., & Proschan, M. A. (2010). Wilcoxon-Mann-Whitney or t-test? *Statistics Surveys*, 4, 1–39. https://doi.org/10.1214/09-SS051
