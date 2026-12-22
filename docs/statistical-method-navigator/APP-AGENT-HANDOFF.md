# Statistical Method Navigator — app-agent handoff

**Status:** foundation ready for application integration  
**Branch:** `feature/statistical-method-navigator`  
**Baseline date:** 2026-12-22  
**Pinned statistics package:** `@numero-uno-jpn/rstats` v1.47.0 (Node and Chromium CI validated)

## 1. Scope and ownership

The decision/recommendation foundation is ready for integration against rStats.js v1.47.0. The existing 59 integrated methods passed the browser smoke suite with the actual 1.47.0 CDN imports; the eight new planning families have real-package calculation adapters and Node reference tests. The app-building agent owns production planning forms, UI integration, layout, accessibility, application-state wiring, and subsequent fine adjustments.

This handoff does **not** claim that the target application's final UI integration or every manual QA item is complete. Keep the foundation's statistical logic, explicit confirmations, abstentions, and execution gates intact while integrating it.

## 2. Verified foundation at handoff

| Area | Current status |
|---|---:|
| Method knowledge records | 97 (includes 8 grouped v1.44 planning records) |
| Existing API records retained from v1.43.0 | 89 (59 integrated methods browser-validated on v1.47.0; 30 remain unrouted) |
| Methods connected to candidate-producing rules | 73 |
| Methods marked `implemented-and-verified` in the branch harness | 59 |
| Methods still `needs-integration` and not yet integrated | 38 (8 are guarded planning candidates) |
| Decision rules | 402 |
| Candidate-producing rules | 88 |
| Hard-abstention rules | 192 |
| Questions | 303 |
| Prespecified scenarios | 504 |
| Study-context scenario expectations | 315 |
| Hard-abstention coverage | 185/185 (169 scenario-backed, 16 direct engine tests) |
| Node test suite | Previous baseline 446/446; rerun pending after the latest priority-method additions |
| Chromium browser smoke suite | Previous baseline passed; rerun pending after the latest priority-method additions |

The 21 methods listed below and the three source-checked modern-regression methods documented in section 3 remain unrouted. Six methods now have guarded candidate routes (ordinary linear regression, binary logistic regression, Gaussian LMM, binomial/Poisson GLMM, Gaussian GEE, and generic effect/SE meta-analysis), but all six remain non-runnable. The eight v1.44 planning records are also guarded and non-runnable; all 38 methods still require integration or execution validation. Do not expose any of them as executable merely because their rStats.js public export is verified:

```text
time-dependent-roc
negative-binomial-regression
restricted-mean-survival-time
continuous-outcome-meta-analysis
binary-outcome-meta-analysis
single-proportion-meta-analysis
correlation-meta-analysis
incidence-rate-meta-analysis
meta-regression-study-level-moderators
funnel-asymmetry-diagnostic
trim-and-fill-sensitivity-analysis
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
- `navigator/method-execution.js` — individual `prepare...` and `execute...` adapters for bounded methods. It does not provide one universal method dispatcher; the app layer should map method IDs to the appropriate adapter.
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


## 8. rStats.js 1.44–1.47 upgrade additions (not yet routed)

Eight grouped knowledge records now document all 16 new v1.44 planning exports. They are source-checked against the v1.47.0 declarations but deliberately remain non-runnable and are not referenced by candidate-producing rules:
- TrialSize: two-independent-means planning (equality/equivalence/NIS).
- TrialSize: two-independent-proportions planning (equality/equivalence/NIS).
- TrialSize: exponential-survival planning (equality/equivalence/NIS).
- TrialSize: Cox PH planning (equality/equivalence/NIS).
- TrialSize: approximate paired-binary McNemar sample size.
- WebPower: repeated-measures ANOVA planning.
- WebPower: Pearson/partial-correlation planning.
- Randomized phase-II multi-arm selection design.

The method catalog has 97 records. The 59 previously integrated methods remain verified; 24 methods remain unrouted, eight planning families remain guarded/non-runnable, and six regression/mixed/GEE/meta-analysis methods are guarded candidates only. Do not enable execution until method-specific adapters, independent numerical references, and browser tests pass.


## 8. rStats.js 1.44–1.47 planning additions (recommendation-only)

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

## 8. rStats.js 1.47.0 priority regression and meta-analysis expansion (candidate-only)

- Fourteen priority records (multiple regression, binary logistic regression, LMM, GLMM, GEE, and eight meta-analysis procedures) now carry per-method v1.47.0 source provenance and corrected public subpaths. The catalog-wide source snapshot remains 1.43.0 until all 97 records are audited.
- Generic inverse-variance meta-analysis (metagen) has a guarded candidate route only when effect/SE columns are explicitly mapped and study count, target comparability, effect scale/direction, independence, one-effect-per-study, and duplicate-cohort checks are confirmed.
- Two hard abstention rules block generic pooling for dependent/multiple effects and incompatible effect scales/targets. Three prespecified scenarios cover eligible pooling and both abstention classes.
- The new generic meta-analysis candidate is not runnable. No regression, mixed-model, GEE, or other meta-analysis route is enabled by this increment. The app agent must keep Run disabled and show the method's non-integrated status.
- Automated Node and Chromium validation is pending after these additions; the previous 446/446 Node and Chromium baseline predates them.

## 9. Priority regression, mixed-model, GEE, and meta-analysis routes (candidate-only)

- Ordinary multiple linear regression and binary logistic regression now have guarded routes. They require prespecified predictors, reviewed functional form/collinearity/missingness, independent units, and (for logistic regression) explicit event coding plus separation/event-information review. Post-hoc predictor selection and dependent data abstain.
- Gaussian LMM is a candidate only for a conditional subject-/cluster-specific target with explicit grouping IDs and a justified random-effects structure. Binomial/Poisson GLMM candidates additionally require event coding or a validated/equal-exposure offset decision.
- Gaussian GEE is a candidate only for a population-average target with explicit independent cluster IDs, cluster-count/small-sample review, justified working correlation, and missing-data policy. AR(1) additionally requires confirmed within-cluster order. Binary/count GEE routes are not enabled in this increment.
- Six priority methods now connect to guarded candidate rules. All remain needs-integration / not-integrated; no new Run action is allowed. The new candidate routes have prespecified positive and abstention scenarios, but Node/Chromium validation is pending.

