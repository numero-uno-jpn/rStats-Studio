# One-sample Student t-test — source audit

Audit date: 2026-12-20  
Pinned implementation: rStats.js v1.43.0  
Method record: `one-sample-t-test`

## Verified public API

- The public root entry re-exports the `tests` entry, and `src/entries/tests.ts` publicly exports `tTest`.
- The vector overload for a one-sample test is `tTest(x, { mu, alternative, confLevel })`. The optional second argument is the options object; it is not a second sample in this call form.
- Defaults are `mu: 0`, `alternative: "two.sided"`, and `confLevel: 0.95`. The Navigator must ask for and pass the scientifically prespecified `mu`; it must not rely on the API's zero default.
- In the vector overload, NaN observations are removed by the implementation's `dropNaN` path. The formula overload `tTest("y ~ 1", data, options)` instead uses formula-specific missing-data handling (`naAction`) and should not be mixed with the vector adapter's policy.
- At least two non-missing observations are required. A zero or numerically negligible standard error raises `data are essentially constant`; the adapter must surface this as an execution error rather than inventing a result.
- The implementation returns `statistic` (t), `parameter` (df = n−1), `pValue`, `confInt`, `estimate` (sample mean), `nullValue` (the supplied `mu`), `stdErr`, `alternative`, and `warnings`.
- The confidence interval is for the population mean. It is not an interval for the mean-minus-reference contrast; the test statistic and p-value test the null mean `mu`. One-sided alternatives return an infinite endpoint.

Primary sources:
- [Public implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/tTest.ts)
- [Public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [Root export](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/index.ts)
- [R-generated reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/tTest.json)
- [R stats t.test documentation](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/t.test.html)
- Local extracted fixture: `fixtures/one-sample-t-rstats-1.43.0.json`

## Statistical contract and design limits

- The estimand is the target population mean relative to a numeric reference value `mu0`; the null is that the population mean equals `mu0`.
- Observations must be independent draws from the target population. Paired, repeated, clustered, or otherwise dependent observations require a different design or an explicitly modeled dependence structure.
- The outcome must be a meaningful quantitative measurement. Numeric storage alone does not establish a continuous measurement scale.
- Under normal sampling, the one-sample t statistic has an exact t distribution. With larger samples it may tolerate moderate non-normality, but severe skewness or influential outliers with small n can make inference fragile.
- Do not use a Shapiro–Wilk p-value as a mechanical gate between the t-test and a rank procedure. A rank-based alternative changes the estimand and assumptions.
- The reference value must be supplied explicitly, finite, and meaningful in the outcome's units. Do not silently default to zero or infer the reference from the observed sample.
- The adapter should reject non-finite observations and a non-finite reference value before calling the API; count and report missing observations separately from invalid values.
- For a prespecified complete-case policy, convert only recognized missing cells to NaN and pass the resulting numeric vector to the public API. Do not impute or replace missing values with zero.

## Pinned numerical reference

The local fixture extracts case index 0 from rStats.js v1.43.0 `test/fixtures/tTest.json`, generated against R 4.6.2. The sample is [1.2, 3.4, 2.2, 5.1], with `mu = 0`, two-sided alternative, and 95% confidence level.

R 4.6.2 reference:

- Sample mean = 2.975
- t = 3.5457939352911922
- df = 3
- p = 0.03820522418562889
- 95% CI for the population mean = [0.30485674548470171, 5.6451432545152986]
- Standard error = 0.83902224841379103

The extracted fixture and comparison fields are recorded in `fixtures/one-sample-t-rstats-1.43.0.json`. The source fixture's expected and reference values agree to the documented 1e−12 comparison tolerance.

## Navigator integration requirements

- Keep the existing one-sample mean/reference route, but ensure the intake obtains the outcome role, quantitative scale confirmation, independent-observation confirmation, explicit finite reference value, estimand, alternative hypothesis, confidence level, and missingness policy.
- Require at least two complete observations after the declared missingness policy. Do not infer independence from a row count or identifier column.
- Abstain for paired/two-group structures, unmodeled clustering/repeated observations, binary/count/nominal outcomes, unresolved measurement scale, unknown reference value, or an unresolved missingness policy.
- Do not present a confidence interval as the interval for the mean-minus-reference contrast; label it as the population-mean interval. Show the supplied reference value separately.
- Delegate all inferential calculations to the pinned public `tTest` export. Studio may validate input shape and display returned fields but must not reimplement the t statistic, degrees of freedom, p-value, or interval.

At audit completion, the public API contract and one R reference case are confirmed. Adapter, UI execution, and end-to-end Chromium verification remain pending; the method must remain non-runnable until those gates pass.
