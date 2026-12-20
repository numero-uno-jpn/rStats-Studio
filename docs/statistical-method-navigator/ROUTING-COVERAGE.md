# Statistical Method Navigator — Routing Coverage Inventory

Updated: 2026-12-20  
Branch: `feature/statistical-method-navigator`

## Current coverage

- Method knowledge records: **86**
- Decision rules: **147**
- Methods connected to at least one `prefer` or `include` rule: **48 (55.8%)**
- Documented but not connected to a recommendation rule: **38**
- Method IDs referenced by rules but missing from the catalog: **0**
- Methods currently marked runnable in Studio: **18 (20.9%)**
- Routed but not yet executable: **30**
- Not yet executable: **68**

The coverage metric counts unique method IDs connected to candidate-producing rules. It does **not** measure methodological correctness, completeness of a question path, API argument verification, or numerical validation. A method not connected to a candidate rule remains documented but cannot be recommended.

## Documented methods not yet routable

| Method family | Count | Method IDs |
|---|---:|---|
| meta-analysis | 6 | `generic-effect-size-meta-analysis`, `continuous-outcome-meta-analysis`, `binary-outcome-meta-analysis`, `single-proportion-meta-analysis`, `correlation-meta-analysis`, `incidence-rate-meta-analysis` |
| rank-based-posthoc-comparison | 4 | `dunn-all-pairs-after-kruskal`, `conover-all-pairs-after-kruskal`, `nemenyi-all-pairs-after-kruskal`, `dscf-all-pairs-after-kruskal` |
| study-design-planning | 4 | `prospective-power-paired-mean`, `prospective-power-two-proportions`, `prospective-power-correlation`, `exact-mcnemar-power-sample-size` |
| diagnostic-accuracy | 1 | `compare-two-roc-curves` |
| meta-analysis-diagnostic | 2 | `funnel-asymmetry-diagnostic`, `trim-and-fill-sensitivity-analysis` |
| mixed-models | 2 | `linear-mixed-effects-model`, `generalized-linear-mixed-model` |
| multiple-comparisons | 2 | `tukey-hsd-all-pairs`, `games-howell-all-pairs` |
| precision-planning | 2 | `precision-sample-size-mean`, `precision-sample-size-proportion` |
| rank-based-blocked-posthoc-comparison | 2 | `conover-all-pairs-after-friedman`, `nemenyi-all-pairs-after-friedman` |
| rank-based-two-sample-comparison | 2 | `wilcoxon-rank-sum-two-independent-groups`, `brunner-munzel-relative-effect` |
| count-regression | 1 | `negative-binomial-regression` |
| equivalence-testing | 1 | `tost-two-sample-raw-mean-equivalence` |
| equivalence-testing-summary-data | 1 | `tsum-tost-summary-statistics-equivalence` |
| generalized-linear-model | 1 | `binary-logistic-regression` |
| marginal-models | 1 | `generalized-estimating-equations` |
| meta-analysis-extension | 1 | `meta-regression-study-level-moderators` |
| rank-based-paired-comparison | 1 | `paired-wilcoxon-signed-rank` |
| regression | 1 | `multiple-linear-regression` |
| survival-descriptive | 1 | `kaplan-meier-survival-estimation` |
| survival-diagnostic-accuracy | 1 | `time-dependent-roc` |
| survival-estimation | 1 | `restricted-mean-survival-time` |

## Suggested routing sequence

The sequence below is a planning order based on the profile information currently available in the Navigator. It is not a claim that the listed methods are interchangeable or already eligible.

1. **Correlation (3):** complete and runnable. The route confirms both measurement scales, independent-pair structure, adjustment target, linear/monotonic/concordance estimand, and explicit order for ordinal variables. Non-monotonic patterns abstain.
2. **Independent proportions (1):** complete and runnable through `propTest`. The route confirms the binary event, group denominators, independent Bernoulli units, asymptotic framework, two-group risk-difference orientation, or a multi-group omnibus target. Exact, risk-ratio/odds-ratio, and pairwise multi-group requests abstain.
3. **Paired multi-category tests (2):** Stuart–Maxwell marginal homogeneity and Bowker full symmetry are complete and runnable. The route requires paired units, identical category sets and meanings, explicit baseline, and a user-selected null hypothesis. Two-category data continue to use McNemar.
4. **Multiple-rater agreement (1):** Fleiss kappa is complete and runnable. The route requires three or more raters, independent subjects, complete ratings, a common nominal category set, and explicit confirmation that numeric codes are nominal rather than ordered.
5. **Reliability and quantitative method agreement (4):** complete for the current scope. Basic, regression-based, and repeated-measures Bland–Altman, Cronbach's alpha, and the supported ICC forms are integrated. The repeated-measures UI passed both source-backed R 4.6.2 smoke cases in GitHub Actions run [50591095489](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50591095489).
6. **Diagnostic accuracy:** binary fixed-threshold 2×2 accuracy is now routed but still needs execution integration. Remaining route work is continuous-marker ROC/AUC and comparison of two ROC curves. Confirm reference-standard validity, index-test roles, positive levels, independent subjects, sampling/prevalence, and paired versus independent marker structure; keep time-dependent ROC in the survival family.
7. **Regression and generalized linear/count models (3):** identify outcome family, predictors, offsets/exposure, link/estimand, confounding structure, and model diagnostics before routing.
8. **Survival methods (3):** require time, event/status, censoring, and the appropriate estimand.
9. **Meta-analysis (9):** require one row per independent study, effect-size/variance or event/exposure inputs, within-study and between-study assumptions, and study-level dependence checks.
10. **Power and precision planning (6):** require the prespecified design, effect-size provenance, alpha/power or precision target, and correct variance/event-rate assumptions. Loaded sample summaries alone must not be used to invent the smallest meaningful effect.
11. **Multiple-comparison and rank-based post-hoc procedures (8):** route only after an eligible omnibus/design context and a prespecified comparison family are established; distinguish all-pairs from many-to-one and variance/rank assumptions.
12. **Equivalence extensions (2):** require a justified equivalence margin and scale, and distinguish raw-data from summary-data contracts.
13. **Rank-based two-sample and paired comparisons (3):** distinguish estimands, tie handling, continuity/exact options, and design compatibility.
14. **Mixed and marginal models (3):** require cluster/unit definitions, outcome family, link, and within-cluster dependence structure.

## Safety and completion rules

- Do not add a generic candidate rule solely to increase the coverage percentage.
- Each new route must collect the method's required outcome/predictor roles, measurement scale, estimand, dependence structure, and design-specific confirmations.
- A hard constraint or unresolved essential fact must result in abstention or a pending clarification, not a forced recommendation.
- Public API availability, suitability, and Studio execution status remain separate. Eighteen methods are currently marked integrated; the remaining 68 must stay non-runnable until their exact API contracts, missing-data behavior, and numerical results are checked.
- Do not compute Cramér's V locally while the pinned rStats.js version lacks a verified public export; track it as an upstream capability gap.
- Before enabling execution, independently audit exact argument/default semantics and validate numerical outputs against reference values and edge cases.
