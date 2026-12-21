# Multinomial logistic regression — API audit

Audit date: 2026-12-21  
Studio branch: `feature/statistical-method-navigator`  
Pinned implementation: `@numero-uno-jpn/rstats@1.43.0`

## Scope and source evidence

The candidate is `multinomial-logistic-regression`. The public API is `multinom(formula, data, options)` from `@numero-uno-jpn/rstats/regression`, implemented in [`src/models/multinom.ts`](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/multinom.ts). The implementation follows the documented baseline-category logit model and is independently checked against R/nnet fixtures.

## Statistical target

Multinomial logistic regression models the log odds of each non-reference outcome category versus a selected reference category. It is appropriate for an unordered nominal outcome with at least three categories. It is not an ordinal model and does not impose an ordering on categories.

For category k versus reference r, a coefficient is a change in log odds for that specific comparison; exponentiation gives a category-specific odds ratio. These are not a single global odds ratio.

## Verified API contract

- Formula call: `multinom("outcome ~ x1 + x2", data, options)`.
- The response may be a factor or numeric; numeric responses are converted to a factor of sorted distinct values. The Navigator must not infer nominal meaning or category order from numeric codes.
- `levels` controls factor levels; the first response level is the reference category. The first level must be explicitly selected from a defensible scientific reference, not chosen to optimize results.
- At least two classes are accepted by the API, but this Navigator route requires at least three unordered categories; binary outcomes route to binary logistic regression.
- `weights`: non-negative case weights (array or data column).
- `decay`: non-negative L2 penalty (default 0); it penalizes all coefficients including intercepts. With nonzero decay, the objective/deviance includes the penalty while standard errors use the unpenalized Hessian; ordinary likelihood-based inference/AIC interpretation must not be silently presented as if unpenalized.
- `maxit`: positive integer, default 100. `contrasts`: treatment (default), sum, or Helmert for factor predictors.
- Offset terms are explicitly unsupported and throw. Do not offer an exposure offset under this method; use a model that supports the intended offset.
- Rows with missing values are dropped by the NA-action path. The adapter must align response and all predictors and report the exact rows/counts used.
- The implementation uses Newton optimization; `converged` and `iter` are returned. Non-convergence, non-finite coefficients, singular Hessian / invalid standard errors, and separation-like instability must not be presented as a successful inferential result.
- Result fields include response `levels`, `columnNames`, coefficient and SE matrices (one row per non-reference level), `vcov`, `hessian`, `parameterNames`, `value`, `deviance`, `logLik`, `edf`, `aic`, `fittedValues`, `n`, `decay`, `converged`, `iter`, `model`, and `warnings`.
- Public companion methods include `multinomSummary`, `multinomVcov`, `multinomConfint`, `multinomPredict`, and `multinomAnova`. Prediction supports class/probability outputs; ANOVA compares nested models by likelihood-ratio tests.

## Design and intake requirements

1. Confirm the response is nominal and has no scientifically meaningful order. If ordered, use ordinal cumulative-link regression; if binary, use binary logistic regression.
2. Require at least three observed categories and show category counts before fitting. Sparse categories and sparse predictor-by-category cells must trigger a warning and review.
3. Ask for an explicit reference category and preserve all observed categories unless a scientifically justified category merge was prespecified.
4. Confirm independent observational units. Repeated/clustered outcomes need a mixed or marginal model, not ordinary multinomial regression.
5. Ask whether the target is adjusted association, prediction, or causal effect. Causal interpretation requires a separate causal design/assumption workflow.
6. Require prespecified predictors and reference levels. Do not use p-values or model fit to choose the reference category or collapse categories.
7. Keep `decay = 0` for ordinary likelihood-based inference unless penalization is explicitly intended and the different inferential interpretation is explained.
8. Display category-specific odds ratios and predicted probabilities, with the reference category and comparison direction visible in every table.

## Validation required before executable status

- Added `fixtures/multinomial-regression-rstats-1.43.0.json` with a 150-row, three-category R/nnet reference model, explicit reference level, coefficient and SE matrices, likelihood/deviance/AIC, and predicted probabilities/classes for new rows.
- Add tests for response levels/reference orientation, numeric response conversion safeguards, missing rows, zero weights/unused categories, two-level rejection at the Navigator layer, sparse cells, aliased predictors, non-convergence, and unsupported offsets.
- Compare coefficient matrices, standard errors, likelihood/deviance/AIC and predicted probabilities with the R fixture.
- Add browser flows for nominal three-category response and explicit reference selection; verify ordinal and binary outcomes are routed to their respective methods and clustered data are blocked.
- Keep `multinomial-logistic-regression` non-runnable until adapter, intake, reference, and production-browser gates pass.

## Source links

- [rStats.js v1.43.0 multinom implementation](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/models/multinom.ts)
- [rStats.js v1.43.0 multinomial regression fixture](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/multinomreg.json)
- [Agresti (2013), Categorical Data Analysis, 3rd ed.](https://doi.org/10.1002/9781118710944)
- [nnet package multinom documentation](https://cran.r-project.org/package=nnet)
