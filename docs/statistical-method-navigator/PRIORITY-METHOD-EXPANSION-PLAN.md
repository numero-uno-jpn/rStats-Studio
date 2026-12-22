# Priority method expansion plan

**Status:** source audit and guarded candidate foundation in progress; all six routed methods remain non-runnable  
**Branch:** `feature/statistical-method-navigator`  
**Target package:** `@numero-uno-jpn/rstats` v1.47.0  
**Scope:** multiple linear regression, binary logistic regression, linear mixed-effects models, generalized linear mixed models, generalized estimating equations, and meta-analysis.

## 1. Objective and safety boundary

Expand the Navigator so it can identify these analysis families when the research question and design justify them. The objective is not to maximize the number of recommendations. Each family must have a defensible estimand, design eligibility, explicit required context, diagnostics, interpretation, anti-misuse guidance, a pinned public API contract, a tested adapter, and positive, negative, and abstention scenarios.

A public export is not evidence that the Navigator can safely execute a method. Keep statistical suitability, API availability, Studio adapter status, and browser integration status separate. Candidate-producing rules may be added only after the method's estimand/design eligibility, explicit context questions, and positive/negative/abstention scenarios are defined. Candidate status is not execution permission: do not enable Run until the adapter, independent numerical validation, result checks, and browser smoke gates all pass.

All statistical calculations must be delegated to the pinned rStats.js public API. Adapter code may validate inputs, bind columns, encode categorical variables, and shape outputs; it must not reimplement regression or meta-analysis calculations.

## 2. In-scope families

### A. Multiple linear regression

Target: continuous outcome and one or more scientifically justified predictors, with explicit distinction between explanatory inference and prediction.

Required design/context:
- outcome and predictor role bindings;
- independent sampling unit and dependence structure;
- prespecified predictor strategy and covariate rationale;
- categorical reference levels and contrast coding;
- missing-data handling;
- model form, interactions, transformations, and nonlinear terms when scientifically justified;
- whether the goal is conditional association/estimation or prediction.

Safeguards:
- do not infer causal effects from observational regression;
- do not use stepwise p-value selection;
- do not interpret coefficients without coding/reference-level context;
- do not silently ignore clustering, repeated measures, influential observations, or missingness;
- check collinearity, residual structure, functional form, influence, and model specification.

### B. Binary logistic regression

Target: binary outcome with an explicitly confirmed event level and independent-unit design, unless an appropriate clustered/repeated method is selected instead.

Required design/context:
- event and non-event levels;
- outcome and predictor bindings;
- sampling design (including case-control versus cohort/cross-sectional);
- independent-unit confirmation;
- predictor strategy, reference levels, and missing-data handling;
- separation/sparse-data assessment and intended inferential target.

Safeguards:
- distinguish odds ratios from risks/risk ratios;
- do not infer event level from lexical order or numeric coding;
- do not treat case-control sampling as direct risk estimation;
- detect or warn about separation, sparse cells, overfitting, and unstable estimates;
- do not substitute ordinary logistic regression for clustered/repeated binary outcomes.

### C. Linear mixed-effects models (LMM)

Target: continuous outcome with repeated observations or hierarchical/clustered dependence and a scientifically defined grouping structure.

Required design/context:
- outcome and fixed-effect predictor bindings;
- subject/cluster/grouping identifiers and nesting/crossing structure;
- repeated-time variable and within-unit ordering where applicable;
- random intercept/slope structure and scientific rationale;
- covariance assumptions, missing-data policy, and estimation/inference target.

Safeguards:
- never infer repeated-unit identity from row order;
- do not equate random effects with fixed subgroup comparisons;
- flag too few clusters, singular fits, convergence problems, and unsupported covariance structures;
- do not claim a random-effects structure is identified merely because software returns estimates.

### D. Generalized linear mixed models (GLMM)

Target: non-Gaussian outcomes with clustered/repeated observations and an explicit family/link appropriate to the outcome.

Required design/context:
- outcome type, event level or count/exposure definition;
- grouping, nesting/crossing, and repeated-unit identifiers;
- family/link and offset/exposure where relevant;
- fixed and random effects with rationale;
- target interpretation (conditional/subject-specific versus population-average).

Safeguards:
- distinguish conditional GLMM effects from population-average GEE effects;
- do not choose family/link from numeric storage alone;
- require exposure/offset definitions for rates;
- warn about sparse events, separation, overdispersion, convergence, and singularity;
- do not imply a random-intercept model solves every dependence structure.

### E. Generalized estimating equations (GEE)

Target: marginal/population-average effects for correlated observations with identified independent clusters.

Required design/context:
- cluster identifier and cluster independence confirmation;
- outcome family/link, event level, and exposure/offset if needed;
- within-cluster working correlation structure and rationale;
- number and size distribution of independent clusters;
- robust/sandwich inference and small-cluster limitations;
- missingness and observation-time structure.

Safeguards:
- do not use row count as the number of independent units;
- warn when the number of independent clusters is inadequate for sandwich inference;
- distinguish population-average estimands from GLMM conditional estimands;
- do not silently assume exchangeable correlation;
- do not treat GEE as a general solution for informative cluster size or arbitrary missingness.

### F. Meta-analysis

This is a family, not one universal calculation. The initial scope is:
- continuous outcomes;
- binary outcomes;
- single proportions;
- correlations;
- incidence rates;
- generic effect-size inputs only when effect measure and variance are supplied/verified;
- study-level meta-regression only as a separate, guarded extension;
- funnel asymmetry and trim-and-fill as sensitivity/diagnostic methods, never as proof that publication bias is absent or corrected.

Required design/context:
- study identifier and independent-study unit;
- effect measure, direction, contrast, and variance/standard error for each study;
- compatible outcome definitions, comparator, follow-up, and estimand;
- within-study design and adjusted/unadjusted status;
- fixed/common-effect versus random-effects target and rationale;
- heterogeneity method, confidence interval method, and zero-event/small-study handling;
- dependency/multiple outcomes/multiple effects per study handling;
- for meta-regression, prespecified study-level moderators and ecological-inference warning.

Safeguards:
- do not pool incompatible estimands or effect measures;
- do not treat multiple effects from one study as independent;
- do not choose fixed versus random effects solely from a heterogeneity pretest;
- do not interpret I-squared as an absolute measure of clinical inconsistency;
- do not use funnel asymmetry tests or trim-and-fill as definitive publication-bias correction;
- do not infer missing study variances or continuity corrections without an explicit, justified policy.

## 3. Implementation sequence

1. **API/source audit:** inspect the v1.47.0 public entry points, declarations, implementation notes, and tests for each in-scope family. Record exact export names, signatures, defaults, accepted data shapes, return fields, warnings/errors, and unsupported options. Do not rely on memory or v1.43.0 notes.
2. **Method contracts:** update method knowledge with source-backed estimands, eligibility, required inputs, diagnostics, limitations, and evidence.
3. **Context and questions:** add only the design facts needed to distinguish the families; preserve explicit unknown/unsure answers and dependency invalidation.
4. **Decision rules:** add deterministic rules only where the confirmed context uniquely supports a route. Add global and method-specific abstentions for unresolved dependence, event coding, estimand, or data structure.
5. **Execution adapters:** delegate calculations to v1.47.0 functions; validate input shapes and returned objects; never enable execution on export existence alone.
6. **Numerical validation:** compare deterministic fixtures against independent published/reference calculations or a separately implemented trusted reference. Record tolerance, edge cases, and known differences.
7. **Scenario and browser validation:** positive, negative, boundary, and abstention fixtures; browser smoke coverage for every newly enabled adapter.
8. **Handoff:** update the app-agent contract with exact adapter mapping and required inputs. The application agent owns production forms and UI integration.

## 4. Initial audit inventory

The existing branch records several relevant families as unrouted, but the catalog source snapshot still identifies v1.43.0. That discrepancy must be resolved by checking the actual v1.47.0 package sources before any status or API claim is updated.

Known catalog IDs to audit first:
- `multiple-linear-regression`
- `binary-logistic-regression`
- `linear-mixed-effects-model`
- `generalized-linear-mixed-model`
- `generalized-estimating-equations`
- `generic-effect-size-meta-analysis`
- `continuous-outcome-meta-analysis`
- `binary-outcome-meta-analysis`
- `single-proportion-meta-analysis`
- `correlation-meta-analysis`
- `incidence-rate-meta-analysis`
- `meta-regression-study-level-moderators`
- `funnel-asymmetry-diagnostic`
- `trim-and-fill-sensitivity-analysis`

The above IDs are an audit starting point, not confirmation that every one has a complete v1.47.0 implementation. As of this checkpoint, 14 IDs have guarded candidate routes only: multiple linear regression, binary logistic regression, LMM, GLMM (binomial/Poisson), Gaussian GEE, six primary meta-analysis data types (generic effect/SE, continuous two-group, binary two-group, single proportion, correlation, incidence rate), study-level meta-regression, funnel asymmetry, and trim-and-fill. All 14 remain needs-integration / not-integrated and non-runnable.

## 5. Acceptance gates

A method may be marked `implemented-and-verified` only when all applicable items pass:
- source-backed public API and exact argument contract on v1.47.0;
- method record and explicit estimand/design eligibility;
- required questions and safe unknown/abstention behavior;
- positive and negative recommendation scenarios;
- adapter input validation and actual rStats.js delegation;
- numerical reference tests, including missingness and boundary cases;
- result validation and interpretation metadata;
- browser execution smoke test;
- handoff documentation updated.

Until then, retain `needs-integration` / `not-integrated` or a more precise non-runnable status. Never expose a Run action for a method that has not passed these gates.

## 6. Current implementation checkpoint (2026-12-22)

- Fourteen priority records have per-method v1.47.0 source provenance and corrected public package subpaths. The catalog-wide sourceSnapshot remains 1.43.0 pending the audit of all 97 records.
- Six method records have guarded recommendation candidates. Regression candidates require explicit predictor/model assumptions; mixed-model candidates distinguish conditional from population-average estimands; GEE is currently Gaussian-only and requires independent cluster/small-cluster review; generic meta-analysis requires confirmed effect/SE mapping and one independent effect per study.
- Hard abstentions block ordinary regression for dependent observations/post-hoc predictor selection, mixed/GEE estimand mismatches, meta-analysis dependence/scale incompatibility, and AR(1) GEE without confirmed within-cluster order.
- Current catalogs: 97 methods, 414 rules (97 candidate-producing; 195 hard abstentions), 328 questions, 518 scenarios (329 study-context expectations), and 81 methods connected to candidate-producing rules. 59 existing methods remain integrated-and-verified; all 14 new priority candidate routes remain non-runnable.
- The latest scenario evaluator check reports no mismatches across all 315 study-context scenarios and no missing method/rule/question references. JSON syntax and the new scenario contexts pass structural checks. Full Node and Chromium execution is still pending.

