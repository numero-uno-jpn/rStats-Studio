# Paired mean comparison — source and execution audit

Date: 2026-12-20  
Target branch: `feature/statistical-method-navigator`  
Pinned runtime: `@numero-uno-jpn/rstats@1.43.0`

## Scope

This audit covers the catalog method `paired-t-mean-difference`. It does not authorize execution by itself. The Navigator must establish that the two measurements belong to the same unit, that different pairs are independent (or otherwise appropriately modeled), and that the target is the mean within-pair difference.

## Verified public API contract

The exact v1.43.0 source was inspected:

1. `src/index.ts` re-exports `./entries/tests.js`.
2. `src/entries/tests.ts` publicly exports `tTest` from `../htest/tTest.js`.
3. `package.json` identifies version 1.43.0 and exposes the root package entry `.`; no private source path is needed.
4. `src/htest/tTest.ts` documents both:
   - Vector form: `tTest(x, y, { paired: true, mu, alternative, confLevel })`.
   - Formula form: `tTest("Pair(a, b) ~ 1", data, options)`; the formula form does not accept the `paired` option.
5. With `paired: true`, the API tests `x - y`; `mu` is the null mean difference (default 0), `alternative` is `two.sided`, `less`, or `greater`, and `confLevel` defaults to 0.95.
6. The returned result includes the mean difference estimate, t statistic, degrees of freedom, p-value, confidence interval, and standard error. The statistic is calculated by rStats.js; Studio must not reproduce the formula.

Source references:

- [v1.43.0 package metadata](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/package.json)
- [Root entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/index.ts)
- [Public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [tTest implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/tTest.ts)
- [Formula data preparation](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/testFormula.ts)
- [R reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/tTest.json)
- [Fixture test harness](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/ttest.test.ts)

## Missingness and minimum data

- The vector implementation calls the paired-complete-data path before calculating differences. The formula implementation builds a model frame using the two formula columns and drops rows missing either variable.
- The source fixture contains paired cases with incomplete pairs; the reference case below has 7 complete pairs from 10 supplied rows.
- For a transparent Studio workflow, the adapter should count incomplete pairs itself, require a prespecified complete-pair exclusion policy when any pair is incomplete, and pass only aligned complete numeric arrays to rStats.js. It must not impute, independently filter each column, or shift row alignment.
- At least two complete pairs are required. The API also rejects essentially constant differences; the UI should surface the API error rather than fabricate a result.

## R 4.6.2 reference values in the pinned package fixture

The package's `test/fixtures/tTest.json` identifies R 4.6.2 as the reference version.

### Complete-pair reference

Input:

- `x = [1.2, 3.4, 2.2, 5.1]`
- `y = [2, 4, 6, 9]`
- `paired = true`, `mu = 0.25`, `alternative = two.sided`, `confLevel = 0.95`

Expected:

| Quantity | Reference |
|---|---:|
| Mean difference (x − y) | -2.275 |
| t statistic | -2.7732883774009496 |
| Degrees of freedom | 3 |
| p-value | 0.06937782742418494 |
| 95% CI | [-5.1725266280718269, 0.6225266280718271] |
| Standard error | 0.9104714895774241 |

### Incomplete-pair reference

The pinned fixture also contains a case with 10 supplied pairs, of which 7 are complete. With `mu = 0.25` and a two-sided alternative, the expected result is:

| Quantity | Reference |
|---|---:|
| Complete pairs | 7 |
| Mean difference (x − y) | -0.7689739281991279 |
| t statistic | -1.674199672230007 |
| Degrees of freedom | 6 |
| p-value | 0.14511460134737048 |
| 95% CI | [-2.2582463383394913, 0.7202984819412353] |
| Standard error | 0.6086334534051551 |

## Required Navigator safeguards before execution

- Start from the loaded dataset profile and offer only numeric columns as initial candidates; numeric storage alone does not establish a meaningful quantitative scale.
- Require explicit selection of the two measurement columns and confirmation of the first-minus-second orientation.
- Require confirmation that the two columns represent measurements of the same units (or defensibly matched pairs). Equal row counts, row order, similar distributions, or adjacent rows are not evidence of pairing.
- For long-format data, require a verified unit identifier and two explicit condition/time levels before any reshape. Do not treat the current row order as a pairing key. The first execution slice may abstain on long-format input rather than silently pivot it.
- Require confirmation that pairs are independent across units. Clustered pairs, multiple pairs per unit, or repeated time points require another model and must abstain.
- Require confirmation that the within-pair mean difference is the intended estimand and is scientifically interpretable.
- Inspect the distribution of within-pair differences for interpretation and influential observations; never use a Shapiro–Wilk p-value as an automatic method gate.
- Do not claim that a one-group pre/post difference identifies a causal intervention effect.
- Keep the analysis-plan timing and exploratory/confirmatory label visible. Do not select the more favourable direction, outcome, or subgroup after viewing results.

## Integration status

The method's root export and API contract are source-verified, and the numerical reference fixtures are identified. At the time of this audit, the method is still `not-integrated` in Studio. No runnable status should be assigned until the adapter, adaptive question path, result rendering, unit tests, and Chromium execution checks all pass.


## Post-audit implementation verification (2026-12-20)

The source audit was followed by a guarded Studio implementation:

- The Navigator exposes the paired-mean purpose only when at least two usable numeric columns are present. Numeric columns flagged as all-unique are not silently discarded or assumed to be measurements; the user must explicitly confirm that both columns are actual measured values rather than IDs/codes.
- The supported first slice is wide format only: one row contains one pair from one unit. The user confirms same-unit pairing, compatible quantitative scales/construct, and independence between pairs. Long-format reshaping, repeated/multiple pairs per unit, and clustered pairs abstain.
- The intake confirms mean-difference estimand, non-causal interpretation, missingness policy, null mean difference, alternative, and confidence level. Changing a selected column clears all dependent answers.
- The execution adapter preserves row alignment, reports incomplete-pair exclusions, and delegates inference to the pinned public `tTest` export. The result panel reports the mean difference, confidence interval, t statistic, df, p-value, and pair counts.
- GitHub Actions run [50604672217](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50604672217) passed 191/191 Node.js tests and the full Chromium smoke suite. The browser smoke matched the R 4.6.2 fixture values listed above and verified the non-causal interpretation warning.
- Catalog status: `paired-t-mean-difference` is now `implemented` / `implemented-and-verified`. The exact current inventory is in `ROUTING-COVERAGE.md`.
