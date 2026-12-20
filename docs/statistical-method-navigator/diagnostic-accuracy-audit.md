# Binary diagnostic accuracy — source audit

Updated: 2026-12-20  
Target branch: `feature/statistical-method-navigator`  
Catalog method: `binary-diagnostic-accuracy`  
Pinned API: `@numero-uno-jpn/rstats@1.43.0`

## Scope and source verification

This audit covers diagnostic accuracy for one **binary index test** compared with one **binary reference standard**. It does not cover continuous-marker ROC analysis, comparison of two ROC curves, time-dependent ROC, or multiclass diagnostic testing.

The public function is `diagnosticTests`, exported from the rStats.js root and the public `tests` entry. The Studio already imports the latter as the `tests` namespace, so the execution adapter can call `tests.diagnosticTests` without adding another bundle import.

Primary implementation and verification sources:

- [rStats.js v1.43.0 diagnosticTests implementation and TSDoc](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/htest/diagnosticTests.ts)
- [rStats.js v1.43.0 tests entry](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/src/entries/tests.ts)
- [rStats.js v1.43.0 diagnosticTests tests](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/diagnosticTests.test.ts)
- [R 4.6.2 epiR reference fixture, epiTests.json](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/test/fixtures/epiTests.json)
- [R oracle notes: epiR::epi.tests](https://github.com/numero-uno-jpn/rStats.js/blob/v1.43.0/oracle/roc-behaviour.md)
- [STARD 2015 reporting guidance](https://doi.org/10.1136/bmj.h5527)

The fixture records R version 4.6.2 and 117 cases. It includes exact, Wilson, Agresti, Clopper–Pearson, and Jeffreys reference cases, plus default and invalid-option cases. The rStats.js test harness deliberately maps Clopper–Pearson to its `exact` option, treats Agresti as unsupported, and checks known differences from epiR rather than silently asserting equivalence where the formulas differ. The fixture includes zero-cell cases; the R oracle documents zero-margin behavior.

## Public API contract

### Table orientation

The API accepts a 2 × 2 matrix of **counts**, not individual observations:

| | Reference standard positive | Reference standard negative |
|---|---:|---:|
| Index test positive | TP | FP |
| Index test negative | FN | TN |

The required row-major table is `[[TP, FP], [FN, TN]]`. Rows represent the index-test result; columns represent reference-standard status. This orientation must be visible in the UI and verified in tests.

The API requires nonnegative integer counts and strictly positive totals for every row and every column. A zero cell is permitted; a zero row or column total is an error. No continuity correction or 0.5-cell correction is applied.

### Options

- `method`: `exact` (default, Clopper–Pearson), `wilson`, or `jeffreys`. These select the intervals for proportions. Agresti is not supported by this API; do not expose it as a selectable option.
- `confLevel`: a confidence level strictly between 0 and 1; the API default is 0.95.
- `prevalence`: optional target-population prevalence strictly between 0 and 1. When supplied, the API additionally returns `ppvAtPrevalence` and `npvAtPrevalence` as point estimates. It does **not** return confidence intervals for these prevalence-adjusted values.

### Returned measures

Each measure except the prevalence-adjusted pair has an estimate and a two-sided interval:

- Sensitivity and specificity.
- Positive and negative predictive values at the table's observed prevalence.
- Positive and negative likelihood ratios.
- Overall diagnostic accuracy.
- Diagnostic odds ratio.
- True prevalence and apparent prevalence.
- Youden's index and number needed to diagnose.
- Optional PPV and NPV at the externally specified prevalence.
- Normalized interval method, confidence level, and warnings.

There is no hypothesis-test p-value. The UI must not present this as a significance test.

### Interval construction and interpretation

- Sensitivity, specificity, predictive values, accuracy, prevalence, and apparent prevalence use the selected binomial interval: exact Clopper–Pearson, Wilson, or Jeffreys.
- Positive and negative likelihood-ratio intervals use the log method described by Simel, Samsa, and Matchar (1991).
- The diagnostic odds-ratio interval uses Woolf's method.
- Youden and NND intervals are constructed from the sensitivity/specificity interval endpoints; the source explicitly says their coverage is not stated. They should be secondary diagnostics, not presented as conventional confidence intervals with guaranteed coverage.
- PPV/NPV depend on prevalence. The values calculated from a case-control or otherwise enriched sample must not be presented as population predictive values. If the sample is not representative, label the table-based values as sample-specific and offer the API's external-prevalence point estimates when a defensible target prevalence is supplied.
- Sensitivity and specificity are also conditional on the clinical spectrum and reference standard; they are not universal properties of a test.

### Edge behavior

Zero cells are not corrected automatically. They can produce infinite likelihood ratios or diagnostic odds ratios and NaN interval endpoints. The API may return these values without warnings. The UI must display non-finite values explicitly and must not hide them, replace them with arbitrary finite values, or fabricate intervals. A zero row or column total must be rejected before execution or surfaced as the API's validation error.

## Study-design and data requirements for the Navigator

A row-level dataset can be converted to the 2 × 2 count table only after the following facts are explicitly established:

1. Each row represents one independent subject; subjects are not repeated, matched across rows, or clustered in a way this method ignores.
2. The index-test column and reference-standard column are distinct, binary variables measured on the same subject.
3. The positive category is explicitly selected for each column. The other observed category is the negative category; category order must never be inferred from storage order or alphabetical order.
4. The reference standard is applied consistently to all included subjects. Partial verification, differential verification, or an unknown verification process requires abstention or a separate analysis.
5. Missing and indeterminate results are counted and reported. They must not be silently recoded as negative or silently discarded. Any complete-pair exclusion must be explicit and justified by the analysis plan.
6. The sampling framework is identified. Case-control/enriched sampling prevents use of sample prevalence as target-population prevalence; a target prevalence must be supplied before prevalence-adjusted PPV/NPV are shown.
7. A continuous marker without a prespecified binary cutoff belongs on the ROC route, not this fixed-threshold 2 × 2 route.

Do not route repeated/clustered subjects, multiclass results, a missing/unclear reference standard, unresolved positive categories, or a continuous marker without a fixed threshold to this API.

## Reference values for the first Studio smoke fixture

For the R 4.6.2 fixture table `[[670, 202], [74, 640]]` with exact intervals and 95% confidence level:

| Measure | Estimate | 95% interval |
|---|---:|---:|
| Sensitivity | 0.9005376 | 0.8767462–0.9210923 |
| Specificity | 0.7600950 | 0.7297765–0.7885803 |
| PPV | 0.7683486 | 0.7388926–0.7959784 |
| NPV | 0.8963585 | 0.8716393–0.9177402 |
| LR+ | 3.7537262 | 3.3206884–4.2432346 |
| LR− | 0.1308552 | 0.1050643–0.1629771 |
| Accuracy | 0.8259773 | 0.8064049–0.8443346 |
| Diagnostic OR | 28.6861119 | 21.5181917–38.2417364 |

The fixture's `prevalence: 0.1` option is also covered by direct API tests: it returns prevalence-adjusted PPV/NPV point estimates without intervals. The first Studio browser check should verify the full table-based result and separately verify this optional target-prevalence output.

## Implementation decision

The API contract and R reference are sufficiently verified to proceed to a guarded Navigator route and adapter. The method remains `needs-integration` / `not-integrated` until the route, structural adapter tests, result rendering, and Chromium reference checks all pass. No statistical formula should be reimplemented in Studio; only categorical validation and 2 × 2 count aggregation belong in the adapter.


## Routing update — 2026-12-20

The source-audited method is now connected to the Navigator through profile-driven binary-column selection, explicit positive-level and reference-standard questions, design guards, and case-control prevalence warning logic. The new rules and scenarios passed in GitHub Actions run [50592595321](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50592595321), which passed all 136 Node.js tests and the complete Chromium smoke suite.

The method is now `implemented` / `implemented-and-verified`. Its row-level adapter aggregates the documented 2×2 table and delegates all measures and intervals to `tests.diagnosticTests`. GitHub Actions run [50593729739](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50593729739) passed 141 Node.js tests and Chromium checks for representative-sample PPV/NPV, external-prevalence-adjusted PPV/NPV, and suppression of sample PPV/NPV in case-control samples without target prevalence. Zero-cell non-finite results are displayed without continuity correction.
