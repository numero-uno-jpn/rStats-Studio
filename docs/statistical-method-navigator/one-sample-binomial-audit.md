# One-sample exact binomial test — source audit

Audit date: 2026-12-20  
Pinned implementation: rStats.js v1.43.0  
Method record: `one-sample-exact-binomial`

## Verified public API

- The root entry re-exports the public tests entry, and `src/entries/tests.ts` exports `binomTest`.
- The direct count overload is `binomTest(successes, trials, { p, alternative, confLevel })`; the two-count overload accepts `binomTest([successes, failures], { p, alternative, confLevel })`.
- `p` is the null/reference success probability and defaults to 0.5. The Navigator must always pass the user's prespecified `p0` explicitly.
- `alternative` supports `two.sided`, `less`, and `greater`; the default is two-sided. The Navigator must pass the prespecified alternative explicitly.
- `confLevel` defaults to 0.95. The Navigator will pass the chosen confidence level explicitly.
- The result reports successes as `statistic`, trials as `parameter`, the exact p-value, the observed proportion as `estimate`, the null probability as `nullValue`, and a Clopper–Pearson interval as `confInt`.
- The two-sided p-value uses probability ordering with a relative tolerance; one-sided alternatives use the corresponding exact binomial tail.
- The API requires integer counts, at least one trial, and a null probability in [0,1]. It does not accept row-level missingness or define the event level; the Studio must prepare these explicitly.

## Statistical contract and design limits

- The estimand is a single Bernoulli success probability p, compared with a prespecified p0. This is not a two-group risk difference or a paired binary comparison.
- Every row must represent one independent Bernoulli trial, with a common success probability. Repeated events per subject, clustered trials, or meaningful probability heterogeneity need a different model.
- The event/success category must be selected explicitly from the two observed binary outcome levels. Do not infer success from 1, positive numeric coding, alphabetical order, or label wording.
- If the outcome contains missing rows, complete-case exclusion is allowed only when prespecified; missing outcomes are not failures and are not imputed.
- The reference probability, alternative, and confidence level must be explicit. The package's default p=0.5 is not a scientific assumption.
- The exact p-value is probability-ordered for a two-sided test; it is not always the doubled smaller one-sided tail. The confidence interval is Clopper–Pearson and may be conservative.

## Pinned numerical reference

The local fixture extracts case index 2 from rStats.js v1.43.0 `test/fixtures/binomTest.json`, generated against R 4.6.2.

- Successes = 35; trials = 54; failures = 19.
- p0=0.5; alternative = greater; confidence level = 0.99.
- Exact p-value = 0.020111782047858445.
- Observed proportion = 0.64814814814814814.
- Clopper–Pearson 99% interval = [0.48128285624065131, 1].

## Primary sources

- [rStats.js v1.43.0 binomTest implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/binomTest.ts)
- [rStats.js v1.43.0 public tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [R stats binom.test documentation](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/binom.test.html)
- [Clopper & Pearson (1934)](https://doi.org/10.1093/biomet/26.4.404)
- [rStats.js v1.43.0 R 4.6.2 reference fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/binomTest.json)

The production-catalog profile-first Chromium flow passed without a test-server metadata override. The pinned rStats.js v1.43.0 result matched the R 4.6.2 fixture: 35/54 successes, observed proportion 0.64814814814814814, exact one-sided p-value 0.020111782047858445, and 99% Clopper–Pearson interval [0.48128285624065131, 1]. Missingness and dependent/heterogeneous-trial abstentions also passed browser checks. GitHub Actions run [50625494148](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50625494148) passed 229/229 Node.js tests and the complete Chromium suite. The method is now implemented and verified.
