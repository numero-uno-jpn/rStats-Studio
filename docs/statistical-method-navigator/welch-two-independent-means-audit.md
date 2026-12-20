# Welch two-independent-means source audit

Date: 2026-12-20  
Pinned dependency: `@numero-uno-jpn/rstats@1.43.0`  
Public entry: root / `tTest`

## Verified API contract

Source: [`src/htest/tTest.ts` at v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/tTest.ts)

- The public overload accepts `tTest(x, y, options)`; `x` and `y` are the two samples in the intended group order.
- `varEqual` defaults to `false`, which selects Welch's two-sample t-test. `varEqual: true` selects the pooled-variance Student test and is not the Navigator default.
- `alternative` defaults to `two.sided`; accepted alternatives are `two.sided`, `less`, and `greater`.
- `mu` is the null mean difference and defaults to zero.
- `confLevel` defaults to 0.95.
- For `varEqual: false`, each sample requires at least two observations. The implementation throws for essentially constant data.
- The vector overload drops `NaN`; the Studio adapter must also explicitly handle `null`, `undefined`, and blank strings before calling the API. Do not pass CSV blanks as numeric zeros.
- The result includes `estimate: [mean(x), mean(y)]`, `estimateNames`, `statistic` (`t`), Welch-Satterthwaite `parameter` (`df`), `pValue`, `confInt` for `mean(x) - mean(y) - mu`, `confLevel`, `stdErr`, and warnings.

Root export: `src/entries/tests.ts` re-exports `tTest`; the package root re-exports the tests entry. The public API is available in the Studio's pinned bundle.

## Independent reference fixture

The versioned [`test/fixtures/tTest.json`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/tTest.json) contains a two-sample Welch reference case:

- Group 1: `[1.2, 3.4, 2.2, 5.1]`
- Group 2: `[2, 4, 6, 9, 11, 3]`
- Mean estimates: 2.975 and 5.833333333333333
- Mean difference (group 1 minus group 2): -2.858333333333333
- t statistic: -1.708668300415771
- Welch degrees of freedom: 7.5116241523196701
- p-value: 0.12833974147772262
- 95% interval: [-6.7600106735059242, 1.0433440068392585]
- Standard error: 1.6728427235630305

The fixture stores an independent R reference alongside the expected result. This verifies the API's numeric output against the package's checked R fixture, not a new Studio calculation.

## Navigator eligibility constraints

The first Studio route is intentionally narrower than the API:

- Exactly two observed, scientifically meaningful independent groups.
- One continuous outcome whose mean and mean difference are interpretable; numeric storage alone is insufficient.
- One independent sampling unit per row. Paired, repeated, matched, or clustered observations are not eligible.
- The intended estimand is group 1 minus group 2 population mean difference.
- The null difference is zero in the first route.
- The alternative is selected explicitly; one-sided hypotheses must have been prespecified.
- Complete-case exclusion is permitted only when prespecified, with per-group valid and excluded counts shown.
- Welch is always used; no Shapiro/Levene/Bartlett pretest branching and no automatic switch to pooled Student or rank tests.
- An observational group comparison is descriptive/associational unless a suitable causal design and assumptions are separately established. A request for a causal effect must not be routed to this unadjusted test.

Distribution shape, sample size balance, SDs, and influential observations are shown as diagnostics/cautions, not as mechanical Shapiro-Wilk gates. Small samples with severe skewness or influential extremes may require expert review or a different estimand.

## Not implemented by this audit

This audit does not authorize paired t-tests, one-sample tests, pooled-variance Student tests, nonparametric alternatives, equivalence tests, adjusted regression, or causal effects. Those require separate method routes and evidence.
