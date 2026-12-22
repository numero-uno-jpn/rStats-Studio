# Method coverage register

This register tracks coverage of the rStats.js v1.47.0 public guide and API areas. The 1.44.0 planning API additions and 1.46–1.47 compatibility work are tracked in `RSTATS-CAPABILITY-MATRIX.md`; the original method knowledge inventory remains version-stamped at 1.43.0 until each entry is rechecked. “Knowledge entry” means a structured record exists in method-knowledge.v0.json; it does not mean the method is implemented in the navigator UI. API reachability and browser execution remain separate gates.

## Version-upgrade planning coverage (v1.44.0 additions)

Eight new grouped knowledge records cover 16 public exports: independent means (equality/equivalence/NIS), independent proportions (equality/equivalence/NIS), exponential survival (equality/equivalence/NIS), Cox PH (equality/equivalence/NIS), approximate McNemar sample size, repeated-measures ANOVA power, Pearson/partial-correlation power, and randomized phase-II selection design. All have guarded candidate-producing rules after dedicated intake and scenario validation; they remain `needs-integration` and non-runnable until adapters are validated.

## Guide-by-guide coverage

| rStats.js guide | Main method families / concepts | Current knowledge coverage | Remaining audit/work |
|---|---|---|---|
| 01 Comparing groups | Welch/Student/paired means, one-way ANOVA, rank tests, equivalence tests, post-hoc contrasts | Welch two-group, one-sample t/z, paired t, classical one-way ANOVA, Welch one-way, one-sample Wilcoxon signed-rank, Wilcoxon rank-sum, Brunner–Munzel; one/two/paired tTOST, raw-difference TOST, bootstrap TOST, summary-statistic TOST, log-ratio TOST, Wilcoxon TOST; Kruskal–Wallis/Friedman/Quade; Tukey/Games–Howell/Tamhane T2/Dunnett; Dunn/Conover/Nemenyi/DSCF all-pairs; Dunn/Conover/Steel many-to-one | Dedicated non-inferiority procedure not yet verified; numerical reference/simulation checks |
| 02 Models and estimated marginal means | Linear models, covariate adjustment, GLM, contrasts, EMMs, mixed models | Multiple linear, binary logistic, Poisson, negative-binomial, multinomial; linear mixed model and GLMM; GEE; robust M-estimation, quantile regression, and elastic-net regularization (all three newly source-checked; not integrated and not routed) | EMMs/contrasts; ANCOVA; factorial models/interactions; fuller GEE diagnostics; robust/quantile/penalized adapter and inferential validation; mixed-model edge cases and prediction validation |
| 03 Ordinal responses | Cumulative link/proportional odds, diagnostics, predicted category probabilities, random effects | Cumulative-link ordinal regression; multinomial nominal outcome | Partial proportional odds choices; ordinal mixed models; sparse-category behavior and post-estimation contrasts |
| 04 Survival | Kaplan–Meier, log-rank, Cox, time-varying effects, frailty, time-dependent covariates, competing risks | Kaplan–Meier/log-rank, Cox PH, RMST, time-dependent ROC | Cause-specific and subdistribution hazards; cumulative incidence; time-varying effects; frailty; recurrent events; competing-risk ROC definitions |
| 05 Meta-analysis | Generic/continuous/binary/proportion/rate/correlation pooling, heterogeneity, moderators, multilevel/multivariate, publication bias | metagen, metacont, metabin, metaprop/GLMM, metacor, metarate/metainc, meta-regression, funnel asymmetry, trim-and-fill | Multilevel/multivariate correlated effects; network meta-analysis; subgroup analysis; influence/cumulative analyses; sparse-event edge cases |
| 06 Post-hoc, agreement, diagnostic accuracy, control charts | Rank post-hoc tests, kappa/ICC, Bland–Altman, ROC, diagnostic tables, control charts | Dunn/Conover/Nemenyi/DSCF after Kruskal–Wallis; Conover/Nemenyi after Friedman; Dunn/Conover/Steel many-to-one after Kruskal–Wallis; Nemenyi–Wilcoxon–Wilcox–Miller many-to-one after Friedman; Tamhane T2 all-pairs under unequal variances; Quade complete-block omnibus (additive block-effects condition); Cohen/Fleiss kappa, ICC, Bland–Altman, diagnostic 2×2, ROC/AUC and comparison/timeROC | Post-hoc comparison-scope/control-group question UI; simulation/reference checks for rank omnibus and post-hoc procedures; control charts; diagnostic calibration/decision curves if supported |
| 07 Influence, tables, components, distribution tests | Influence diagnostics, contingency tables, PCA, distribution tests | Chi-square, Fisher, Boschloo, one-sample exact binomial, two-proportion risk-difference equivalence, independent-proportion tests, McNemar/Stuart–Maxwell/Bowker | PCA and component selection; residual/influence methods; goodness-of-fit/distribution tests; paired binary equivalence and non-inferiority procedures |
| 08 Smoothing | LOESS, splines, robust smoothers, kernels, isotonic regression | Not yet structured | Audit smoothers, target estimands, tuning/validation and extrapolation limits |
| 09 Optimisation | Likelihood optimisation and numerical methods | Not yet structured | Distinguish numerical tools from inferential methods; audit optimizer API only where it supports a user-facing analysis |
| 10 Spectra and state-space | Spectral analysis, time-series/state-space models | Not yet structured | Audit series structure, stationarity, frequency/time domain, filtering, forecasting and validation |
| 11 Splines, ANOVA tables, resistant methods | Spline models, ANOVA tables, free1way, resistant estimators, projection pursuit | Linear model entry covers only basic continuous outcome regression | Spline/ANOVA contrasts; resistant methods; projection pursuit; free1way estimand and API |
| 12 Printing results | Formatting and presentation | Not a method family | Treat as reporting/output layer, not method recommendation |
| 13 Counts and negative-binomial regression | Count/rate outcomes, overdispersion, NB | Poisson with offset and negative-binomial | Quasi-Poisson and model comparison; excess-zero and repeated-count limitations; rates vs counts |
| 14 Missing values | Missingness patterns, naAction, imputation | Dataset profile records missingness; v1.43.0 completeCases/naOmit and model naAction are source-checked; no multiple-imputation API identified in inspected exports | MCAR/MAR/MNAR context; complete-case limits; multiple-imputation API audit if added in a future version; sensitivity analyses; never impute automatically |
| 15 Sample size and power | Prospective power, sample size, precision | Paired mean, two independent proportions, Pearson correlation, McNemar, precision for mean/proportion | Welch-specific power, one-way Welch, logistic, survival, cluster designs, equivalence/non-inferiority, precision for diagnostic accuracy |
| 16 Levels | Factor levels, ordering, reference categories | Dataset schema supports ordered levels and user confirmation | Factor reference-level selection, unused levels, recoding logs, ordered factor semantics and UI confirmation |

## Modern extension audit (2026-12-22)

See `MODERN-REGRESSION-CAUSAL-MISSINGNESS-AUDIT.md` for the fixed-v1.43.0 API review. Three method-knowledge entries were added for robust M-estimation, quantile regression, and elastic-net regularization. They remain `needs-integration` / `not-integrated`, have no candidate-producing rules, and do not change the runnable set. Propensity weighting/matching are recorded as causal workflow components rather than complete treatment-effect analyses. Missing-value omission is not multiple imputation; no MI API was identified in the inspected v1.43.0 exports.

## Public package areas to audit

The v1.43.0 package exposes multiple public areas. Current coverage status:

| Public area | User-facing families | Coverage status |
|---|---|---|
| root / tests | Hypothesis tests, regression core, survival, meta-analysis, diagnostic accuracy, power | Partially covered; 86 entries include a substantial core |
| regression | Robust, ordinal, multinomial, quantile, GEE, beta, Tobit, negative-binomial, penalized models | Partially covered (ordinal, multinomial, NB, GEE) |
| mixed | Linear/generalized mixed models, repeated/clustered data | Partially covered (linear mixed model and GLMM source-checked; integration and validation pending) |
| multivariate | PCA and multivariate methods | Not yet covered |
| timeseries | Time-series and forecasting | Not yet covered |
| smoothing | LOESS, splines, kernels, isotonic and robust smoothers | Not yet covered |
| causal | Propensity scores, weighting, causal estimands and diagnostics | Not yet covered |
| emmeans | Estimated marginal means and contrasts | Not yet covered |
| plot | Diagnostic and statistical plots | Profile/diagnostic UI not yet implemented |
| io / format / locales | Import/export, data formats, localization | Integration concern, not method-selection logic |

## Priority order for next inventory passes

1. Complete mixed-model/GEE API and runtime validation; heteroscedastic many-to-one control procedure is not exported in v1.43.0; dedicated non-inferiority API is not yet verified; continue mixed-model/GEE and classical model families.
2. Causal inference and propensity-score weighting (high risk of misinterpretation; strong need for estimand and overlap diagnostics).
3. Missing data and multiple imputation (methodological evidence and profile/governance rules reviewed; no verified executable imputation method entry yet).
4. Contingency tables, exact tests, and PCA/influence diagnostics; rank post-hoc all-pairs families are inventoried but still need simulation/reference checks.
5. Competing risks, time-varying survival effects, and recurrent events.
6. Smoothing, splines, time series, spectra/state-space, and advanced optimisation.
7. Full power/sample-size coverage, with Welch-specific limitations clearly surfaced.

## Coverage rules

- Do not mark a guide chapter complete merely because a related method name appears in the JSON.
- Each record must have a data pattern, estimand, design requirements, assumptions, diagnostics, effect measure/uncertainty, alternatives, anti-misuse guidance, source citations, and exact API/version.
- Complex methods remain “expert review needed” until edge cases and simulation/reference checks exist.
- “Not covered” is an explicit state, not a reason to fill the gap from memory.


## 2026-12-20 audit update

- Added source-checked knowledge entries for linear mixed-effects models (`lmer`), generalized linear mixed models (`glmer`), and marginal generalized estimating equations (`geeglm`) against the exact rStats.js v1.43.0 public subpaths.
- Confirmed `lmer`/`glmer` are exported by `@numero-uno-jpn/rstats/mixed`; `geeglm` is exported by `@numero-uno-jpn/rstats/regression`. None is loaded by the current Studio root-only import, so all remain `needs-integration`.
- Added three prespecified scenarios distinguishing subject-specific conditional mixed-model targets from population-average GEE targets, including a case that must ask the user which estimand is intended.
- New method count: 55. New scenario count: 76. These are knowledge/scenario records, not implementation or statistical validation.


## Resume update (2026-12-20)

- Structured knowledge currently contains **86 method entries**. Nineteen are `implemented-and-verified`; 29 routed methods remain recommendation-only, and 38 documented methods have no direct recommendation rule.
- The scenario catalogue currently contains **85 prespecified cases** and the decision-rule set contains **14 rules**.
- Methodological evidence has now been expanded for missing data, clustering/crossover designs, prediction-model evaluation, causal target-trial thinking, multiplicity, and longitudinal/mixed models. This does not imply that multiple imputation or causal estimation is implemented or API-verified.
- The mixed-model public area is partially represented in the knowledge base (LMM and GLMM); GEE is in the separate public `/regression` subpath. Browser bundle loading, API contracts, and integration tests remain open.
- The causal public area remains without a method-knowledge entry. Research coverage is not implementation coverage.
- The exact scenario references in the Welch two-group, paired-mean, and Welch one-way rules were corrected and are now checked against the current scenario IDs.


### Post-hoc mean-comparison update

- Added source-checked records for Tukey HSD/Tukey–Kramer and Games–Howell from the exact v1.43.0 `tests` entry and `multipleComparisons.ts` implementation.
- The entries distinguish the pooled common-variance model from pair-specific Welch/Satterthwaite inference. Neither is selected by a Levene/Bartlett pretest; the comparison family must be specified independently of observed significance.
- Added two prespecified scenarios (common-variance all-pairs and unequal-variance all-pairs). Both procedures remain `needs-integration`.
- Current totals: 57 method entries and 78 decision scenarios.


### Rank post-hoc inventory update (2026-12-20)

- Added six source-checked method records for Dunn, Conover, Nemenyi, and DSCF after Kruskal–Wallis, plus Conover and Nemenyi after Friedman.
- The records distinguish pooled mean-rank, within-rank residual, pair-specific Mann–Whitney/studentized-range, and complete-block rank procedures. They do not label these as interchangeable median tests.
- The Friedman post-hoc records require an unreplicated complete-block design with one observation per block-treatment cell; incomplete blocks and repeated replicates per cell are not silently accepted.
- Added seven prespecified scenarios, including a case that must ask for the comparison family when it was not specified.
- Current totals: 65 method entries, 17 decision rules, and 91 scenarios. All six new entries remain needs-integration.

- Added a deterministic ask rule for multi-group comparisons when the primary comparison family is not specified; the corresponding scenario now supplies a schema-shaped study context and matches the rule.


### Rank omnibus update (2026-12-20)

- Added Kruskal–Wallis and Friedman omnibus knowledge records, with explicit distributional/rank estimands and independent-group versus complete-block design constraints.
- Added source-checked rules for the confirmed Kruskal–Wallis distributional omnibus path and the confirmed Friedman complete-block path.
- Added an ask rule for paired rank-based analyses when complete-block status is not yet confirmed. Confirmed incomplete blocks do not trigger Friedman.
- Extended the study-context schema with rank-based estimand kinds, requested comparison scope, and explicit complete-block confirmation.
- Added five scenarios covering Kruskal–Wallis, the mean-estimand/Welch distinction, Friedman complete blocks, unknown completeness, and confirmed incomplete blocks.
- Seven newly introduced study-context fixtures pass the study-context schema; the ask/prefer predicates match their intended scenarios, and a clear omnibus request does not trigger a post-hoc scope question.
- Current totals: 86 methods, 48 rules, and 130 scenarios.


### Quade weighted-rank update (2026-12-20)

- Added the Quade complete-block weighted-rank omnibus method from Quade (1979), with its additive block-effects assumption explicitly represented and distinguished from Friedman’s unweighted within-block ranks.
- Confirmed the exact v1.43.0 API, matrix/formula overloads, complete-block checks, missing-row handling, and approximate F output.
- Added a rule that includes Quade only when complete blocks and additive block effects are explicitly confirmed; it remains an additional candidate rather than replacing Friedman. Added a separate clarification rule that asks about the substantive additivity assumption only when Quade or either rank omnibus procedure is being considered; an explicit Friedman choice does not trigger it, and a false assumption excludes Quade without repeating the question.
- Added three scenarios: additive effects confirmed (Friedman and Quade candidates), additive effects unsupported (Friedman only), and additive effects unknown (do not infer Quade eligibility from observed ranges).
- Current totals: 66 methods, 19 rules, and 94 scenarios.

- Quade is a primary complete-block omnibus method, not a post-hoc procedure; its candidate inclusion is conditional on confirmed additive block effects.

- The study-context schema now records the requested rank omnibus procedure (`friedman`, `quade`, `either`, or `unsure`) so the additivity question is not asked when Friedman alone was selected.


### Cochran Q update (2026-12-20)

- Added Cochran's Q as a separate complete-block omnibus method for three or more related binary conditions, based on Cochran (1950) and the exact rStats.js v1.43.0 implementation.
- Verified that the API accepts a blocks-by-conditions 0/1 matrix only, drops rows with missing values, and delegates to the tie-corrected Friedman calculation; it reports an asymptotic chi-square result and exposes no exact small-sample procedure or formula overload.
- Added explicit eligibility gates for a confirmed binary measurement, selected success level, confirmed block IDs/condition column, complete blocks, independence between blocks, and an omnibus primary target. Separate adaptive questions ask for success coding, completeness, block independence, and comparison scope in that order.
- The adapter constructs the matrix from explicit IDs, rejects duplicate cells and non-binary coding, refuses incomplete blocks unless exclusion was prespecified, and refuses matrices with no within-block discordance. Block ordering is linear-time and never inferred from row order.
- Added scenarios for the positive three-condition case, unknown success level, unknown complete-block status, unknown block independence, unknown omnibus scope, incomplete blocks, and the two-condition McNemar boundary.
- Pinned fixture: rStats.js v1.43.0 TSDoc matrix, Q=3.5, df=2, asymptotic p=0.17377394345044514.
- The method is now implemented and browser-verified through the Navigator. GitHub Actions run [50636545075](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50636545075) passed 249/249 Node.js tests and the full Chromium suite.
- Current catalog totals after the Friedman and Quade integrations: 86 methods, 227 rules, 169 questions, and 254 scenarios.


### One-sample inference update (2026-12-20)

- Added five method records: one-sample t, one-sample Wilcoxon signed-rank, one-sample z with externally known population SD, exact binomial, and one-sample continuity-corrected chi-square proportion test.
- The records require an explicit reference value and distinguish mean, pseudomedian/location shift, and Bernoulli probability estimands. The API defaults (mu=0 and p=0.5) are never silently accepted as the scientific null.
- The one-sample z-test is eligible only when the population SD is externally known; sample SD is not accepted as a substitute. The signed-rank method is explicitly described in terms of pseudomedian and symmetry.
- The exact binomial test is preferred for one-sample proportions. The asymptotic propTest is included only when expected successes and failures under p0 are each at least five; the package's warning remains visible.
- Added six scenarios and six rules, including an ask rule for a missing reference value and sparse-versus-adequate expected-count cases.
- Current totals: 76 methods, 39 rules, and 118 scenarios. All five new methods remain needs-integration.


- One-sample eligibility clarification: the signed-rank route now requires explicit confirmation of the symmetry/location-shift assumption; the z-test requires a recorded external source for the known population SD; one-sample binary methods require the event/success level to be confirmed. Missing information triggers targeted questions rather than implicit defaults.


### Many-to-one control comparison update (2026-12-20)

- Added four method records: Dunnett pooled-variance mean comparisons; Dunn and Conover many-to-one rank comparisons after Kruskal–Wallis; Nemenyi–Wilcoxon–Wilcox–Miller many-to-one rank comparisons after Friedman.
- Added rules for explicit control-group identification, common-variance confirmation before Dunnett, and method/design-specific inclusion of rank many-to-one procedures.
- Added six scenarios including missing control, missing common-variance assumption, and a case where the selected control is not alphabetically first. The scenario requires the integration adapter to reorder factor levels so the user's control remains first in the API input.
- Corrected the Welch one-way rule to apply only to an explicitly omnibus scope; it must not be recommended for a treatment-versus-control family.
- Registered `manyOneUTest` as Steel's many-to-one rank-sum procedure in its documented normal approximation after verifying Steel (1959) and the exact API. The original exact critical-value tables are not claimed to be reproduced. `kwManyOneNdwTest` and a heteroscedastic Tamhane-Dunnett control procedure were not found in the current v1.43.0 public exports.
- Current totals: 76 methods, 36 rules, and 116 scenarios.

- Latest reconciled totals after the additional control-group clarification/abstention rules and their scenarios: 76 methods, 39 rules, and 118 scenarios.


### Steel and Tamhane T2 update (2026-12-20)

- Added Steel's many-to-one rank-sum procedure using `manyOneUTest`, explicitly documented as a normal approximation to the Steel treatment-versus-control rank-sum family. The primary 1959 paper and API implementation were verified; the implementation is not represented as reproducing the original exact critical-value tables.
- Added Tamhane T2 for all-pairs mean comparisons under unequal variances. The default `welch: true` uses Welch–Satterthwaite degrees of freedom and Sidak-adjusted pairwise p-values; T2' is retained as an explicit non-default option.
- Added rules requiring explicit selection of Steel for rank many-to-one and Tamhane T2 for heteroscedastic all-pairs means. Added scenarios proving Tamhane T2 is not used for many-to-one families.
- Verified that the current rStats.js v1.43.0 public exports do not include a Tamhane-Dunnett heteroscedastic control procedure or `kwManyOneNdwTest`; neither is registered as an available method.
- Current totals: 78 methods, 41 rules, and 121 scenarios.


### Classical one-way ANOVA / Welch routing update (2026-12-20)

- Added classical one-way ANOVA as a separate method record using `onewayTest(..., { varEqual: true })` and `aov`/`aovSummary` for model/table workflows. The direct `onewayTest` API defaults to Welch, so the pooled-variance option must be explicit.
- Updated the decision rules so classical ANOVA is preferred only when a common-variance model is explicitly accepted; Welch one-way is used when common variance is false or unspecified. The Welch rule is also limited to an explicit omnibus scope.
- Added positive/negative scenarios for common-variance and heterogeneous-variance cases. The rules now separate mean estimand, variance model, and comparison scope rather than switching from a normality-test result.
- Current totals: 79 methods, 42 rules, and 123 scenarios.


### Equivalence-method audit update (2026-12-20)

- Added seven method records covering parametric tTOST (one/two/paired), raw-difference two-sample TOST, summary-statistic TOST, bootstrap TOST, log-ratio TOST, Wilcoxon location-equivalence TOST, and independent two-proportion risk-difference equivalence.
- Added an adaptive question requiring the equivalence margin/bounds to be justified and prespecified, including its source. API defaults (epsilon=1, ratio bounds 0.8–1.25) are not silently accepted; observed SDs and non-significant difference tests are not used to invent margins.
- Added procedure-specific rules and scenarios for mean, ratio, rank-location, and binary risk-difference equivalence. Summary-statistic TOST remains a specialized API for summary-only data, not the default for a loaded dataset.
- Important distinction: TOST is two-sided equivalence testing. The `tTOST` option `hypothesis: "MET"` is a minimal-effect test, not a dedicated non-inferiority procedure. No dedicated non-inferiority API was verified in the current public exports.
- Current totals: 86 methods, 48 rules, and 130 scenarios.

### Profile-first intake and decision-engine update (2026-12-20)

- Added outcome measurement-scale confirmation and profile-derived scale options. Numeric storage alone is not sufficient to classify an outcome; positive-continuous requires positive observed values and user confirmation that ratios are meaningful.
- Added explicit global abstention when outcome measurement semantics remain unconfirmed, and a separate warning/stop when an equivalence margin is explicitly not prespecified.
- Added location-shift model confirmation and a separate symmetry confirmation for one-sample/paired signed-rank location-equivalence procedures.
- Added adaptive question applicability (stage, when) and dynamic option sources for outcome, grouping, comparison structure, estimand, group levels, binary outcome levels, unit IDs, and measurement-scale alternatives.
- Current reconciled totals: 86 methods, 52 rules, 130 scenarios, 51 study-context fixtures, and 24 questions (10 intake, 14 adaptive).
- The method catalog remains a suitability/knowledge catalog, not an execution claim. At this historical audit checkpoint, all 86 method records retained implementation.status: needs-integration. Subsequent verified integrations are listed below.

### Method-to-rule linkage audit — historical baseline (2026-12-20)

- This audit recorded an earlier baseline of 86 source-backed methods, 32 connected to recommendation rules, and 0 executable. It is retained as historical context; the current counts are superseded by the correlation-routing update below.

### Verified correlation, independent-proportions, paired multi-category, and multiple-rater execution update (2026-12-20)

- Correlation route: Pearson, Spearman, and Kendall are executable. The Navigator confirms both measurement scales, independent-pair structure, adjustment target, and the estimand (linear, monotonic rank, pairwise concordance, or non-monotonic). Ordinal variables require exact user-confirmed order of all observed categories. Nominal/uncertain scales, dependent/unknown pairs, adjustment requests, unconfirmed order, Pearson with ordinal data, and non-monotonic patterns abstain.
- Correlation adapter: all inferential calculations are delegated to rStats.js v1.43.0 `tests.corTest`. Studio code validates roles, maps confirmed ordinal labels to rank codes, and counts complete pairs only.
- Correlation browser checks (six complete pairs): Pearson r = 0.90146 (p = 0.0140868), Spearman ρ = 0.885714 (p = 0.0333333), Kendall τ = 0.733333 (p = 0.0555556). A separate ordinal Spearman browser flow confirmed category order before rank coding.
- Independent-proportions route: the Navigator selects a categorical group, binary outcome, and event level; confirms independent Bernoulli units and the asymptotic chi-square framework. For two groups, the user chooses the first group and confirms risk difference as the target. For three or more groups, only an omnibus equality test is eligible.
- Independent-proportions abstentions: dependent/repeated/clustered units, exact-inference requests, risk-ratio or odds-ratio targets, and pairwise multi-group contrasts do not route to `propTest`.
- Independent-proportions adapter: aggregates success/failure counts and missingness by group, then delegates the test statistic, p-value, warnings, and two-group interval to rStats.js v1.43.0 `tests.propTest`. It does not compute expected counts or inferential statistics locally.
- Independent-proportions browser checks: three-group table `[[2,2],[1,3],[3,1]]` returned proportions 0.5, 0.25, 0.75, X-squared = 2, df = 2, p = 0.367879, with the API approximation warning displayed. A two-group flow verified user-selected group order and the risk-difference interval.
- Paired multi-category route: Stuart–Maxwell and Bowker are separate recommendations for different null hypotheses. The route confirms the same paired units, identical observed category sets, semantic category alignment, explicit baseline/follow-up orientation, and whether marginal homogeneity or full transition-table symmetry is the target. Two-category data continue to use McNemar.
- Paired multi-category adapter: builds a square transition table only after exact category-set validation, excludes and counts incomplete pairs, and delegates all inference to rStats.js v1.43.0 `tests.stuartMaxwellTest` or `tests.mcnemarTest` (Bowker for k>2). The UI displays the transition table and asymptotic chi-square caveat; it does not calculate expected counts or test statistics locally.
- Paired multi-category browser checks (86 complete pairs, table `[[20,3,2],[4,15,6],[1,5,30]]`): Stuart–Maxwell X-squared = 0.305344, df = 2, p = 0.858411; Bowker X-squared = 0.5671, df = 3, p = 0.903921.
- Multiple-rater agreement route: added a true multi-select control for three or more rater columns. The route confirms independent subjects, nominal categories, and shared category meanings; it rejects any missing rating rather than silently dropping subjects. Low-cardinality numeric-coded columns may be selected only with explicit nominal-scale confirmation.
- Fleiss adapter: maps common category labels to integer codes, preserving rows as subjects and columns as raters, then delegates kappa, z, and p-value to rStats.js v1.43.0 `tests.kappamFleiss` with `exact:false`. No local agreement statistic or confidence interval is added.
- Fleiss browser reference example (5 subjects, 3 raters, 3 nominal categories): κ = 0.391892, z = 2.13174, p = 0.0330284. The browser test also verified that fewer than three selected rater columns cannot be submitted.
- GitHub Actions run [50581493540](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50581493540) passed all 79 Node.js tests and the complete Chromium browser smoke suite.
- Current catalog totals: 86 methods, 147 decision rules, 105 questions, and 203 scenarios. Of 86 methods, 48 are connected to candidate-producing rules (55.8%); 38 remain unroutable. Nineteen methods are currently marked `implemented-and-verified`; 29 routed methods remain recommendation-only, and 67 methods remain non-runnable.
- The nineteen methods currently marked runnable are Pearson correlation, Spearman rank correlation, Kendall tau correlation, independent proportions (`propTest`), Stuart–Maxwell marginal homogeneity, Bowker symmetry, Fleiss kappa for multiple raters, Pearson chi-square independence, Fisher exact, Boschloo unconditional exact, asymptotic McNemar, exact conditional McNemar, Cohen's kappa for two raters, basic Bland–Altman agreement, Cronbach's alpha, the supported ICC forms, regression-based Bland–Altman, repeated-measures Bland–Altman, and binary diagnostic accuracy (`tests.diagnosticTests`).
- Next routing priority: continuous-marker ROC/AUC hardening and comparison of two ROC curves. Then proceed to regression/GLM/count, survival, meta-analysis, and planning methods.


### Basic Bland–Altman execution — verified (2026-12-20)

- Added the basic agreement route only for two quantitative columns confirmed to measure the same quantity in the same units, paired once per independent unit, with an explicit difference direction, a positive prespecified acceptable absolute difference, and a plausible constant error structure.
- The adapter validates numeric columns, pair lengths, missingness, and the public API result contract. It does not calculate bias, limits, standard errors, or confidence intervals locally; all inference is delegated to the pinned rStats.js v1.43.0 root export `blandAltman` with `ciMethod: "exact"`.
- The bilingual result panel reports mean bias, lower/upper limits of agreement, confidence intervals for the mean and both limits, complete/missing pair counts, and the prespecified margin. It explicitly explains that the margin is interpretive context and that the output does not automatically establish interchangeability.
- Browser verification used the published 10-pair example in both directions: x−y mean bias −0.44, limits −1.16281 to 0.282812; y−x mean bias 0.44, limits −0.282812 to 1.16281. Exact confidence intervals were displayed in both cases.
- GitHub Actions run [50584737791](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50584737791) passed all 83 Node.js tests and the full Chromium browser smoke suite.
- Basic Bland–Altman is now `implemented` / `implemented-and-verified`. Regression-based and repeated-measures Bland–Altman remain recommendation-only and non-runnable.


### Cronbach's alpha and item diagnostics — verified (2026-12-20)

- Added an internal-consistency purpose available when the loaded profile contains at least two numeric item-score candidates. The user selects all prespecified scale items; constant items remain selectable so the API can report their warnings rather than having the Navigator silently remove them.
- Five profile-first questions confirm the respondent/row structure, prespecified scale membership, numeric score interpretation, and reverse-coding status. The route abstains for unknown item membership, fewer than two items, missing item scores, repeated/clustered respondents, unconfirmed scale membership, unjustified numeric spacing, or unresolved reverse coding.
- The adapter preserves selected item order and forms a complete respondent-by-item matrix. It does not coerce strings, reverse-score, impute, delete items, or calculate statistics locally.
- All statistics are delegated to rStats.js v1.43.0 root export `cronbachAlpha`. The bilingual result panel displays raw alpha, standardized alpha, Guttman's lambda 6, average inter-item correlation, and alpha-if-item-dropped diagnostics, plus API warnings.
- The result explicitly states that alpha does not establish unidimensionality, construct validity, or test-retest reliability; item deletion must not be driven solely by alpha; and the API does not return a confidence interval.
- Browser verification used the published five-respondent, three-item example: raw alpha = 0.935483870967742. Standardized alpha, G6, average inter-item correlation, and all three item-drop diagnostics were displayed. GitHub Actions run [50585943305](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50585943305) passed all 99 Node.js tests and the full Chromium browser smoke suite using the production method metadata.
- Cronbach's alpha is now `implemented` / `implemented-and-verified`.


### Intraclass correlation coefficient (ICC) — verified (2026-12-20)

- Added a quantitative-reliability purpose for loaded datasets with at least two numeric rating/measurement columns. The user explicitly selects columns and confirms independent subjects, row alignment, and quantitative score interpretation.
- The route exposes only the supported Shrout–Fleiss forms: one-way random absolute agreement ICC(1,1)/(1,k), two-way random absolute agreement ICC(2,1)/(2,k), and two-way mixed consistency ICC(3,1)/(3,k). Unsupported fixed-rater absolute-agreement and random-rater consistency requests abstain; the Navigator never substitutes a nearby form.
- Single versus average measurement and 90%, 95%, or 99% confidence level are explicit. The API null reference is fixed at r0=0. The lowercase rStats.js v1.43.0 `icc` export is used; the adapter rejects incomplete, unbalanced, nonnumeric, or insufficient matrices and performs no imputation or local statistical calculations.
- The bilingual result panel reports the exact ICC form, model/type/unit, estimate, confidence interval, F statistic, degrees of freedom, p-value, subjects, and rating columns. It warns against universal quality cutoffs and points interchangeability/bias/limits-of-agreement questions toward Bland–Altman.
- Chromium verified the six-subject, four-rater R reference fixture for ICC(2,1): estimate 0.289764, 95% CI approximately [0.018787, 0.761084], F=11.0272, df1=5, df2=15, p=0.000134567. GitHub Actions run [50587035448](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50587035448) passed all 114 Node.js tests and the full Chromium browser smoke suite using production method metadata.
- ICC is now `implemented` / `implemented-and-verified`.


### Regression-based Bland–Altman — verified (2026-12-20)

- Integrated for paired quantitative measurements when constant bias/spread across magnitude is not plausible. The rule requires same-quantity columns, one pair per independent unit, explicit difference direction, positive acceptable difference, and explicit confirmation of magnitude-dependent error.
- A hard abstention that previously suppressed all methods in this situation was narrowed to exclude only the fixed-limit Bland–Altman method. The regression alternative remains eligible; uncertain error structure still abstains.
- The adapter calls the public `blandAltmanRegression` API with `mode=1` for x−y or `mode=2` for y−x and `two=1.96`. It does not calculate regression statistics locally. Incomplete pairs are dropped by the API and the result explicitly reports the number excluded.
- The bilingual result panel shows bias, absolute-residual and SD regressions, lower/upper limit lines, pair-level fitted values, and the prespecified acceptable difference. It warns that the API returns no confidence intervals for these regression limits and that the fitted lines should not be extrapolated beyond the observed pair-mean range.
- Chromium verified the ten-pair R 4.6.2 `loaMore` reference fixture; the bias regression and first lower/upper fitted limits matched. GitHub Actions run [50588255646](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50588255646) passed all 118 Node.js tests and the full Chromium smoke suite with production method metadata.
- Regression-based Bland–Altman is now `implemented` / `implemented-and-verified`.


### Repeated-measures Bland–Altman — verified (2026-12-20)

- Confirmed the public rStats.js v1.43.0 root export `blandAltmanRepeated` and its two distinct input structures. For `trueValue: "varying"`, paired x/y measurements remain aligned by occasion and are grouped by subject; ANOVA limits have no confidence intervals, while Zou limits include MOVER intervals. For `trueValue: "constant"`, x and y replicates are independently grouped by their respective subject IDs, and valid measurement counts may differ.
- Integrated both branches into the Navigator UI. The adapter delegates all inferential calculations to the pinned public API; Studio code only validates/assembles columns and subject IDs. The result panel reports bias, single-measurement SD, limits, subject/measurement counts, variance components, confidence intervals when supplied, warnings, and the prespecified margin as interpretation context.
- Added browser smoke fixtures based on the rStats.js `loaMore` oracle generated with R 4.6.2. The varying/Zou case has 10 paired occasions across 4 subjects (mean difference 0.216667; limits −0.560384 to 0.993717). The constant/unpaired case has 42 x measurements, 22 y measurements, and 12 shared subjects (mean difference −2.425; limits −16.794 to 11.944).
- Static syntax checks for the UI module and smoke script pass, and the catalog integrity audit reports no duplicate IDs or unresolved rule references. GitHub Actions run [50591095489](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50591095489) passed all 125 Node.js tests and the full Chromium smoke suite. Both repeated-measures scenarios matched the R 4.6.2 `loaMore` fixture. The smoke check was made case-insensitive for the CSS-uppercase kicker text; the numerical checks were unchanged.


### Binary diagnostic accuracy — API and R reference audit (2026-12-20)

- Confirmed the public rStats.js v1.43.0 `tests.diagnosticTests` export (also available from the package root) and corrected the catalog entry from `root` to the directly imported `tests` entry.
- Confirmed table orientation: rows are index-test positive/negative; columns are reference-standard positive/negative; the adapter must pass `[[TP, FP], [FN, TN]]`.
- Confirmed supported interval methods: exact Clopper–Pearson (default), Wilson, and Jeffreys. Agresti is not supported. Optional external prevalence adds PPV/NPV point estimates only, without confidence intervals.
- Confirmed output includes sensitivity, specificity, PPV/NPV, LR+/LR−, accuracy, diagnostic OR, true/apparent prevalence, Youden, NND, and warnings. There is no p-value. LR intervals use Simel et al.'s log method; DOR uses Woolf; Youden/NND endpoint combinations have no stated coverage.
- R 4.6.2 `epiTests` fixture contains 117 cases. The upstream tests include zero-cell behavior, invalid methods, and direct target-prevalence checks. Zero cells may produce infinite ratios and NaN interval endpoints without correction; zero row/column totals are rejected.
- Implementation guards required before routing: independent subjects with one paired index/reference result per row; explicit positive category for both columns; consistent reference-standard verification; explicit handling/reporting of missing and indeterminate results; sampling framework and external target prevalence for case-control/enriched samples. Continuous markers without a prespecified threshold remain on the ROC path.
- Detailed evidence and R 4.6.2 reference values are recorded in `diagnostic-accuracy-audit.md`; the method is now `implemented` / `implemented-and-verified`.


### Binary diagnostic accuracy — integrated and verified (2026-12-20)

- Added profile-driven candidate helpers for two-level binary columns, excluding identifier-like fields. The index-test and reference-standard roles are selected separately; their positive levels are explicitly selected from observed levels.
- Added questions for the reference-standard definition, one independent subject per row, consistent reference-standard verification, sampling framework, optional target-population prevalence for case-control/enriched samples, prespecified complete-pair exclusion when missingness exists, interval method, and confidence level.
- The generic primary-outcome question is skipped for this purpose so it cannot be confused with the reference-standard role.
- Added one positive routing rule, six hard abstention rules, and one case-control prevalence warning rule. Nine scenarios now cover the eligible fixed-threshold route, target/no-target prevalence, zero cells, repeated/clustered subjects, partial verification, unknown sampling, unprespecified missingness, undefined reference standard, and unresolved positive levels.
- Added a row-level adapter that aggregates `[[TP, FP], [FN, TN]]` and delegates every diagnostic estimate and interval to `tests.diagnosticTests`. No sensitivity, specificity, predictive-value, likelihood-ratio, accuracy, or odds-ratio formula is implemented locally.
- The result panel distinguishes sample-prevalence PPV/NPV from target-prevalence point estimates, suppresses sample PPV/NPV for case-control samples without external prevalence, reports missing-pair exclusions, and displays zero-cell infinities/undefined interval endpoints without continuity correction.
- GitHub Actions run [50593729739](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50593729739) passed all 141 Node.js tests and the complete Chromium browser smoke suite, including all three prevalence-display cases against the R 4.6.2 reference fixture. A follow-up hardening run [50594351902](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50594351902) passed 146 Node.js tests and Chromium checks for boolean binary columns, required role selection, early abstention when positive levels are unresolved, and downstream-answer invalidation after role changes. The method is now `implemented` / `implemented-and-verified`.

### Friedman complete-block update (2026-12-20)

- Integrated the rStats.js v1.43.0 `friedmanTest(matrix)` public API. The navigator constructs the matrix from confirmed block and condition IDs, never row order.
- Continuous outcomes retain their numeric values. Ordinal outcomes are mapped to integer codes only after the observed category set and full order are explicitly confirmed.
- Added guards for complete blocks, at least two complete blocks and three conditions, missingness policy, duplicate cells, informative within-block variation, and tie diagnostics. Independent blocks and an omnibus primary target are separate explicit confirmations.
- Chromium matched the pinned TSDoc example: chi-square=0.4, df=2, p=0.8187307530779818. GitHub Actions run [50638577522](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50638577522) passed 252/252 Node.js tests and the full browser suite.
- The method is now `implemented` / `implemented-and-verified`.

### Quade complete-block update (2026-12-20)

- Integrated the rStats.js v1.43.0 `quadeTest(matrix)` public API through a dedicated adapter that shares the complete-block matrix preparation used by Friedman.
- Quade requires interval-scale continuous data, confirmed independent blocks, and explicit confirmation that additive block effects are scientifically defensible. It is not recommended for purely ordinal outcomes.
- The adapter validates the returned F statistic and both degrees of freedom against the complete-block dimensions. The UI labels the approximate F reference and distinguishes Quade's weighting/assumptions from Friedman.
- Chromium matched the pinned TSDoc example: F=0.20634920634920637, df=(2,8), p=0.8177464498805584. GitHub Actions run [50638945624](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50638945624) passed 254/254 Node.js tests and the full browser suite.
- The method is now `implemented` / `implemented-and-verified`.


### Cox proportional-hazards regression — integrated and verified (2026-12-22)

- Integrated the pinned rStats.js v1.43.0 public `tests.coxph` and `tests.coxZph` APIs. Studio performs input validation, formula-safe column mapping, complete-case row tracking, and result rendering; all inferential calculations remain in rStats.js.
- The supported route is explicitly bounded to right-censored, single-event data with baseline covariates, independent subjects, and one common baseline hazard. The intake confirms time origin/unit, event and censor coding, censoring assumptions, ties, factor references, missingness, competing risks, dependence, and whether stratified baseline hazards are required.
- Hard abstentions prevent ordinary Cox from being offered for clustered/repeated subjects, competing-risk estimands, time-varying covariates, causal targets, or prespecified strata. The UI reports hazard ratios, confidence intervals, event/censor counts, and term/global `coxZph` diagnostics.
- The R 4.6.2 reference bundle includes the 60-row matrix case, the 227-observation lung formula case (164 events), and the 137-observation veteran PH-diagnostic case.
- Production Chromium matched the lung model's hazard ratios/intervals and the veteran `cox.zph` term/global chi-square, df, and p-values. A clustered-clinic flow verified that both recommendation and execution are blocked.
- GitHub Actions run [50843890845](https://github.com/numero-uno-jpn/rStats-Studio/actions/runs/50843890845) passed **402/402 Node tests** and the full Chromium smoke suite. The method is now `implemented` / `implemented-and-verified` for the bounded Studio route; unsupported Cox variants remain explicitly out of scope.


### Kaplan–Meier survival estimation and log-rank comparison — API audited; implementation pending (2026-12-22)

- Verified the rStats.js v1.43.0 `survfit`, `survdiff`, `survPlotData`, and `survTableData` public contracts from source and executable guide tests.
- Added an R 4.6.2 fixture from the 228-observation `survival::lung` dataset, including sex-stratified survival estimates, pointwise confidence limits, risk/event/censor counts, median estimates, and the ordinary log-rank reference.
- Critical adapter requirement: explicitly normalize the user-selected event/censor levels to 1/0 for the array APIs, and use identical complete-case rows for the estimator and log-rank test.
- Initial route will be descriptive KM or unadjusted prespecified-group log-rank only; adjusted models route to Cox, and competing-risk, clustered, stratified, weighted, recurrent, and start-stop/time-varying designs must be withheld.
- Audit: `kaplan-meier-survival-estimation-api-audit.md`; fixture: `fixtures/kaplan-meier-rstats-1.43.0.json`. No executable status is claimed yet.


## Current implementation snapshot — 2026-12-22

- Method records: **86**; pinned public exports verified at rStats.js v1.43.0.
- Studio execution status: **59 implemented-and-verified**, **27 needs-integration**. The 27 are intentionally not connected to candidate-producing rules and must remain non-runnable.
- Decision catalog: **379 rules**, including **72 candidate-producing rules**, **185 hard-abstention rules**, and **279 questions**.
- Scenario catalog: **481 cases**, including **292** study-context expectation cases.
- Hard-abstention coverage: **185/185** rules are covered by scenario expectations (169) or direct engine tests (16); no hard-abstention rule is untested.
- Verification: **434/434 Node tests** and the complete Chromium browser-smoke suite pass on `feature/statistical-method-navigator`.
- Earlier dated totals in this register are historical snapshots; use this section and `ROUTING-COVERAGE.md` for the current baseline.
