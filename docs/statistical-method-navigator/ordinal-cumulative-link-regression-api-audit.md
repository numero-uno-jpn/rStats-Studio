# Ordinal cumulative-link regression — API audit

Audit date: 2026-12-21  
Studio branch: `feature/statistical-method-navigator`  
Pinned implementation: `@numero-uno-jpn/rstats@1.43.0`

## Scope and source evidence

The candidate is `ordinal-cumulative-link-regression`. The public API is `clm(formula, data, options)` from `@numero-uno-jpn/rstats/regression`, implemented in [`src/models/clm.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/clm.ts) with link/threshold mathematics in [`src/models/clmCore.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/clmCore.ts). The public workflow and R 4.6.2 reference values are documented in [Analysis guide 3](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/03-ordinal-responses.md).

## Statistical target

A cumulative-link model relates an ordered categorical response to predictors through a latent variable and category thresholds. The default logit link is the proportional-odds model. Coefficients are shifts in the cumulative-link latent scale; they are not raw mean changes in the numeric category codes.

The response must have a scientifically defensible category order. Numeric storage does not establish order, and equal spacing between categories is not assumed.

## Verified API contract

- Signature: `clm("ordinal_y ~ x1 + x2", data, options)`. The response in the formula must be a factor (categorical column); at least two categories with positive weight are required.
- Explicit category order is supplied through `levels: { ordinal_y: ["low", "middle", "high"] }`. For string responses, this is essential; the guide explicitly gives levels. The Studio must not use lexical or first-occurrence order as scientific evidence.
- `link`: `logit` (default), `probit`, `cloglog`, `loglog`, or `cauchit`.
- `threshold`: `flexible` (default), `symmetric`, `symmetric2`, or `equidistant`. Constrained threshold structures require substantive justification and should not be selected automatically.
- `nominal`: optional one-sided formula for partial proportional odds (thresholds depend on selected predictors). `scale`: optional one-sided formula for scale effects, with `σᵢ = exp(zᵢᵀζ)`. These are distinct model extensions and should not be added merely to improve p-values.
- `weights`: non-negative case weights or a column name. `contrasts` and `levels` can control factor coding; `maxIter` is a non-negative integer (default 199); NA action is configurable.
- `clmSummary(fit)` returns estimate, standard error, z statistic and p-value rows, plus convergence information and warnings.
- `clmConfint(fit, { method: "profile" | "wald", level })` provides coefficient intervals; profile is the default and may fail to reach a limit, which is reported as a warning. Threshold parameters are not the default profile-interval target.
- `clmNominalTest(fit)` and `clmScaleTest(fit)` provide likelihood-ratio tests of location terms added to the nominal/scale parts. They are diagnostics for model structure, not an automatic p-value gate for retaining proportional odds.
- `clmPredict(fit, { type: "prob" | "class" | "cum.prob" | "linear.predictor", ... })` supplies category probabilities, classes or cumulative probabilities; `seFit` and `interval` are optional.
- The fit reports `convergence.code` (0 success, 1 singular Hessian, negative codes for failures), `maxGradient`, `condH`, `niter`, `aliased`, `warnings`, log-likelihood, AIC/BIC and the rows used. Nonzero convergence codes, aliased parameters, or non-finite estimates must not be presented as a successful inferential fit.

## Design and intake requirements

1. Confirm the response is ordinal and identify the exact category order from the instrument, protocol, or domain definition. Record whether higher categories mean more/less of the construct.
2. Confirm at least three ordered categories for this Navigator method ID; a two-category outcome belongs to a binary model.
3. Confirm the target is an adjusted association or prediction for an ordinal outcome, not an arithmetic mean of numeric category codes.
4. Confirm observational independence. Repeated or clustered ratings require a mixed ordinal model (e.g. CLMM), not ordinary CLM.
5. Prespecify predictors, reference levels, and missing-data policy. Avoid outcome-driven category collapsing and stepwise selection.
6. Display category counts and sparse predictor-by-category combinations before fitting. Flag empty or very sparse categories.
7. Start with proportional odds only when scientifically plausible. Offer nominal/scale extensions as explicit alternatives; show their assumptions and LR diagnostics, but do not automatically switch models based on a single test.
8. Report odds ratios as exponentiated latent-scale coefficients with the cumulative probability orientation explained; also show predicted category probabilities for interpretable covariate patterns.

## Validation required before executable status

- Added `fixtures/ordinal-clm-rstats-1.43.0.json` with the 72-row ordinal::wine R 4.6.2 reference case, including explicit category order, coefficients, summary table, log-likelihood/AIC, nominal/scale LR tests, profile intervals and predicted category probabilities.
- Add tests for explicit response ordering, two-level rejection, empty/sparse categories, aliased predictors, missingness across location/nominal/scale formulas, and nonzero convergence codes.
- Validate coefficient orientation and predicted probabilities against the fixture; verify profile intervals and nominal/scale diagnostics with tolerance appropriate to the optimizer.
- Add browser flows for a regular proportional-odds model and one justified partial proportional-odds extension. Verify category order is user-confirmed and clustered data are routed away from CLM.
- Keep `ordinal-cumulative-link-regression` non-runnable until all API, reference, adaptive intake and production-browser gates pass.

## Source links

- [rStats.js v1.43.0 CLM implementation](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/clm.ts)
- [rStats.js v1.43.0 cumulative-link core](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/clmCore.ts)
- [rStats.js Analysis guide 3: ordinal responses](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/03-ordinal-responses.md)
- [Christensen, Cumulative Link Models for Ordinal Regression with the R Package ordinal](https://cran.r-project.org/package=ordinal/vignettes/clm_article.pdf)
- [Agresti (2010), Analysis of Ordinal Categorical Data](https://doi.org/10.1002/9780470594001)
