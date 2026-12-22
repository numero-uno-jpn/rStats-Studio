# Priority method expansion — rStats.js v1.47.0 API audit

**Reviewed:** 2026-12-22  
**Package:** `@numero-uno-jpn/rstats` v1.47.0  
**Source tag:** `v1.47.0`  
**Navigator branch:** `feature/statistical-method-navigator`  
**Status:** public-entry-point audit confirmed; method-level contracts and numerical validation remain open.

## 1. Evidence inspected

The following source files were fetched from the rStats.js repository at the exact `v1.47.0` tag:

| Source | SHA | What it establishes |
|---|---|---|
| `package.json` | `aa338056fab157b79b08ca4d6d004e597b80fcc3` | Package version 1.47.0 and public subpath exports |
| `src/entries/tests.ts` | `ce426f0ec9cac2a99ec9c709f11fd40c99f2e640` | Public `lm`, `glm`, formula/model helpers |
| `src/entries/regression.ts` | `f762699d93f8a07ce59c3e932ef86fe8c7757d83` | Public `geeglm`, GEE summaries/covariance/prediction/ANOVA/QIC |
| `src/entries/mixed.ts` | `f78350e71c6e9a55c545eb499f541b2d63e56db7` | Public `lmer`, `glmer`, summaries, ANOVA, prediction, simulation and intervals |
| `src/models/lm.ts` | `87f063ae381c038b3728e7c009030ec03b2c1b2f` | Linear-model implementation and option/result contracts |
| `src/models/glm.ts` | `b94ee77c046e4390bf2757aa974c7bc267666ea3` | GLM family/link and option/result contracts |
| `src/models/gee.ts` | `63d6ec0c89c88d86c0ecb12faa4622a5dcc882a8` | GEE cluster, waves, family, working-correlation and robust-SE contracts |
| `src/models/lmer.ts` | `1d89fda6a5a5344922142bfe3af1875e5c335155` | LMM fitting approach and model contract |
| `src/models/glmer.ts` | `8a3002a270843f20719b7597130381f602c55e5b` | GLMM fitting approach and model contract |
| `src/meta/metagen.ts` | `7c3e2be1c4672efb8a7139775073a122ffd48532` | Generic effect/SE pooling, tau estimator and interval settings |
| `src/meta/metabin.ts` | `07d017d13fa5c949fed77be770e463c147353d80` | Binary study-count inputs, effect measures and zero-cell behavior |
| `src/meta/metaother.ts` | `7fd4383c48b85373fdb3678cc73cd29559082fe6` | Continuous, incidence, correlation, mean, rate and proportion pooling |
| `src/meta/metaextra.ts` | `9915888a9e534b1fab94040fd9d305f282e785b0` | Meta-regression, bias diagnostics, trim-and-fill and influence/subgroup methods |

The v1.47.0 package manifest's `exports` map explicitly maps `./tests`, `./regression`, and `./mixed` to the corresponding `dist/entries/*.js` runtime files and `dist/entries/*.d.ts` declaration files. Meta-analysis exports are included in `src/entries/tests.ts` in this tag. The package tarball and Studio browser bundle have not yet been independently installed/executed; browser availability and adapter compatibility remain open.

## 2. Confirmed family-to-export map

| Navigator family | v1.47.0 export(s) confirmed in source | Entry point |
|---|---|---|
| Multiple linear regression | `lm`, `confint`, `predict`, `modelMatrix`, influence diagnostics | `@numero-uno-jpn/rstats/tests` |
| Binary logistic regression | `glm` with binomial family; `glmSummary`, `glmConfint`, `glmPredict`, residual/influence diagnostics | `@numero-uno-jpn/rstats/tests` |
| Linear mixed-effects model | `lmer`, `lmerSummary`, `lmerContest`, `lmerAnova`, `confintLmer`, `lmerPredict`, `simulateLmer` | `@numero-uno-jpn/rstats/mixed` |
| Generalized linear mixed model | `glmer`, `glmerSummary`, `glmerAnova`, `confintGlmer`, `glmerPredict`, `simulateGlmer` | `@numero-uno-jpn/rstats/mixed` |
| Generalized estimating equations | `geeglm`, `geeSummary`, `geeVcov`, `geePredict`, `geeAnova`, `geeQIC` | `@numero-uno-jpn/rstats/regression` |
| Generic effect-size meta-analysis | `metagen` | `@numero-uno-jpn/rstats/tests` |
| Continuous-outcome meta-analysis | `metacont` | `@numero-uno-jpn/rstats/tests` |
| Binary-outcome meta-analysis | `metabin` | `@numero-uno-jpn/rstats/tests` |
| Single-proportion meta-analysis | `metaprop`, `metapropGlmm` | `@numero-uno-jpn/rstats/tests` |
| Correlation meta-analysis | `metacor` | `@numero-uno-jpn/rstats/tests` |
| Incidence-rate meta-analysis | `metainc`, `metarate` | `@numero-uno-jpn/rstats/tests` |
| Study-level meta-regression | `metareg` | `@numero-uno-jpn/rstats/tests` |
| Funnel asymmetry diagnostics | `metabias` | `@numero-uno-jpn/rstats/tests` |
| Trim-and-fill sensitivity | `trimfill` | `@numero-uno-jpn/rstats/tests` |

This table confirms that public source exports exist; it does not yet certify every method's inferential contract, browser bundle availability, adapter, or suitability for recommendation.

## 3. Important design distinctions confirmed by source

### Regression

- `lm` is the linear-model fit. The implementation supports matrix and formula/model-frame pathways, weighted least squares, contrasts/levels, intercept control, and missing-data action. The formula pathway carries terms/model-matrix information used by downstream ANOVA and prediction.
- `glm` supports a family specification including binomial and multiple other families. Binary logistic regression is specifically the binomial-family route, not a separate public function. The response event/success level must be explicitly fixed through the documented level/response coding contract.
- Ordinary `lm` and binomial `glm` do not themselves model repeated-unit or cluster dependence. Such designs must route to an appropriate mixed model or marginal model, or abstain.

### Mixed models

- `lmer` fits linear mixed models by REML or ML and returns fixed effects, covariance, variance components, random effects, fitted values and fit criteria.
- `glmer` fits generalized linear mixed models using Laplace approximation, adaptive Gauss-Hermite quadrature, or the documented approximation path.
- The `mixed` entry exposes separate summaries, ANOVA, predictions, simulation and confidence-interval functions. The adapter must preserve fit-object linkage and surface convergence/singularity warnings rather than reducing a fit to a coefficient array.

### GEE

- `geeglm` requires an explicit cluster `id`; `waves` can represent within-cluster order.
- Supported working correlations include independence, exchangeable, AR(1), unstructured, user-defined and fixed.
- The source identifies the robust sandwich standard-error option `san.se`.
- The number of independent clusters, not the total number of rows, governs the adequacy of robust sandwich inference. The Navigator must require cluster identity and report this limitation.

### Meta-analysis

- `metagen` accepts study effect estimates and standard errors, with common/random effects and heterogeneity settings.
- `metabin` accepts event and total counts for both arms and supports RR, OR and RD with Mantel-Haenszel, inverse-variance and Peto methods; zero-cell behavior is controlled by explicit options.
- The other meta functions expose separate input contracts for continuous outcomes, incidence, correlations, means, rates and proportions.
- `metareg`, `metabias` and `trimfill` are distinct secondary/sensitivity procedures. They must not be conflated with the primary pooling method.
- The common meta options expose a between-study variance estimator (default REML), random-effects interval choice (classic or Hartung-Knapp), tau-squared interval method, and separate confidence levels for study, pooled, prediction and heterogeneity intervals.
- Source comments record a 1.47.0 behavior change: studies with missing count inputs in `metabin` and several `metaother` procedures are omitted from pooling and counted in data-usage reporting rather than causing an error. Adapters must preserve and display this usage information.

## 4. Known audit gap: catalog version metadata

The catalog-wide `sourceSnapshot` still says rStats.js 1.43.0, because the full 97-method catalog has not yet been audited end-to-end. The 14 priority records in this expansion were individually refreshed to `verifiedVersion: "1.47.0"` and their actual package subpaths after source inspection: `lm`/`glm` use `tests`, mixed models use `mixed`, GEE uses `regression`, and the listed meta-analysis functions use `tests`. Other method records retain their prior provenance until individually reviewed. Do not change the global snapshot until that catalog-wide audit is complete.

## 5. Remaining work before any of these methods can be enabled

- Fetch and review complete declarations/options/result types for every selected export.
- Verify exact subpath imports from the installed 1.47.0 package and browser bundle.
- Review existing Navigator records and determine whether they describe the correct estimand, design, diagnostics, missingness, and limitations.
- Add context questions only for facts that are not reliably inferable from the data profile.
- Design positive, negative and abstention scenarios before enabling candidate-producing rules.
- Build thin adapters that validate inputs and call rStats.js; preserve warning and data-usage metadata.
- Compare deterministic outputs with independent reference fixtures and test edge cases.
- Add browser smoke tests and only then mark each method runnable.

No new recommendation route or Run gate is enabled by this audit document.
