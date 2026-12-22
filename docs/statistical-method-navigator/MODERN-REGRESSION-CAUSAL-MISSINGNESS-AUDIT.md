# Modern regression, causal-inference, and missing-data audit

**Reviewed:** 2026-12-22  
**Target API baseline:** `@numero-uno-jpn/rstats` v1.43.0  
**Navigator branch:** `feature/statistical-method-navigator`

## Executive result

Three additional regression families are now represented in `method-knowledge.v0.json`: robust M-estimation regression, quantile regression, and elastic-net regularized regression. Their public exports are confirmed in the v1.43.0 `regression` subpath. All three are deliberately marked `needs-integration` / `not-integrated` and have no candidate-producing decision rules. They must not appear as runnable recommendations until a Studio adapter, diagnostics, result validation, and browser tests exist.

Propensity-score weighting and matching APIs are also present in the v1.43.0 `causal` subpath, but the inspected functions construct weights/matches and assess covariate balance; they do not, by themselves, estimate and report a treatment-effect contrast with design-appropriate uncertainty. They are therefore documented as causal-workflow building blocks, not promoted as complete analysis methods.

The inspected missing-value API provides complete-case detection/omission and model `naAction` handling. No multiple-imputation engine or pooled-imputation inference export was found in the inspected v1.43.0 public API. The Navigator must not imply that missingness profiling or `naOmit` constitutes multiple imputation.

## 1. Robust M-estimation regression

**Verified exports:** `rlm`, `rlmSummary`, `rlmVcov`, `psiHuber`, `psiHampel`, `psiBisquare` from `@numero-uno-jpn/rstats/regression`.

**Evidence:** [regression entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/regression.ts), [rlm declarations](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/dist/models/rlm.d.ts), [Yohai (1987)](https://doi.org/10.1214/aos/1176350366).

- Supports M and MM estimation, Huber/Hampel/bisquare score functions, MAD/Huber/proposal-2 scale, robust weights, covariance output, and convergence diagnostics.
- The API's MM path uses a deterministic S start and fixed-scale redescending M step; this is not simply OLS with outliers removed.
- Potential role: a sensitivity/modeling option when the scientific target is a conditional location relationship and residual contamination is a concern.
- Limitations: robust residual weighting does not cure omitted-variable bias, nonlinearity, dependence, measurement error, or high-leverage predictor contamination. Robust weights are not automatic exclusion decisions.
- Current status: knowledge record added; not routed; not integrated; inferential behavior and adversarial leverage cases require separate validation.

## 2. Quantile regression

**Verified exports:** `rq`, `rqSummary`, `rqPredict`, `rqPredictInterval`, `rqAnova` from `@numero-uno-jpn/rstats/regression`.

**Evidence:** [regression entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/regression.ts), [rq declarations](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/dist/models/rq.d.ts), [Koenker & Bassett (1978)](https://doi.org/10.2307/1913643).

- Supports one or multiple conditional quantile probabilities, two fitting algorithms (`br`, `fn`), coefficient summaries using `nid` or `rank`, prediction and intervals, and Wald comparisons.
- Estimand: conditional quantiles of the outcome given predictors. This is not the same as a marginal median difference, a conditional mean, or an unconditional quantile treatment effect.
- Potential role: prespecified distributional heterogeneity questions where effects at selected conditional quantiles are scientifically meaningful.
- Limitations: selected tau values and model terms must not be searched for significance; clustered/repeated-data inference is not provided by this `rq` API; quantile crossing and support/stability need diagnostics.
- Current status: knowledge record added; not routed; not integrated.

## 3. Elastic-net regularized regression

**Verified exports:** `glmnet`, `glmnetCoef`, `glmnetPredict`, `cvGlmnet` from `@numero-uno-jpn/rstats/regression`.

**Evidence:** [regression entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/regression.ts), [glmnet declarations](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/dist/models/glmnet.d.ts), [Friedman, Hastie & Tibshirani (2010)](https://doi.org/10.18637/jss.v033.i01).

- Supports Gaussian, binomial, Poisson, and multinomial families; alpha controls the lasso/ridge mixture; lambda defines the penalty path.
- `cvGlmnet` requires explicit `foldid`; it returns `lambda.min`, `lambda.1se`, fold summaries, and optional held-out predictions.
- Potential role: prediction and shrinkage, especially when predictor count/collinearity makes unpenalized prediction unstable.
- Limitations: nonzero coefficients are not confirmatory significance tests; naive post-selection intervals/p-values are not supplied; random folds can leak subject/site/time information; preprocessing and feature selection must be nested inside resampling. The API does not implement an entire nested-validation or deployment-validation workflow.
- Current status: knowledge record added; not routed; not integrated. Do not present this as a direct inferential replacement for stepwise selection.

## 4. Propensity-score weighting and matching: available components, not a complete causal analysis

**Verified exports:** from `@numero-uno-jpn/rstats/causal`: `weightit`, `trimWeights`, `weightSummary`, `match`, `matchWeights`, `balTab`, `tableOneSmd`.

**Evidence:** [causal entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/causal.ts), [weighting declarations](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/dist/causal/weightit.d.ts), [matching declarations](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/dist/causal/match.d.ts), [balance declarations](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/dist/causal/balance.d.ts), [Rosenbaum & Rubin (1983)](https://doi.org/10.1093/biomet/70.1.41).

- `weightit` supports ATE/ATT/ATC/ATO with GLM propensity scores, CBPS, inverse-probability tilting, and entropy balancing; `weightSummary` reports weight behavior and effective sample size; `balTab` reports standardized mean differences and variance ratios.
- `match` performs nearest-neighbor matching on a supplied scalar score, without replacement, with documented random tie-breaking behavior; the caller must construct the score. `match` returns matched row indices/weights, not an outcome-effect estimate.
- These exports are valuable components for a future causal workflow, but an end-to-end analysis also needs explicit treatment/outcome roles, a causal estimand, pretreatment covariate selection, overlap/positivity assessment, balance diagnostics, an outcome-effect estimator, and uncertainty valid for the weighting/matching design.
- Required identification assumptions (consistency, conditional exchangeability/no unmeasured confounding, positivity, correct time ordering, and no adjustment for post-treatment variables) cannot be inferred from the dataset profile.
- Weight trimming is a sensitivity/design choice that changes the effective analysis and may change the target population; it must be recorded, not applied automatically.
- Current status: no new causal method record and no recommendation rule. Add only after a complete outcome-estimation/inference adapter is audited and tested.

## 5. Missing data: do not mistake omission for imputation

**Verified exports:** `completeCases`, `naOmit` from the descriptive subpath; model fitting functions accept `naAction` values `omit`, `exclude`, or `fail` where documented.

**Evidence:** [missing-value guide v1.43.0](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/docs/guide/14-missing-values.md), [missing declarations](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/dist/descriptive/missing.d.ts).

- The guide documents row-wise complete-case handling, omission, failure on missingness, and output padding under `exclude`.
- In the inspected v1.43.0 exports, no multiple-imputation procedure, imputation model, chained-equations workflow, or Rubin-rule pooling API was identified.
- Missingness patterns and rates are descriptive facts; they do not identify MCAR, MAR, or MNAR from observed data alone.
- Complete-case analysis can change the target population and induce bias unless its conditions are defensible. It must be justified and reported, not silently applied as a generic solution.
- Future MI support would require explicit variable roles, imputation model specification, type-aware methods, compatibility/convergence diagnostics, passive derivations where relevant, multiple completed datasets, pooled estimates/variance, and sensitivity analysis for departures from MAR. None should be simulated by a one-pass fill or mean substitution.
- Current status: no imputation method is added to the runnable catalog. The Navigator should ask about the prespecified missing-data strategy and abstain from claiming MI capability.

## 6. Decision and integration policy

1. API availability is not Studio execution availability. The three regression records added in this audit are deliberately unroutable and non-runnable.
2. Do not add propensity-score weighting/matching as a complete causal method until an outcome estimator and valid uncertainty procedure are integrated with balance/overlap diagnostics.
3. Do not label complete-case omission as imputation; do not infer MCAR/MAR/MNAR from missingness percentages or patterns alone.
4. Any new route needs positive, negative, and abstention scenarios, deterministic rules, a verified adapter, browser execution, and numerical reference or simulation validation appropriate to its inferential claims.
5. The current Studio branch's pinned v1.43.0 API baseline is the evidence boundary. Newer rStats.js exports must not be assumed available.

## Catalog changes in this audit

- Added `robust-m-estimation-regression`.
- Added `quantile-regression`.
- Added `elastic-net-regularized-regression`.
- All three have `apiAvailability: verified-public-export`, `status: needs-integration`, and `studioExecutionStatus: not-integrated`.
- No new candidate-producing rules were added; the existing runnable recommendation set is unchanged.