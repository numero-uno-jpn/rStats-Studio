# Welch one-way test of means — source audit

Audit date: 2026-12-20  
Pinned implementation: rStats.js v1.43.0  
Method record: `welch-one-way-means`

## Verified public API

- Public root export: `src/index.ts` re-exports `src/entries/tests.ts`.
- `src/entries/tests.ts` exports `onewayTest` from `src/htest/onewayTest.ts`.
- The public overload supports a single numeric sample plus parallel group labels, or an array of numeric samples. It also supports the formula form `onewayTest("y ~ group", data, options)`.
- `OnewayTestOptions.varEqual` defaults to `false`; this is Welch's unequal-variance procedure. The pooled-variance classical F test is selected only with `varEqual: true`.
- `OnewayTestOptions.naAction` applies to formula input; its default is `"omit"`. The formula method drops rows missing in any formula variable. The vector/group form drops NaN outcomes and missing group labels. The Studio adapter will explicitly map empty/null/undefined outcomes to NaN before calling the vector form.
- Result fields are `statistic` (F), `parameter` ([numerator df, denominator df]), and `pValue`; `method` identifies the unequal-variance procedure.
- The implementation requires at least two groups and at least two observations per group. This Navigator entry is deliberately limited to three or more independent groups.

Primary sources:
- [Public implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/onewayTest.ts)
- [Root export](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/index.ts)
- [Tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [Pinned R reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/onewayTest.json)
- Local extracted fixture: `fixtures/welch-oneway-rstats-1.43.0.json`

## Statistical contract

For (k) independent groups, with group sizes (n_i), means (ar{x}_i), and sample variances (s_i^2):

[
w_i = rac{n_i}{s_i^2}, qquad
ar{x}_w = rac{sum_i w_iar{x}_i}{sum_i w_i}
]

[
c = rac{1}{k^2-1}sum_i
rac{(1-w_i/sum_j w_j)^2}{n_i-1}
]

[
F_W = rac{sum_i w_i(ar{x}_i-ar{x}_w)^2}
{(k-1){1+2(k-2)c}}
]

The numerator degrees of freedom are (k-1); the denominator degrees of freedom are (1/(3c)). The p-value is the upper-tail F probability. The implementation delegates this calculation to rStats.js `onewayTest`; Studio must not reimplement the inferential formula.

## Pinned numerical reference

The local fixture extracts case index 4 from rStats.js v1.43.0 `test/fixtures/onewayTest.json`, with five groups of sizes 8, 20, 7, 18, and 15. R 4.6.2 reference:

- F = 9.6623138301825211
- numerator df = 4
- denominator df = 25.393056440505369
- p = 0.000068671620327303339
- no warnings

## Design and interpretation limits

- This is an omnibus test of equality of population means. Rejection does not identify which groups differ.
- It requires independent observational units across groups and a meaningful quantitative outcome.
- Do not run Shapiro-Wilk as a binary ANOVA-versus-rank-test gate.
- Do not run Levene or Bartlett as a pretest to choose classical versus Welch ANOVA. Welch is the default when equal variances are not explicitly assumed.
- Pairwise or many-to-one follow-up procedures require a separately verified comparison family and variance-appropriate multiplicity method. This audit does not authorize automatic Tukey HSD or unadjusted pairwise t-tests.
- Severe skewness or influential observations with small group sizes can make mean-based inference fragile; inspect group distributions and summaries without using a normality-test p-value as a hard gate.

## Studio integration scope

The intended first implementation is a single categorical grouping column and one numeric outcome, with three or more independent groups. It will confirm the omnibus comparison scope, independent-unit design, quantitative outcome scale, mean estimand, and missing-data policy. Complete-case exclusion will be allowed only when prespecified. The adapter will check that every group has at least two complete observations before calling rStats.js.

At this audit stage, the method remains `needs-integration`; no execution status is upgraded until the adapter, question flow, abstention rules, and browser verification pass.
