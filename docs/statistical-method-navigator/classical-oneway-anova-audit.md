# Classical one-way ANOVA — source audit

Audit date: 2026-12-20  
Pinned implementation: rStats.js v1.43.0  
Method record: `classical-one-way-anova-equal-variance`

## Verified public API

- The public tests entry exports `onewayTest`; the root entry re-exports the same public tests API.
- The direct group-array overload is `onewayTest(groups, { varEqual: true })`, where `groups` is an array of numeric samples. The public function also supports a parallel outcome/group-label form and a formula form.
- `varEqual` defaults to `false`, which selects Welch's one-way procedure. The classical pooled-variance F test must pass `varEqual: true` explicitly. Omitting the option would silently run the wrong procedure for this method.
- The direct implementation requires at least two groups and at least two observations per group. The Navigator's one-way method is scoped to three or more independent groups.
- The classical branch uses pooled within-group variance and returns the omnibus F statistic, numerator/denominator degrees of freedom, p-value, method label, and warnings. It does not return pairwise comparisons or post-hoc adjusted p-values.
- If the pooled within-group sum of squares is zero, the API throws `the pooled within-group variance is 0`; this must be surfaced as an execution error, not replaced with an artificial F value.
- The adapter will perform explicit complete-case preparation before calling the group-array overload. It will not rely on implicit NaN dropping, impute values, or use formula-specific `naAction` behavior.

Primary sources:
- [rStats.js v1.43.0 onewayTest implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/onewayTest.ts)
- [rStats.js public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [R stats oneway.test documentation](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/oneway.test.html)
- [R stats aov documentation](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/aov.html)
- [R-generated one-factor ANOVA fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/aovOneway.json)
- Local extracted fixture: `fixtures/classical-oneway-anova-rstats-1.43.0.json`

## Statistical contract and design limits

- The estimand is an omnibus test of equality of population means across three or more independent groups under a common within-group variance model.
- A common-variance model must be explicitly accepted as scientifically defensible. A non-significant Levene/Bartlett test is not proof of equal variances and must not be used as an automatic method-selection gate.
- If a common variance is not assumed or is not defensible, the same mean estimand is routed to Welch one-way instead. Do not choose between the two methods solely from a variance-test p-value.
- The outcome must be a meaningful quantitative measurement. Numeric storage alone does not establish a continuous scale.
- Observations must be independent across and within groups. Paired, repeated-measures, clustered, nested, and otherwise dependent observations are out of scope unless dependence is modeled separately.
- At least two complete observations are required in every selected group, and the pooled within-group variance must be positive.
- Missing values may be excluded only under an explicit prespecified complete-case policy. Report the number of excluded rows and complete observations per group; never impute or replace missing values with zero.
- The F test is omnibus: a significant result does not identify which groups differ. Post-hoc comparisons require a separately prespecified comparison family and a separately verified multiplicity procedure.
- A non-significant F test does not establish equivalence.

## Pinned numerical reference

The local fixture extracts case index 10 from rStats.js v1.43.0 `test/fixtures/aovOneway.json`, generated against R 4.6.2. It contains four independent groups with 40, 35, 38, and 33 observations (N=146).

R 4.6.2 `summary(aov(y ~ group))` reference:

- Between-group df = 3
- Residual df = 142
- F = 3.2439617537471075
- p = 0.023915449860525916
- Between-group sum of squares = 1092.1502009226042
- Residual sum of squares = 15935.79500455684

For a one-factor independent-groups design, the classical one-way ANOVA F statistic and degrees of freedom are equivalent to `onewayTest(groups, { varEqual: true })`. The browser check will execute the pinned public rStats.js function and compare F/df/p to this R reference.

## Navigator integration requirements

- Reuse the existing profile-first multi-group intake. It must confirm the outcome role and continuous scale, grouping column and observed levels, independent units, omnibus mean-difference estimand, and an explicit common-variance decision.
- Keep `classical-one-way-anova-equal-variance` eligible only when `design.commonVarianceAssumed === true`. If the user does not accept a common-variance model, use the existing Welch one-way route instead.
- Reuse the existing prespecified missingness question for the selected outcome and grouping column.
- Delegate the F statistic, degrees of freedom, and p-value to `tests.onewayTest(groups, { varEqual: true })`. Do not duplicate formulas in Studio.
- Display the F statistic, numerator/denominator df, p-value, group count, complete/excluded counts, and per-group complete counts. State that the result is omnibus only and does not identify differing pairs.

At audit completion, the public API contract and one R 4.6.2 reference fixture are confirmed. Adapter, UI execution, and end-to-end Chromium verification remain pending; the method must remain non-runnable until those gates pass.
