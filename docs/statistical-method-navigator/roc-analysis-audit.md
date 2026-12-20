# Continuous-marker ROC and ROC-curve comparison — source audit

Updated: 2026-12-20  
Target branch: `feature/statistical-method-navigator`  
Pinned Studio dependency: `@numero-uno-jpn/rstats@1.43.0`

## Scope

This audit separates two tasks that must not be conflated:

1. A single continuous-marker ROC curve and AUC (`roc`, `auc`, `ciAuc`).
2. A comparison of two marker ROC curves (`rocTest`).

Neither is the binary fixed-threshold 2×2 analysis. Time-dependent ROC (`timeROC`) is also separate and remains in the survival family.

## Primary source verification

The following public v1.43.0 sources were inspected directly:

- [ROC implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/roc.ts)
- [ROC comparison implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/rocTest.ts)
- [ROC implementation tests](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/roc.test.ts)
- [ROC comparison tests](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/rocTest.test.ts)
- [DeLong et al. (1988)](https://doi.org/10.2307/2531595)
- [Hanley & McNeil (1982)](https://doi.org/10.1148/radiology.143.1.7063747)

The Studio already imports the pinned public root bundle. The catalog records the public root exports `roc` and `rocTest` at v1.43.0; this audit confirms their source contracts. It does not mark either method runnable.

## Single-marker ROC contract

### Inputs and class orientation

The public API supports:

- `roc(response, predictor, options?)`
- `roc("response ~ predictor", data, options?)`
- `roc({ controls, cases }, options?)`

For the row-level Studio workflow, the vector form is appropriate after explicit role binding. The response is binary for this route; the predictor must be numeric. Both vectors must have equal length.

The `levels` option is ordered **control first, case second**. Never infer the positive/case level from numeric order, alphabetical order, or profile heuristics. The direction must also be explicit:

- `"<"`: cases are expected to have higher marker values.
- `">`: cases are expected to have lower marker values.

The API's `direction: "auto"` chooses a direction from sample medians. That is unsuitable as an undisclosed confirmatory default because it can reverse an unexpected direction and make the resulting AUC appear favourable. Require the user to state the scientifically expected direction (or abstain when unknown); preserve the selected direction in the decision log.

### Missingness and valid data

By default, `naRm: true` drops rows with missing response or predictor. `naRm: false` errors. The Navigator must not silently exclude rows: show the number of missing marker/reference pairs and require the complete-case rule to be prespecified or otherwise explicitly justified. Rows with a reference level outside the explicitly selected control/case pair are not included by the response implementation; the Studio should reject non-binary observed reference columns rather than silently discard a third category.

The implementation rejects infinite predictor values and errors when either class is empty. The decision path should require at least two observed controls and two observed cases before offering DeLong AUC intervals; show class-specific valid counts. AUC itself is based on the case/control ranking and ties, not a threshold chosen after inspecting results.

### AUC and interval

- `auc(curve)` returns the full AUC.
- `ciAuc(curve, { method: "delong" | "bootstrap", confLevel?, bootN?, bootStratified? })` returns estimate, confidence interval, method, variance, and warnings.
- DeLong's interval requires at least two controls and two cases.
- Bootstrap defaults to 2,000 replicates. The public API supports stratified resampling (default) or resampling all observations.
- Partial AUC is a distinct estimand. It requires a prespecified region and axis; DeLong is not supported for partial AUC, so the interval uses bootstrap. Do not expose partial AUC until the user has specified a clinically meaningful region independently of the observed curve.

ROC coordinates and threshold-specific sensitivity/specificity are descriptive operating points. The API has threshold-selection helpers, but an empirically “best” cutoff selected and evaluated on the same data is exploratory and optimistically biased. Do not auto-select a threshold or treat Youden/closest-top-left as a confirmatory clinical cutoff.

## Two-curve comparison contract

The public API supports:

- `rocTest(roc1, roc2, options?)` for two previously built curves.
- `rocTest(response, predictor1, predictor2, options?)` for two markers measured against the same response vector.

The second form is preferable for a same-dataset paired comparison because the implementation removes rows with missing response or either predictor from both curves before rebuilding them. This guarantees the same subjects and class labels contribute to both curves. If separate curve objects are passed, the API determines pairing from retained response data and matching class levels; explicit `paired: true` errors when curves are not pairable. Explicit `paired: false` on apparently paired curves emits a warning. The Studio must ask whether the markers were measured on the same subjects; it must not infer pairing from equal row counts or similar missingness.

The target and supported methods differ:

- `method: "delong"` (default): tests AUC difference; paired and unpaired versions are distinct. DeLong requires at least two controls and two cases in each curve.
- `method: "bootstrap"`: tests AUC difference using bootstrap resampling; default 2,000 replicates.
- `method: "venkatraman"`: permutation test of the whole ROC curves, two-sided only; not an AUC-difference test. Partial AUC is unsupported.
- `method: "specificity"`: compares sensitivity at a prespecified specificity.
- `method: "sensitivity"`: compares specificity at a prespecified sensitivity.
- Partial-AUC comparisons are bootstrap-only; DeLong is rejected for partial AUC.

The default alternative is two-sided. The default confidence level for the paired DeLong difference interval is 0.95. The result includes both AUC estimates, the test statistic, p-value, method, and rebuilt curves. A larger observed AUC alone does not establish a statistically or clinically meaningful superiority.

For the paired response/two-predictor form, both curves use the intersection of complete rows. The analysis must report the common complete-pair count and exclusions. For unpaired cohorts, each curve has its own case/control counts and sample; subjects must be independent across curves. A mixed design (some subjects paired and others not) is unsupported and must abstain.

## Navigator safeguards required before routing

1. Explicitly bind one binary reference-standard column and two distinct numeric/ordered marker columns. The reference standard's positive/case level must be selected; the other level is control.
2. Confirm that both markers target the same condition, reference definition, and assessment window.
3. Ask whether the same subjects received both markers. Paired and independent cohorts require different inference; mixed pairing is unsupported.
4. Confirm independent subjects within each cohort. Repeated measurements, clustering, or family/site dependence require a different model or expert review.
5. Require an explicit expected direction for each marker. Do not use the API's median-based `auto` direction for a confirmatory recommendation.
6. Show class counts and marker-specific missingness. For paired comparisons, require a prespecified/justified common complete-case policy and report the common sample.
7. Ask the scientific comparison target: AUC difference, whole-curve difference, sensitivity at fixed specificity, or specificity at fixed sensitivity. The chosen test must match this target.
8. Require the operating point or partial-AUC region to be prespecified when those methods are requested. Never optimize a cutoff/range by observed p-value or effect.
9. Keep time-dependent/censored outcomes, multiclass reference outcomes, and mixed paired/unpaired designs out of this route.
10. Do not present statistical superiority as clinical utility; interpretation requires consequences, prevalence, costs, and intended use beyond AUC.

## Implementation status and next work

- Source contract: inspected and recorded.
- Public API/version: verified against the exact v1.43.0 source tag.
- Navigator questions/rules: not yet implemented for continuous-marker ROC or two-curve comparison.
- Studio adapters/results: not yet implemented.
- R-reference fixtures and Chromium execution checks: not yet implemented.
- Runnable status: **not integrated** for both catalog methods.

Next, implement and test the single-marker ROC path first, including explicit class/direction handling and missingness accounting. Only after its adapter and browser reference check pass should the paired/unpaired two-curve comparison be added.


## Reproducibility gate for stochastic ROC comparisons

A second source inspection was performed before exposing bootstrap or permutation comparisons:

- `rocTest` v1.43.0 uses the shared rStats.js random stream for bootstrap resampling and Venkatraman permutations; `bootN` defaults to 2,000 and can be specified, but it is not a random seed.
- The seed setter `setSeed` exists in `src/random/rng.ts`, but it is not exported by `src/index.ts` or `src/entries/tests.ts`. The v1.43.0 package export map also has no `./random` public subpath.
- Therefore the Studio's pinned public root API exposes `rocTest` but does not expose a supported way to seed its RNG. Importing an internal distribution file or manipulating the library's private stream would violate the public-API-only integration boundary.
- Bootstrap AUC comparisons, Venkatraman permutation tests, fixed-specificity/fixed-sensitivity comparisons (which also use bootstrap in this implementation), and partial-AUC comparisons remain **not offered** until a public seed API is available or the application can otherwise guarantee and record the RNG state.

The verified initial comparison scope is deliberately limited to deterministic paired and unpaired DeLong AUC tests. DeLong does not consume the random stream. This is a reproducibility constraint, not an assertion that the other methods are statistically invalid.
