# Poisson count/rate regression — API audit

Audit date: 2026-12-21  
Studio branch: `feature/statistical-method-navigator`  
Pinned implementation: `@numero-uno-jpn/rstats@1.43.0`

## Scope and source evidence

The candidate is `poisson-count-regression`. The pinned public API is the formula overload `glm(formula, data, options)`, exported from the root package entry. The implementation is [`src/models/glm.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/glm.ts); the public export and types are in [`src/entries/tests.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts). The source guide is [Analysis guide 13](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/13-counts-negative-binomial.md).

## Statistical target

A Poisson GLM models the conditional mean count with a log link by default. Coefficients are conditional log mean ratios; with an exposure offset, exponentiated coefficients are conditional rate ratios. The offset coefficient is fixed at one and is not estimated.

This is not a binary event-probability model. Integer-valued scores or category codes are not counts merely because they are stored as numbers.

## Verified API contract

- Formula call: `glm("count ~ predictor1 + predictor2", data, { family: "poisson" })`.
- The Poisson family uses the log link by default; explicit `link: "log"` may be used to make the intended link auditable.
- Formula offsets are supported: `offset(log(exposure))` is parsed as an offset term and added to any `options.offset` value. The formula implementation combines the offset with the supplied offset vector.
- `GlmFormulaOptions.offset` accepts a row-parallel numeric array (null for missing) or a numeric column name. The raw offset is added to the linear predictor; when exposure is supplied as a raw positive quantity, it must be transformed to `log(exposure)` before passing it as a vector/column. Prefer the explicit formula term where the parser and profile semantics are verified.
- Public result fields include `coefficients`, `fittedValues`, `linearPredictors`, `deviance`, `nullDeviance`, `aic`, `dfResidual`, `dfNull`, `iter`, `converged`, `boundary`, `family`, `link`, and `warnings`. The formula result also contains coefficient names and term metadata.
- `glmSummary(fit)` supplies coefficient estimates, standard errors, test statistics, p-values, and dispersion. `glmResiduals(fit, { type: "pearson" })` and deviance residuals support diagnostics. `glmHatvalues`, `glmRstandard`, and `glmCooksDistance` are also available from the tests entry.
- The API supports `family: "quasipoisson"` as a separate quasi-likelihood model. It has no likelihood/AIC or likelihood-ratio tests; do not silently switch to it.
- Missing-value handling is controlled by the GLM NA action options. The adapter must make the selected policy explicit and align outcome, predictors, exposure, and offsets on the same retained rows.
- The implementation reports non-convergence and boundary warnings; it may report numerically zero fitted rates. The Studio must surface these warnings and never label a non-converged fit as a successful inferential result.

## Design and intake requirements

The Navigator route must require:
1. Confirmation that the outcome counts occurrences in a defined observation unit, is nonnegative integer-valued, and is not a rating/score.
2. Confirmation that rows are independent. Repeated or clustered counts need a separately specified GEE/mixed model and must not enter this ordinary GLM route.
3. Clarification whether the target is an expected count or an event rate. If exposure/opportunity differs, require a scientifically meaningful positive exposure column and a log-exposure offset.
4. Prespecified predictors and reference coding; do not use stepwise selection or observed significance to construct the confirmatory model.
5. A prespecified missing-data policy covering outcome, predictors, and exposure. Missing/zero/negative exposure is not a valid log offset.
6. Explicit selection of Poisson rather than an automatic dispersion-test switch. Display mean/variance, Pearson/deviance residual summaries, fitted-vs-observed checks, and dispersion diagnostics as model checks, not as a p-value-based method-selection gate.
7. Explicit acknowledgement that Poisson assumes conditional variance equals conditional mean; overdispersion may make model-based standard errors too small. Negative-binomial and quasi-Poisson are distinct alternatives with different inferential contracts.

## Validation required before executable status

- Build a compact R 4.6.2 reference fixture from the pinned rStats.js Guide 13 / `test/fixtures/guide13.json` for both an ordinary Poisson model and a count-rate model with unequal exposure.
- Validate coefficients, fitted means, deviance, null deviance, AIC, residual degrees of freedom, convergence, summary standard errors/statistics/p-values, and offset alignment. Check exponentiated coefficients only as rate ratios when the offset is present.
- Add error/boundary tests for negative/non-integer counts, zero or negative exposure, missing predictors/exposure, aliased predictors, and non-convergence.
- Add adaptive question-flow tests for count-vs-score ambiguity, count-vs-rate target, independence, exposure selection, and missingness.
- Add production Chromium flows using the real catalog and run button, including a no-offset count model and an unequal-exposure rate model.
- Keep `poisson-count-regression` non-runnable until the full browser and reference gates pass.

## Source links

- [rStats.js v1.43.0 GLM implementation](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/glm.ts)
- [rStats.js v1.43.0 Analysis guide 13](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/13-counts-negative-binomial.md)
- [McCullagh & Nelder (1989), Generalized Linear Models](https://doi.org/10.1002/9780470689686)
- [Cameron & Trivedi (2013), Regression Analysis of Count Data](https://doi.org/10.1017/CBO9781139013567)


## Studio implementation status (2026-12-21)

The method is integrated and browser-verified for both the expected-count/no-offset and event-rate/log-exposure-offset targets. The Navigator requires explicit event-count semantics, independent units, prespecified predictors, a prespecified Poisson mean-variance model, and a positive exposure denominator for rates. It refuses clustered/repeated data and missingness without a prespecified complete-case policy. Production Chromium verification uses the pinned rStats.js v1.43.0 APIs and R 4.6.2 reference fixtures; Actions run 50759216304 passed 369/369 Node tests and the full browser suite. The quine reference has Pearson dispersion approximately 13.17; this is surfaced as a material overdispersion caution, not used as an automatic model-selection rule.
