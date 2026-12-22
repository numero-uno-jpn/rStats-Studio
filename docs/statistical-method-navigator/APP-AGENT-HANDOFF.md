# Statistical Method Navigator — app-agent handoff

**Status:** foundation ready for application integration  
**Branch:** `feature/statistical-method-navigator`  
**Baseline date:** 2026-12-22  
**Pinned statistics package:** `@numero-uno-jpn/rstats` v1.47.0 (Node and Chromium CI validated)

## 1. Scope and ownership

The decision/recommendation foundation is ready for integration against rStats.js v1.47.0. The existing 59 integrated methods remain browser-validated; in addition, all 14 priority regression/clustered/meta-analysis methods have guarded adapters, actual v1.47.0 package integration tests, model summaries, independent numerical oracles, and a Chromium smoke suite covering 18 execution branches. The adapter foundation is approved for app integration. The 14 methods remain non-runnable in the catalog until the app-building agent completes production UI wiring, post-fit review gates, and app-level QA. The app-building agent owns production planning forms, UI integration, layout, accessibility, application-state wiring, and subsequent fine adjustments.

This handoff does **not** claim that the target application's final UI integration or every manual QA item is complete. Keep the foundation's statistical logic, explicit confirmations, abstentions, and execution gates intact while integrating it.

## 2. Verified foundation at handoff

| Area | Current status |
|---|---:|
| Method knowledge records | 97 (includes 8 grouped v1.44 planning records) |
| Existing API records retained from v1.43.0 | 89 (59 integrated methods browser-validated on v1.47.0; 30 remain unrouted) |
| Methods connected to candidate-producing rules | 81 |
| Methods marked `implemented-and-verified` in the branch harness | 59 |
| Methods still `needs-integration` and not yet integrated | 38 (8 are guarded planning candidates) |
| Decision rules | 414 |
| Candidate-producing rules | 97 |
| Hard-abstention rules | 195 |
| Questions | 328 |
| Prespecified scenarios | 518 |
| Study-context scenario expectations | 329 |
| Hard-abstention coverage | 195/195 (180 scenario-backed; direct engine tests retained) |
| Node test suite | Latest full Node test step passed on the priority-adapter branch |
| Chromium browser smoke suite | Existing baseline and 18 priority-adapter execution branches passed; latest docs-only branch run is in progress |

The 13 methods listed below and the three source-checked modern-regression methods documented in section 3 remain unrouted. Fourteen priority methods now have guarded candidate routes (ordinary linear/logistic regression, Gaussian LMM, binomial/Poisson GLMM, Gaussian GEE, six primary meta-analysis data types, study-level meta-regression, funnel asymmetry, and trim-and-fill), but all 14 remain non-runnable. The eight v1.44 planning records are also guarded and non-runnable; all 38 methods still require integration or execution validation. Do not expose any of them as executable merely because their rStats.js public export is verified:

```text
time-dependent-roc
negative-binomial-regression
restricted-mean-survival-time
prospective-power-paired-mean
prospective-power-two-proportions
prospective-power-correlation
precision-sample-size-mean
precision-sample-size-proportion
exact-mcnemar-power-sample-size
conover-all-pairs-after-friedman
nemenyi-all-pairs-after-friedman
tost-two-sample-raw-mean-equivalence
tsum-tost-summary-statistics-equivalence
robust-m-estimation-regression
quantile-regression
elastic-net-regularized-regression
```

## 3. Files and contracts

### Core modules

- `navigator/dataset-profile.js` — builds a profile from column-oriented in-memory data.
- `navigator/decision-engine.js` — pure decision engine: profile synchronization, question resolution, answer application, rule evaluation, abstention, and recommendation construction.
- `navigator/method-execution.js` — individual `prepare...` and `execute...` adapters for the 59 bounded methods.
- `navigator/priority-method-adapters.js` — `executePriorityMethod(methodId, inputs, api)` for the 14 guarded regression/clustered/meta-analysis methods; see `navigator/PRIORITY-METHOD-ADAPTERS.md` for the exact contracts. The app layer is authorized to integrate these adapters, but must retain the catalog's non-runnable status until the Run flow, explicit confirmations, output display, small-cluster cautions, and post-fit review checklist are wired and app-level QA passes.
- `navigator/browser-smoke.mjs` — Chromium end-to-end smoke harness.
- `navigator/*.test.mjs` — dataset-profile, decision-engine, catalog, and method-execution tests.

### Method-selection policy

- `docs/statistical-method-navigator/MODERN-METHOD-PREFERENCE-POLICY.md` records the modern-method preference contract and its qualifications. Preserve the deterministic routes and abstentions during UI integration; do not turn these preferences into unconditional bans or infer missing design facts.
- The regression contract in `navigator/decision-catalog.test.mjs` protects Welch over pooled Student t for independent two-group mean differences, Brunner–Munzel for its relative-effect target, Pearson/Fisher/Boschloo categorical-association sampling-framework distinctions, and suppression of stepwise p-value selection.

### Additional modern-method audit

- `docs/statistical-method-navigator/MODERN-REGRESSION-CAUSAL-MISSINGNESS-AUDIT.md` records the v1.43.0 API audit for robust M-estimation, quantile regression, elastic-net regularization, propensity weighting/matching building blocks, and missing-data handling.
- Three new method records are source-checked but intentionally non-runnable and unrouted. Do not expose them as executable without adapters, positive/negative/abstention scenarios, browser tests, and numerical validation.
- Propensity-score APIs currently provide weighting/matching and balance components, not a complete outcome-effect estimator/inference workflow. Missing-value omission is not multiple imputation; no MI API was identified in the inspected v1.43.0 exports.

### Catalogs and schemas

- `docs/statistical-method-navigator/method-knowledge.v0.json`
- `docs/statistical-method-navigator/decision-rules.v0.json`
- `docs/statistical-method-navigator/question-catalog.v0.json`
- `docs/statistical-method-navigator/decision-scenarios.v0.json`
- Adjacent `*.schema.json` files define the catalog/profile/context contracts.

### Dataset profile input

`buildDatasetProfile(data, options)` expects a **column-oriented object of arrays**, for example:

```js
{
  age: [42, 51, null],
  group: ["control", "treatment", "control"],
  score: [10, 15, 12]
}
```

The arrays must have equal lengths. The profile builder requires rStats.js descriptive functions through `options.stats`: `mean`, `sd`, `median`, `IQR`, `quantile`, `skewness`, `kurtosis`, and `hist`. Optional `orderedLevels` and `measurementOverrides` are keyed by source column name. Preserve the returned profile column IDs; do not reconstruct IDs from labels.

Raw rows remain local to the browser. Do not upload the dataset to a server as part of Navigator integration.

## 4. Decision-engine API

The main integration sequence is:

1. `buildDatasetProfile(data, { stats, orderedLevels, measurementOverrides })`
2. `createInitialStudyContext()`
3. `synchronizeContext(studyContext, profile)` whenever the dataset/profile changes.
4. `buildNavigatorState({ profile, studyContext, questions, rules, methods, answeredQuestionIds })`
5. Render `nextQuestion`, then apply an answer with `applyQuestionAnswer(...)`.
6. Store **both** values returned by `applyQuestionAnswer`: `studyContext` and `answeredQuestionIds`.
7. Rebuild the navigator state after every answer.

The key contracts are:

```js
const initialContext = createInitialStudyContext();
// { contextVersion: "0.1" }

const synchronized = synchronizeContext(studyContext, profile);
// Returns a normalized context clone; store the returned value.

const applied = applyQuestionAnswer(
  studyContext,
  resolvedQuestion,
  answer,
  profile,
  answeredQuestionIds
);
// Returns { studyContext, answeredQuestionIds }.
// The engine invalidates dependent downstream answers when an upstream answer changes.

const state = buildNavigatorState({
  profile,
  studyContext: applied.studyContext,
  questions,
  rules,
  methods,
  answeredQuestionIds: applied.answeredQuestionIds
});
// Returns:
// { studyContext, nextQuestion, recommendations, warnings,
//   abstentions, matchedRules, pendingAsks }
```

- `getNextQuestion(questions, rules, profile, studyContext, answeredQuestionIds)` returns the next resolved question or `null`.
- `buildRecommendations(methods, rules, studyContext)` returns `recommendations`, `warnings`, `abstentions`, and `matchedRules`.
- `resolveQuestion` / `resolveOptionsSource` resolve dynamic choices from the current profile and context. Prefer the resolved question returned by `getNextQuestion`; do not recreate option filtering in the UI.

### Dataset and navigation state

- On a dataset edit/re-import that can change the meaning or identity of columns, rebuild the profile, reset the Navigator context/answered-question state, and start the intake again. The branch browser tests verify that data edits clear stale answers.
- A language-only switch must preserve study context and the current question.
- `applyQuestionAnswer` owns dependency resets. Do not manually preserve descendant answers after an upstream answer changes.
- Composite questions are answered with an object keyed by the question field IDs. Use the option values supplied by the question catalog, including explicit `unsure` values; do not invent fallback values.

## 5. Recommendation and execution contract

Each recommendation includes the method record, `methodId`, action/priority/rule IDs, exploratory label, `runnable`, and `integrationStatus`.

Only present a Run action when **both** conditions hold:

- `recommendation.runnable === true`
- The app has a matching, tested method-execution adapter for that method ID.

The engine's runnable gate requires the catalog's verified public export, `studioExecutionStatus === "implemented-and-verified"`, `implementation.status === "implemented"`, and no matching `mark-not-runnable` rule. Do not infer runnable from API availability alone.

The method record contains the explanatory content the UI should surface: name, estimand, design eligibility, minimum data, assumptions, diagnostics, interpretation, anti-misuse guidance, implementation/API contract, evidence, and review status.

The app layer must dispatch only to the matching adapter in `navigator/method-execution.js` and pass the pinned rStats.js public function explicitly. The adapters are dependency-injected; do not replace them with handwritten statistical calculations.

### Abstention behavior

- A hard abstention with no `methodIds` suppresses all recommendations.
- A method-specific abstention suppresses only the listed method(s).
- Warnings, exclusions, exploratory labels, and `mark-not-runnable` are separate rule actions; do not collapse them into one generic warning.
- Always show the reason for an abstention. Never silently substitute a different test or infer missing study-design facts.

## 6. Non-negotiable statistical safeguards

- Do not use observed p-values, significance, or the most favorable result to choose the analysis or route.
- Do not infer independence, pairing, repeated-unit identity, cohort separation, ordinal category order, positive/event level, reference-standard meaning, or missing-data policy from column shape alone.
- Numeric storage does not establish a continuous measurement scale. Preserve explicit unknown/unsure states.
- Do not infer category equivalence from matching labels; require the documented confirmation.
- Do not switch methods automatically when a required assumption or design fact is unknown. Preserve abstention until the user resolves the issue or explicitly revises the plan.
- Keep statistical suitability, public API availability, and Studio execution status distinct.

## 7. Integration acceptance checklist

- [ ] Integrate the foundation into the target application's intended Navigator surface without changing existing worksheets unexpectedly.
- [ ] Keep catalog loading same-origin and recoverable on fetch failure.
- [ ] Preserve local-only raw-data handling.
- [ ] Wire dataset changes, language changes, Back, Restart, Not sure/skip, and composite questions to the engine contracts above.
- [ ] Render dynamic options from resolved question objects and current observed values.
- [ ] Render method rationale, estimand, eligibility, assumptions, diagnostics, interpretation, cautions, evidence, and status.
- [ ] Gate Run actions on `runnable` and a method-ID adapter; verify that all 30 unrouted methods have no Run action.
- [ ] Preserve global and method-specific abstentions and their explanations.
- [ ] Complete keyboard-only, focus-order, screen-reader, and color-contrast review.
- [ ] Audit all method cards and every method's Run/status behavior in the final application.
- [ ] Run `npm test` (Node 22+) and the full Chromium browser-smoke suite after integration.

## 8. Known validation limits

The foundation's automated tests and Chromium smoke suite pass, but this is not a claim of exhaustive independent numerical validation for every method and edge case. Continue the open items in `VALIDATION-CHECKLIST.md`, especially:

- adversarial fixtures proving p-values never influence routing;
- independent reference-value and missing-data edge comparisons for every enabled method;
- full Back/Restart/Not sure/skip coverage across every question type;
- complete accessibility and contrast certification;
- full final-app method-card and execution-path audit.

## 9. Handoff boundary

The decision/recommendation foundation, method status gates, hard-abstention coverage, and automated regression baseline are ready. The app-building agent now owns production UI integration and the subsequent application-specific refinements. Any change to decision rules, method eligibility, method adapters, or statistical assumptions must add/adjust scenarios and rerun the automated and browser validation before handoff acceptance.


## 8. rStats.js 1.44–1.47 planning method additions (guarded, non-runnable)

Eight grouped knowledge records now document all 16 new v1.44 planning exports. They are source-checked against the v1.47.0 declarations and have dedicated guarded candidate rules, but deliberately remain non-runnable until their UI forms are integrated and validated:
- TrialSize: two-independent-means planning (equality/equivalence/NIS).
- TrialSize: two-independent-proportions planning (equality/equivalence/NIS).
- TrialSize: exponential-survival planning (equality/equivalence/NIS).
- TrialSize: Cox PH planning (equality/equivalence/NIS).
- TrialSize: approximate paired-binary McNemar sample size.
- WebPower: repeated-measures ANOVA planning.
- WebPower: Pearson/partial-correlation planning.
- Randomized phase-II multi-arm selection design.

The method catalog has 97 records. The 59 previously integrated methods remain verified; 16 methods remain unrouted, eight planning families remain guarded/non-runnable, and 14 regression/mixed/GEE/meta-analysis methods are guarded candidates only. Do not enable execution until method-specific adapters, independent numerical references, and browser tests pass.


## 9. Planning-method execution boundary

Eight grouped knowledge records document all 16 new v1.44 planning exports. Dedicated intake, eight guarded candidate rules, and eight scenarios are now present:
- TrialSize: two-independent-means planning (equality/equivalence/NIS).
- TrialSize: two-independent-proportions planning (equality/equivalence/NIS).
- TrialSize: exponential-survival planning (equality/equivalence/NIS).
- TrialSize: Cox PH planning (equality/equivalence/NIS).
- TrialSize: approximate paired-binary McNemar sample size.
- WebPower: repeated-measures ANOVA planning.
- WebPower: Pearson/partial-correlation planning.
- Randomized phase-II multi-arm selection design.

All eight are still `needs-integration` and non-runnable. Their rules require the planning family, target, design confirmation, prespecified assumptions, acceptable provenance, and availability of method-specific inputs. The calculation dispatch adapter is available in `navigator/method-execution.js` and has Node tests against the actual v1.47.0 package. The app agent owns the planning forms, application-state wiring, validation UX, and browser-level UI integration. Keep Run disabled until those per-method inputs are wired and browser-validated.

## 10. Priority regression, mixed-model, GEE, and meta-analysis routes (candidate-only)

**Adapter call contracts:** see [PRIORITY-METHOD-ADAPTER-CONTRACTS.md](./PRIORITY-METHOD-ADAPTER-CONTRACTS.md) for confirmed rStats.js 1.47.0 imports, call signatures, input constraints, option handling, and result/warning contracts.

- Fourteen priority method records carry per-method rStats.js v1.47.0 source provenance and corrected package subpaths. The catalog-wide source snapshot remains 1.43.0 until all 97 records are audited.
- Ordinary multiple linear regression and binary logistic regression have guarded routes. They require prespecified predictors, reviewed functional form/collinearity/missingness, independent units, and (for logistic regression) explicit event coding plus separation/event-information review. Post-hoc predictor selection and dependent data abstain.
- Gaussian LMM is a candidate only for a conditional subject-/cluster-specific target with explicit grouping IDs and a justified random-effects structure. Binomial/Poisson GLMM candidates additionally require event coding or a validated/equal-exposure offset decision.
- Gaussian GEE is a candidate only for a population-average target with explicit independent cluster IDs, cluster-count/small-sample review, justified working correlation, and missing-data policy. AR(1) additionally requires confirmed within-cluster order. Binary/count GEE routes are not enabled.
- Six primary meta-analysis data contracts now have guarded candidates: generic effect/SE, continuous two-group, binary two-group, single proportion, correlation, and incidence rate (single- and two-group). The intake maps each data column explicitly and requires compatible target/effect scale, study independence, one effect per study, duplicate-cohort review, pooling target, variance estimator, and interval method.
- Three secondary meta-analysis procedures are separately guarded: study-level meta-regression requires prespecified moderators and ecological-limit acknowledgement; funnel asymmetry requires at least ten studies and explicit low-power caveats; trim-and-fill is sensitivity-only. Few-study meta-regression and funnel testing hard-abstain.
- All 14 priority methods remain needs-integration / not-integrated. No new Run action is allowed. The app agent must keep Run disabled and show the non-integrated status.
- Automated Node and Chromium validation is pending after these additions; the previous 446/446 Node and Chromium baseline predates them.

## 11. App-agent first integration pass — scope and file map

### Integrate now (recommendation/intake UI only)

1. Load the updated method catalog, question catalog, study-context schema, and decision rules as one versioned Navigator foundation.
2. Wire the new dynamic numeric-column candidate sources in navigator/decision-engine.js for meta-analysis effect/SE and typed summary-statistic roles. These are candidate lists only; the user must confirm the scientific meaning of every selected column.
3. Render composite intake fields including multi-select role binding, explicit yes/no confirmations, numeric study/cluster counts, effect-measure choices, and method-specific caveats. Respect question conditions and priorities; do not display regression intake in non-regression estimands.
4. Display the 14 guarded method candidates and their rationale/abstention messages. Clearly show that these methods are not integrated and cannot be run.
5. Preserve hard abstentions and don't offer a manual override that silently bypasses a design or estimand mismatch.

### Do not implement in this first pass

- Do not add Run buttons or call any rStats.js model/meta-analysis function from the new candidate routes.
- Do not label a candidate as executable, validated, or recommended-for-confirmatory-use solely because its public export exists.
- Do not calculate regression coefficients, effect sizes, standard errors, pooled estimates, heterogeneity, funnel tests, or trim-and-fill results in app/UI code.
- Do not silently infer event levels, cluster IDs, study independence, one-effect-per-study, effect direction, effect scale, person-time units, or missing-data handling.

### Foundation file map

- Runtime candidate option sources: navigator/decision-engine.js
- Method provenance and execution status: docs/statistical-method-navigator/method-knowledge.v0.json
- Intake definitions: docs/statistical-method-navigator/question-catalog.v0.json
- Context contract: docs/statistical-method-navigator/study-context.schema.json
- Candidate and abstention logic: docs/statistical-method-navigator/decision-rules.v0.json
- Regression/GLMM/GEE/meta-analysis validation fixtures: docs/statistical-method-navigator/decision-scenarios.v0.json
- Public API and design evidence: docs/statistical-method-navigator/PRIORITY-METHOD-EXPANSION-API-AUDIT.md
- Adapter signatures and option/result contracts: docs/statistical-method-navigator/PRIORITY-METHOD-ADAPTER-CONTRACTS.md

### Separate execution work after UI integration

Each of the 14 candidate methods needs its own adapter implementation, numerical oracle fixtures, missing-data and warning preservation, invalid-input tests, and browser execution tests. Only after all method-specific gates pass may its method record move from needs-integration / not-integrated to an integrated/runnable state. The 59 previously integrated methods are not part of this handoff's execution rewrite.

## 12. Priority adapter foundation checkpoint (2026-12-22)

A guarded adapter layer is available in:

- `navigator/priority-method-adapters.js`
- `navigator/priority-method-adapters.test.mjs`
- `navigator/priority-method-adapters.integration.test.mjs`
- `navigator/PRIORITY-METHOD-ADAPTERS.md`

The exported `executePriorityMethod(methodId, inputs, api)` covers the 14 priority method IDs in the expansion audit: five regression/clustered-model families, six primary meta-analysis families, and three secondary meta-analysis procedures. It validates explicit role/design confirmations, safe generated formula aliases, actual column-oriented DataFrame shape and storage types, event coding, cluster identity/order, study identity/order, aligned study-level inputs, pooling choices, and method-specific limits before delegating calculations to the supplied public rStats.js export. It retains complete model/meta fit objects and exposes warning/data-usage fields without recomputing statistical quantities.

### Confirmed package contract

The v1.47.0 declaration files were inspected directly. A model DataFrame is a column-oriented object; columns must have equal row counts and one storage type per column. Formula terms use generated safe aliases, while original labels remain outside formula syntax. Model `naAction` is explicit (`omit`, `exclude`, or `fail`). Binomial `levels` is a map keyed by the response alias, with failure first and the explicitly selected event second. GEE accepts cluster IDs as a row-aligned array, uses `waves` for within-cluster order, and supports the explicit robust covariance setting `"san.se"`. Meta-analysis functions return both common- and random-effects results; the selected pooling target is recorded as Navigator interpretation metadata, not passed as unsupported `common`/`random` API flags. Non-GLMM meta routes explicitly set `methodTau`, `methodTauCi`, `methodRandomCi`, and confidence/prediction levels. Binary meta-analysis sets the zero-cell strategy and continuity correction explicitly. The single-proportion GLMM adapter is random-intercept only and omits the unsupported `methodTau` and `methodTauCi` options. Meta-regression receives moderator rows for every original study in the primary result, including primary-omitted studies, and uses the original row-order map.

### Validation actually completed

The new tests are automatically included by `npm test` (`navigator/*.test.mjs`). The suite includes injected-function negative/contract tests and actual v1.47.0 package calls for `lm`, `glm`, `lmer`, binomial/Poisson `glmer`, exchangeable/AR(1) Gaussian `geeglm`, all six primary meta-analysis families, `metapropGlmm`, and the secondary `metareg`, `metabias`, and `trimfill` exports.

The Node test step most recently passed on commit `31ccb2a2c30f22c74e6fc722affed947f9737ff6`. It includes actual `metapropGlmm`, Poisson GLMM (equal-exposure and validated-offset routes), missing-study `metagen` with study-ID reconciliation, AR(1) GEE with explicit waves, meta-regression alignment when the primary analysis omitted a study, and Harbord/Peters diagnostics with aligned binary counts. Model adapter results include actual `glmSummary`, `lmerSummary`, `glmerSummary`, and `geeSummary` outputs where applicable; fit/summary row-usage mismatches fail closed. They also expose warnings, messages, row/data-usage metadata, and automatic flags for non-convergence, singular fits, or aliased coefficients. Every model fit remains pending explicit post-fit diagnostic review, even when no automatic warning fires. The Chromium browser smoke step for that run is still in progress.

The adapter contract and per-method required inputs are documented in `navigator/PRIORITY-METHOD-ADAPTERS.md`. The tests include exact logistic, LMM, GEE, and primary meta-analysis oracles; all six primary meta-analysis families are exercised against actual rStats.js exports. The exported `PRIORITY_METHOD_IDS` and `PRIORITY_METHOD_EXPORTS` manifests are checked against the knowledge catalog; tests also confirm that every one of the 14 priority methods has a preferred decision-rule route while remaining non-runnable. Model fits now require an explicit `naAction` policy (`omit`, `exclude`, or `fail`) and forward it to rStats.js. Meta-analysis additionally requires an explicit missing-study policy; only numeric NaN is accepted as a missing study value, and the returned inclusion/exclusion IDs are mapped from rStats.js `dataUsage` row indices.

**This adapter foundation is not permission to enable execution.** All 14 priority candidates remain `needs-integration` / `not-integrated` and must remain non-runnable. The current actual-package tests establish call compatibility for the listed cases, not exhaustive numerical equivalence, clinical/statistical suitability, convergence or singularity handling, missing-data behavior across all families, or production browser execution.

### Remaining gates before any method becomes runnable

1. Expand independent numerical oracles beyond the balanced baseline to cover non-null effects, high heterogeneity, rare events, sparse cells, and more complex random-effect/correlation structures.
2. Validate convergence, singularity, separation, estimability, omitted rows, warnings, and data-usage metadata with method-specific adversarial cases. Automatic review flags are not a substitute for these checks.
3. Add browser execution tests after app integration for success, invalid input, missingness, post-fit diagnostics review, and abstention paths.
4. Only then update each method's execution status independently; never flip all 14 together.
