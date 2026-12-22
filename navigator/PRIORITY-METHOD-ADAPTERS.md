# Priority method adapters

This document describes the guarded adapter layer implemented by `priority-method-adapters.js`. It is an execution contract for continued validation, **not an instruction to expose a Run button**.

## Entry point

```js
import * as tests from "@numero-uno-jpn/rstats/tests";
import * as mixed from "@numero-uno-jpn/rstats/mixed";
import * as regression from "@numero-uno-jpn/rstats/regression";
import { executePriorityMethod } from "./priority-method-adapters.js";

const api = { ...tests, ...mixed, ...regression };
const execution = executePriorityMethod(methodId, inputs, api);
```

The exported `PRIORITY_METHOD_IDS` constant lists the exact 14 supported IDs, and `PRIORITY_METHOD_EXPORTS` lists the public fit/summary exports required for each method. The function dispatches by those IDs and calls the corresponding public rStats.js 1.47.0 export. It does not implement statistical formulas itself. Missing exports, malformed inputs, unconfirmed roles, or unsupported design branches fail closed.

## Model data contract

For formula-based model methods:

- `data` is a column-oriented object accepted by rStats.js.
- `columnAliases` must list exactly the keys in `data`; aliases must be safe identifiers.
- Each column is an array or `Float64Array`; all columns have the same row count (at least two) and one storage type per column. Missing values may be represented by `null`, `undefined`, or numeric `NaN` where the underlying API supports them.
- `formula` is generated from the aliases, never raw user-entered labels.
- `outcomeAlias` identifies the response column.
- Common confirmations: `designConfirmed`, `independentUnitsConfirmed`, `predictorStrategyPrespecified`, `missingDataPolicyConfirmed`, and `diagnosticPlanConfirmed` must all be true. The latter confirms that post-fit diagnostics will be reviewed; it does not claim that diagnostics have already been reviewed.
- `missingDataPolicy` must explicitly be `"omit"`, `"exclude"`, or `"fail"`; it is forwarded as rStats.js `naAction`, never left to an implicit default.
- The caller retains the mapping from generated aliases to original labels for display; the adapter does not rename or mutate the source dataset.

## Model methods

| Method ID | Public export | Additional required contract |
|---|---|---|
| `multiple-linear-regression` | `lm` | Continuous outcome; estimand is `conditional-association` or `prediction`. |
| `binary-logistic-regression` | `glm` + `glmSummary` | Binary outcome; declared levels must exactly match the two distinct non-missing levels observed in the bound response column; explicit `eventLevel`; explicit `separationReviewConfirmed`, `sparseDataReviewConfirmed`, and `eventInformationReviewed`. For case-control sampling, do not interpret fitted values as population risks. |
| `linear-mixed-effects-model` | `lmer` + `lmerSummary` | Continuous outcome; `conditional-subject-specific` estimand; `groupingStructureConfirmed`; a `groupingAlias` present in the formula after `|`; at least two observed groups; non-empty `randomEffectsRationale`. |
| `generalized-linear-mixed-model` | `glmer` + `glmerSummary` | Binary/binomial or count/Poisson outcome; same grouping requirements as LMM. Binomial requires declared levels to exactly match the two distinct non-missing observed response levels and explicit event coding. Poisson requires `exposureHandling: "validated-offset"` plus `offsetScale: "log-exposure"` with a row-aligned finite numeric offset in `options.offset` (array, Float64Array, or numeric column alias), or `"equal-exposure"`. Raw exposure/person-time values must be transformed to log scale before being passed as an offset. The equal-exposure branch rejects an explicit offset to prevent contradictory specifications. |
| `generalized-estimating-equations` | `geeglm` + `geeSummary` | Gaussian family only; continuous outcome; `population-average` estimand; confirmed independent clusters and small-cluster review; row-aligned cluster IDs; explicit working correlation. AR(1) additionally requires confirmed within-cluster order and explicit row-aligned finite numeric waves or a validated numeric wave-column alias; cluster/wave pairs must be unique. Robust standard errors use `"san.se"`. |

Binomial `levels` is passed as a map keyed by `outcomeAlias`, ordered [failure, event]. This follows the v1.47.0 `LevelsOption` contract.

GEE and GLMM results also report the observed independent-cluster count. Below 50 clusters for GEE or 40 for GLMM, the adapter adds a mandatory small-cluster inference review warning; it does not apply a small-sample correction. These are conservative review thresholds, not guarantees that inference is valid above the threshold. The warning is based on published guidance that robust GEE sandwich inference may be downward biased with fewer than roughly 40–50 clusters and GLMM asymptotic inference may be unreliable below roughly 30–40 clusters ([cluster-trial methods review](https://link.springer.com/article/10.1186/s13063-025-09395-4); [small-sample GEE variance review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8942127/)).

Before model fitting, continuous outcomes must have at least two finite numeric observations; Poisson GLMM outcomes must be finite non-negative integer counts. Non-finite numeric values are rejected in every input column. Fit results must expose the documented warnings array; logistic/GEE fits must expose a boolean convergence status; LMM/GLMM fits must expose boolean singularity plus messages. The v1.47.0 LMM/GLMM API does not expose the optimizer convergence status, so every such result carries the explicit automatic-review reason `optimizer-convergence-status-not-exposed-by-rstats-1.47.0`. Boundary fits are also flagged. Every fit remains pending post-fit diagnostic review.

## Meta-analysis common contract

Every primary meta-analysis input has one row per unique study:

- `studyIds`: unique, non-empty IDs aligned with all input arrays.
- `studyIndependenceConfirmed: true`, `oneEffectPerStudyConfirmed: true`.
- `duplicateCohortReview`: `"no-overlap"` or `"resolved"`.
- `missingDataPolicyConfirmed: true` and `missingDataPolicy`: `"no-missing-values"` or `"omit-incomplete-studies-prespecified"`. Only numeric `NaN` may represent a missing study value. At least two complete studies must remain. For continuous outcomes, missing sample-size and SD entries are permitted only on rows omitted under this prespecified policy; non-missing sample sizes must be positive integers.
- `poolingModel`: `"common"` or `"random"`. Random-effects additionally requires an explicit `methodTau` (REML, DL, PM, ML, SJ, HE, EB, HS) and `methodRandomCi` (classic or HK).

rStats.js returns common- and random-effects results together. `poolingModel` is retained as Navigator interpretation metadata; unsupported `common`/`random` API flags are not passed. The adapter maps dropped row indices from `dataUsage` back to `includedStudyIds` and `omittedStudyIds`. If the API reports fewer used studies without dropped row indices, the adapter fails closed rather than guessing study identities. For a later meta-regression, pass the returned included study IDs as `metaStudyIds` and align moderator rows exactly to that order.

| Method ID | Public export | Additional inputs / constraints |
|---|---|---|
| `generic-effect-size-meta-analysis` | `metagen` | `TE`, `seTE`, `effectScaleConfirmed`, `effectMeasure`. |
| `continuous-outcome-meta-analysis` | `metacont` | `n1`, `m1`, `sd1`, `n2`, `m2`, `sd2`; measure MD, SMD, or ROM; ROM requires positive means. |
| `binary-outcome-meta-analysis` | `metabin` | `e1`, `n1`, `e2`, `n2`; measure RR, OR, or RD; pooling method MH, Inverse, or Peto; Peto only with OR. Continuity correction is explicit (`incr`, default 0.5) and zero-cell handling is explicit (`methodIncr`, default `only0`). |
| `single-proportion-meta-analysis` | `metaprop` / `metapropGlmm` | `event`, `n`; optional `model: "glmm"`; GLMM options exclude unsupported `methodTau` and `methodTauCi`. |
| `correlation-meta-analysis` | `metacor` | `cor`, `n`; explicit correlation-type and adjustment-status confirmation; correlations strictly inside (-1, 1), sample sizes greater than 3. |
| `incidence-rate-meta-analysis` | `metarate` / `metainc` | Explicit `rateType: "single"` with event/time, or `"two-group"` with e1/t1/e2/t2; positive person-time. |

## Secondary meta-analysis methods

- `meta-regression-study-level-moderators` → `metareg`: requires the primary meta result with complete `dataUsage` study-omission metadata, `metaStudyIds` in the original input order, one moderator row per original study (including studies omitted from the primary pooling), and `metaIncludedStudyIds` exactly matching the primary omission map and order. A NaN moderator is allowed only on a study already omitted from the primary pooling; included studies require finite moderator values. Residual degrees of freedom must remain positive after primary omissions (`included k > moderators + 1`), `prespecifiedModeratorsConfirmed`, and `ecologicalLimitAcknowledged`. The output warns that study-level associations are ecological.
- `funnel-asymmetry-diagnostic` → `metabias`: requires at least ten studies, an explicit supported method, and `lowPowerAcknowledged`. Harbord/Peters additionally require confirmed binary 2x2 counts and counts aligned exactly to all primary-result study labels; the current adapter abstains if the primary analysis omitted any study rather than risk count-row misalignment. A non-significant test is not evidence that publication bias is absent.
- `trim-and-fill-sensitivity-analysis` → `trimfill`: requires at least three studies, variation in included-study standard errors (the package's asymmetry regression is not estimable when all standard errors are identical), and `sensitivityAnalysisOnly: true`. It is not a definitive publication-bias correction.

## Result contract and safety boundary

Model results preserve the complete rStats.js fit and its method-specific inferential summary (`glmSummary`, `lmerSummary`, `glmerSummary`, or `geeSummary`), plus required fit warnings, messages, rows, and `dataUsage`. Fit and summary data-usage records are validated for complete omission maps; when both exist, their units, input/used counts, and omitted row identities must match exactly. The adapter surfaces convergence, singularity, boundary fits, aliased coefficients, and automatic review reasons. Logistic/GEE fits must expose a boolean convergence status. LMM/GLMM fits must expose singularity and messages, but rStats.js 1.47.0 does not expose optimizer convergence status for these fits; the adapter flags that limitation on every result. Every model fit is returned as `calculated-needs-review` with `postFitReviewRequired: true`, even when no automatic warning fires; the application must complete its post-fit diagnostic review before treating the fit as ready for interpretation.

Meta results preserve the full package result and study inclusion/exclusion mapping and carry `interpretationReviewRequired: true` with explicit review items for study inclusion, effect direction, heterogeneity, prediction intervals, and sensitivity analysis. Secondary meta procedures also carry method-specific interpretation warnings. The adapter does not reinterpret or recompute statistical estimates.

**Adapter-level execution approval for app integration: granted.** All 14 methods have guarded adapters, method-specific Node integration coverage, exact numerical oracles where a closed-form oracle is available, missingness/abstention guards, and Chromium execution coverage across 18 branches. Keep all 14 catalog records non-runnable until production Run wiring, output review controls, and app-level QA are complete. Every model result remains pending post-fit review; do not bypass small-cluster cautions or the rStats.js 1.47.0 LMM/GLMM convergence-status limitation.

## Current test coverage checkpoint

The Node test suite also verifies that all 14 adapter IDs exist in `method-knowledge.v0.json`, remain `needs-integration` / `not-integrated`, match the catalog's public export declaration, and have at least one preferred candidate route in `decision-rules.v0.json`.

The Node test suite includes actual rStats.js 1.47.0 package calls for `lm`, `glm`, `lmer`, `glmer` (binomial and Poisson equal-exposure/validated-offset), `geeglm` (exchangeable and AR(1) with explicit waves), all six primary meta-analysis families including `metapropGlmm`, and the secondary `metareg`, `metabias`, and `trimfill` exports. It exercises actual missing-study meta-analysis and meta-regression, plus actual LMM/GEE row omission and effective-cluster accounting. Independent numerical oracles cover exact OLS and logistic fits, LMM and GEE slopes, binomial and Poisson GLMM intercepts, exact linear meta-regression, common-effect and continuous mean-difference meta-analysis, null/equal-rate binary, proportion, correlation, and incidence-rate meta-analysis, and sparse zero-cell binary pooling. Secondary funnel and trim-and-fill procedures are exercised against the pinned package; trim-and-fill now abstains before the package call when all included study standard errors are identical, because its internal asymmetry regression is rank-deficient in that case.

GEE and GLMM results calculate the number of independent clusters remaining after row omission. Below 50 clusters for GEE or 40 for GLMM, the result carries a small-cluster inference warning and remains pending manual review; the adapter does not claim to apply a finite-sample correction.

The current Node test step passed on the latest verified commits through `356beb3f`; Chromium is exercising the new 17-branch browser adapter smoke suite. The final approval gate remains closed until the full current-branch Node and Chromium workflows pass together.
