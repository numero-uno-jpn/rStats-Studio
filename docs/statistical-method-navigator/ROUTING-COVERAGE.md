# Statistical Method Navigator — Routing Coverage Inventory

Updated: 2026-12-20  
Branch: `feature/statistical-method-navigator`

## Current coverage

- Method knowledge records: **86**
- Decision rules: **59**
- Methods connected to at least one `prefer` or `include` rule: **32 (37.2%)**
- Documented but not connected to a recommendation rule: **54**
- Method IDs referenced by rules but missing from the catalog: **0**
- Methods currently marked runnable in Studio: **0** (all are `not-integrated`).

The coverage metric counts unique method IDs connected to candidate-producing rules. It does **not** measure methodological correctness, completeness of a question path, API argument verification, or numerical validation. A method not connected to a candidate rule remains documented but cannot be recommended.

## Documented methods not yet routable

| Method family | Count | Method IDs |
|---|---:|---|
| meta-analysis | 6 | `generic-effect-size-meta-analysis`, `continuous-outcome-meta-analysis`, `binary-outcome-meta-analysis`, `single-proportion-meta-analysis`, `correlation-meta-analysis`, `incidence-rate-meta-analysis` |
| rank-based-posthoc-comparison | 4 | `dunn-all-pairs-after-kruskal`, `conover-all-pairs-after-kruskal`, `nemenyi-all-pairs-after-kruskal`, `dscf-all-pairs-after-kruskal` |
| study-design-planning | 4 | `prospective-power-paired-mean`, `prospective-power-two-proportions`, `prospective-power-correlation`, `exact-mcnemar-power-sample-size` |
| correlation | 3 | `pearson-correlation`, `spearman-rank-correlation`, `kendall-tau-correlation` |
| categorical-agreement | 2 | `cohen-kappa-two-raters`, `fleiss-kappa-multiple-raters` |
| categorical-association | 2 | `pearson-chi-square-independence`, `fisher-exact-conditional-2x2` |
| diagnostic-accuracy | 2 | `binary-diagnostic-accuracy`, `compare-two-roc-curves` |
| independent-proportions | 2 | `boschloo-unconditional-two-proportions`, `independent-proportions-test` |
| meta-analysis-diagnostic | 2 | `funnel-asymmetry-diagnostic`, `trim-and-fill-sensitivity-analysis` |
| mixed-models | 2 | `linear-mixed-effects-model`, `generalized-linear-mixed-model` |
| multiple-comparisons | 2 | `tukey-hsd-all-pairs`, `games-howell-all-pairs` |
| paired-categorical | 2 | `stuart-maxwell-marginal-homogeneity`, `bowker-symmetry-test` |
| precision-planning | 2 | `precision-sample-size-mean`, `precision-sample-size-proportion` |
| quantitative-method-agreement | 2 | `bland-altman-regression-agreement`, `bland-altman-repeated-measurements` |
| rank-based-blocked-posthoc-comparison | 2 | `conover-all-pairs-after-friedman`, `nemenyi-all-pairs-after-friedman` |
| rank-based-two-sample-comparison | 2 | `wilcoxon-rank-sum-two-independent-groups`, `brunner-munzel-relative-effect` |
| count-regression | 1 | `negative-binomial-regression` |
| equivalence-testing | 1 | `tost-two-sample-raw-mean-equivalence` |
| equivalence-testing-summary-data | 1 | `tsum-tost-summary-statistics-equivalence` |
| generalized-linear-model | 1 | `binary-logistic-regression` |
| marginal-models | 1 | `generalized-estimating-equations` |
| meta-analysis-extension | 1 | `meta-regression-study-level-moderators` |
| quantitative-reliability | 1 | `intraclass-correlation-reliability` |
| rank-based-paired-comparison | 1 | `paired-wilcoxon-signed-rank` |
| regression | 1 | `multiple-linear-regression` |
| scale-reliability | 1 | `cronbach-alpha-internal-consistency` |
| survival-descriptive | 1 | `kaplan-meier-survival-estimation` |
| survival-diagnostic-accuracy | 1 | `time-dependent-roc` |
| survival-estimation | 1 | `restricted-mean-survival-time` |

## Suggested routing sequence

The sequence below is a planning order based on the profile information currently available in the Navigator. It is not a claim that the listed methods are interchangeable or already eligible.

1. **Correlation (3):** select two observed variables, confirm their measurement roles and independent-pair structure, then ask whether the scientific target is linear, monotonic, or ordinal association. Do not use a normality-test p-value to select Pearson versus rank correlation.
2. **Categorical association and independent proportions (4):** identify two categorical variables or two independent binary groups, confirm the event level where relevant, and distinguish association from a difference in proportions.
3. **Paired categorical methods and agreement (4):** require explicit unit linkage, table structure, rater count, and the intended agreement/marginal-homogeneity estimand.
4. **Regression and generalized linear models (3):** identify outcome family, predictors, offsets/exposure where needed, link/estimand, confounding structure, and model diagnostics before routing.
5. **Multiple-comparison procedures (8):** route only after an eligible omnibus/design context and a prespecified comparison family are established; distinguish all-pairs from many-to-one and variance/rank assumptions.
6. **Reliability and method agreement (5):** identify raters, items, repeated measurements, measurement scale, and the intended reliability/agreement estimand.
7. **Survival and diagnostic accuracy (5):** require time/status/event definitions, censoring, marker/reference standard, and time-dependent structure as applicable.
8. **Meta-analysis (9):** require one row per independent study, effect-size/variance or event/exposure inputs, within-study and between-study assumptions, and study-level dependence checks.
9. **Power and precision planning (6):** require the prespecified design, effect-size provenance, alpha/power or precision target, and the correct variance/event-rate assumptions. Loaded sample summaries alone must not be used to invent the smallest meaningful effect.
10. **Equivalence extensions (2):** require a justified equivalence margin and scale, and distinguish raw-data from summary-data contracts.

## Safety and completion rules

- Do not add a generic candidate rule solely to increase the coverage percentage.
- Each new route must collect the method's required outcome/predictor roles, measurement scale, estimand, dependence structure, and design-specific confirmations.
- A hard constraint or unresolved essential fact must result in abstention or a pending clarification, not a forced recommendation.
- Public API availability, suitability, and Studio execution status remain separate. All current methods are documented against the pinned rStats.js public API, but none are integrated for execution.
- Before enabling execution, independently audit exact argument/default semantics and validate numerical outputs against reference values and edge cases.

