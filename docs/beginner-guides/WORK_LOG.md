# Beginner-guides data work log

## 2026-12-20 — Step 1: establish scope and preliminary method inventory

- Branch: `chatgpt/beginner-guides-data` (based on `main`).
- Read the existing project plan at `docs/beginner-guides/PLAN.md`.
- Read rStats.js `README.md` public-function inventory and `docs/guide/README.md`.
- Confirmed the guide index has 16 chapters, including the additional level/event-order chapter, and that README documents many method families exposed through the main package and subpath bundles.
- Created `INVENTORY.md` as a broad preliminary concept map. It distinguishes user-facing procedures from supporting exports and records the data/design distinctions that must be preserved.
- This is deliberately marked preliminary: README/guide index alone cannot verify all option-level behavior or prove exhaustiveness. No statistical explanations or translations have been authored yet.
- Next: inspect the full Analysis guide chapters and relevant API/source documentation; refine the inventory, split concepts where estimands/data contracts differ, and record any exclusions or newly discovered methods.

## 2026-12-20 — Step 2: review all Analysis guide chapters

- Read the full text of chapters 1–11 and 13–16 of the English Analysis guide; chapter 12 was also reviewed to confirm that it documents output formatting rather than a statistical procedure.
- Updated the inventory with findings on estimated marginal means, ordinal models, survival/event coding, meta-analysis dependence, rank-test post-hoc families, agreement vs correlation, ROC direction, matrix data contracts, time-series structure, smoothing distinctions, study-design-specific power, and cross-cutting missingness/level rules.
- Kept advanced numerical optimization and formatting/data utilities outside the core beginner-method dataset unless a concrete statistical model justifies inclusion.
- The inventory remains preliminary pending API-reference verification and a function-to-concept reconciliation. In particular, the guide is illustrative and does not cover every public export.
- Next: design a versioned machine-readable schema with language-neutral method metadata separated from locale text; create representative pilot records before scaling the inventory into full explanations.

## 2026-12-20 — Step 3: reconcile against the public function catalogue

- Read `docs/r-functions.md`, `ROADMAP.md`, `docs/formulas.md`, and the rStats-CS documentation.
- Parsed `spec/rstats-cs/catalog.json`: 923 public-function contract entries across 18 areas. This provides a more exhaustive checklist than the README's grouped function inventory or the Analysis guide examples.
- Added `EXPORT_AUDIT.json`, preserving all 923 catalogue entries with their exact IDs, export names, areas, contract paths and source statuses. Each is explicitly marked `review_required`; no function is silently classified from its area alone.
- Added `API_COVERAGE.md` with area-level triage and the four final dispositions (`method`, `support`, `context_only`, `excluded`). The 923 count is functions, not distinct statistical methods.
- Key source limitation: rStats-CS documents that most catalogue contracts are scaffolded and their statistical semantics may still be pending. These contracts are useful for signatures and scope, but are not sufficient evidence for method explanations without API/TSDoc and statistical-source review.
- Next: finish the function-level classification and map every in-scope export to stable concepts; then expand the schema pilot into a representative English content set and validate cross-references and locale parity.

## 2026-12-20 — Step 4: first-pass triage of all 923 public exports

- Used the rStats-CS catalogue and the function descriptions in `docs/r-functions.md` to begin classifying exports.
- Recorded a preliminary disposition for all 923 entries in `EXPORT_AUDIT.json`: 107 method candidates, 146 support operations, 146 context-only computational/distribution primitives, and 524 still requiring review. No entry is considered finally excluded.
- Mapped the pilot's 13 relevant exports to their stable concept IDs. The remaining 94 method candidates do not yet have concept IDs.
- This is explicitly a first pass, not a completed API audit. Every `method` candidate without a concept ID and every `review_required` entry remains open; some initial decisions may change after contract and documentation review.
- Next: review the method candidates by domain, assign stable concept IDs, identify missed procedures and distinguish model fits from post-fit helpers. Continue validating the pilot content against the relevant API contracts.

## 2026-12-20 — Step 5: complete first-pass mapping of the 923-export catalogue

- Reviewed the remaining method candidates in the function-description catalogue, including study planning, factor analysis, free1way, network meta-analysis, agreement, diagnostic accuracy, time-series forecasting/cleaning, causal interaction tools and post-fit helpers.
- Refined the distinction between method exports and support exports. For example, model predictions, summaries, covariance extractors, confidence-interval helpers, influence measures, spline-basis constructors and table-layout helpers are attached to their parent concepts rather than counted as separate methods.
- Every one of the 923 catalogue entries now has a preliminary disposition: 423 method exports, 354 support exports and 146 context-only exports; 0 remain unclassified. The 423 method exports map to 86 semantic concept IDs.
- Checked that every method export has at least one concept ID, all 86 mapped IDs appear in `INVENTORY.md`, and the dispositions sum to 923. Corrected a duplicate mapping for `survfit`.
- This closes the **first-pass inventory stage** only. It does not mean the 86 concepts or their statistical descriptions have received final review. The next stage is to tighten the schema and pilot records, then audit the 86 concepts for granularity, data contracts, and statistical claims before authoring the full English set.

## 2026-12-20 — Step 6: schema and English pilot cross-check

- Added two representative pilot concepts that the API audit showed were missing from the initial sample: one-sample t testing and categorical goodness-of-fit. This preserves the distinction between one-sample, paired and independent t designs, and between goodness-of-fit and contingency-table independence.
- Updated the export-to-concept mapping for `tTest`, `chisqTest`, `gTest` and `propTest` to reflect their multiple supported questions.
- Added the conventional normal random-effects distribution assumption to the meta-analysis pilot.
- Replaced branch-specific schema IDs with stable URNs.
- Ran an in-session structural/cross-file validation pass: all four JSON data/schema files parsed; 9 concept records matched 9 English entries; all related IDs resolved in the inventory; all exports existed in the 923-entry rStats.js catalogue; all 423 method exports had valid concept IDs; and the 923 audit dispositions summed correctly. No validation errors were found.
- This was not yet a full Draft 2020-12 JSON Schema engine run, nor a repeatable repository test. The README records that distinction and the checks still required.
- Next: add a repeatable validator, inspect the 88 concept groupings for over-broad/under-specified entries, and review pilot statistical content against individual API contracts and primary statistical sources before expanding English authoring.

## 2026-12-20 — Step 7: add repeatable local data validation

- Added `docs/beginner-guides/validate.mjs`, a dependency-free Node.js checker for the 0.1.0 concept and locale records, required fields, controlled vocabularies, unique IDs, export existence against the preserved API audit, inventory cross-references, English/concept parity and the 923-entry audit totals.
- The checker explicitly states that it mirrors the project's schema constraints and is not a general Draft 2020-12 JSON Schema engine.
- Added the invocation to the data-format README.
- Limitation: the repository is currently a static app repository without a package/test setup at its root, and this session cannot execute code in the user's GitHub checkout. The script has been authored but not run in that repository. The in-session structural/cross-file validation from Step 6 remains the executed validation evidence.
- Next: inspect the 88 concept groupings and pilot records for statistical granularity, add missing one-sample/goodness-of-fit distinctions to the metadata, and then proceed to English authoring in coherent topic batches.

## 2026-12-20 — Step 8: English descriptive-statistics and association batch

- Reviewed the descriptive-function contracts for `mean` and `cor`, and the full first Analysis guide chapters on group comparisons and model means.
- Authored structured metadata and original English explanations for seven additional concepts: location/spread, distribution shape, distribution displays, frequency tables, exploratory outlier flags, correlation, partial correlation and ordinal association (8 concepts; 17 total records including the pilot).
- Refined concept boundaries before authoring: boxplot/IQR outlier flags are separate from Grubbs' inferential test; ordinary correlation is separate from partial correlation and latent/ordinal association. The export audit mappings were updated accordingly.
- Added data-contract detail for weighted summaries, ratio-scale coefficient of variation, category denominators, histogram bins/density bandwidth, Pearson/Spearman/Kendall distinctions, partial adjustment, polychoric/polyserial latent assumptions and gamma's treatment of ties.
- Ran the in-session cross-file check: 17 concept records matched 17 English entries; all exports and related IDs resolved; every method export still mapped to an inventory concept; no errors.
- Next: author the remaining group-comparison and categorical-test concepts (rank procedures, variance tests, distributional tests, proportions/rates, equivalence, multiplicity, standardized effects), checking each function's public contract and design assumptions.

## 2026-12-20 — Step 9: rank, blocked-design and variance-test concepts

- Inspected the public contracts for Wilcoxon, Brunner–Munzel, Ansari–Bradley, Kruskal–Wallis, Friedman, Levene, Fligner–Killeen, Grubbs, Mood, Jonckheere, Page, Williams and Shirley–Williams procedures.
- Corrected two initial classification mistakes from the first pass: Ansari–Bradley and Mood are scale tests, not generic location/rank tests; Page's test is a complete-block trend procedure, not an independent-group trend test.
- Refined the inventory and export mappings to distinguish independent rank comparisons, Brunner–Munzel's relative-effect estimand, paired signed-rank tests, independent k-group tests, blocked rank tests, independent ordered trends, blocked ordered trends, scale tests and Grubbs' single-outlier test.
- Authored structured metadata and English explanations for 9 concepts in this batch; the English dataset now has 26 concepts.
- Ran the in-session cross-file check: all 26 concept IDs have English entries; all exports and related IDs resolve; all method exports map to an inventory concept; no errors.
- Next: cover normality/goodness-of-fit tests, proportions and rates, equivalence/non-inferiority, multiplicity and effect-size/odds-risk measures. Verify each distinct null hypothesis and design before writing prose.

## 2026-12-20 — Step 10: distributional, proportion and rate tests

- Reviewed public contracts for Shapiro–Wilk, Kolmogorov–Smirnov, exact binomial, general proportion, McNemar, Poisson-rate and TOST procedures, plus the p-value adjustment utility.
- Refined the inventory to distinguish normality tests from general one-/two-sample distribution-equality tests; independent proportions from paired/repeated categorical outcomes; and general proportion comparisons from ordered trend tests.
- Reclassified the generic `pAdjust` operation as support for multiple-comparison procedures rather than a standalone analysis method.
- Authored metadata and English explanations for 7 additional concepts: normality, distribution equality, one-sample proportion, independent proportions, paired proportions, proportion trend and Poisson rates. The dataset now contains 33 concepts.
- Ran the in-session cross-file check: 33 concepts match 33 English entries; exports and related IDs resolve; all method exports map to inventory concepts; no errors.
- Next: resolve equivalence testing and multiplicity procedures, then standardized effect sizes and risk/odds measures. Keep the estimand, margin and comparison family explicit.

## 2026-12-20 — Step 11: multiplicity, post-hoc and equivalence concepts

- Reviewed public contracts for TOST, t-based equivalence, Wilcoxon TOST, equivalence of two proportions, Tukey, Dunnett, Games–Howell, Dunn and p-value adjustment.
- Refined the inventory into an umbrella multiple-comparison framework, all-pairs procedures, many-to-one procedures and generic p-value adjustment. Also separated equivalence overview, mean, rank-based and proportion-specific concepts, and added Mauchly's sphericity test.
- Reclassified post-fit residual/influence/coordinate/prediction exports as support operations rather than standalone methods; reclassified `pAdjust` as a user-facing adjustment method.
- Corrected the sample-planning mappings for equivalence/non-inferiority calculators and meta-regression/subgroup functions.
- Authored metadata and English explanations for 8 concepts; the English dataset now contains 42 records.
- Ran the in-session cross-file check: 42 concept records match 42 English entries; all exports, related IDs and method mappings resolve; no errors.
- Next: cover effect-size and risk/odds/rate measures, then review the 105 concept groupings for any remaining over-broad mapping before starting model-family authoring.

## 2026-12-20 — Step 12: effect sizes and diagnostic accuracy

- Reviewed public contracts for Cohen's d, Hedges' g, eta/omega/epsilon squared, Cohen's h/w, odds ratio, binomial proportion/risk-difference/risk-ratio intervals, binary diagnostic accuracy and time-dependent Se/Sp/PPV/NPV.
- Split standardized effect sizes into mean, ANOVA and categorical-proportion definitions; kept an umbrella record only for navigation. Conventional Cohen effect-size lookups are treated as power-planning support rather than observed effect estimates.
- Split fixed-horizon 2x2 diagnostic accuracy from time-dependent accuracy with censoring/competing risks. Corrected the export mapping for `diagnosticTests` and `seSpPPVNPV`.
- Authored metadata and English explanations for 7 concepts; the English dataset now contains 49 records.
- Ran the in-session cross-file check: 49 concept records match 49 English entries; all exports, related IDs and method mappings resolve; no errors.
- Next: author the core regression/GLM and ANOVA concepts, using the public contracts and guide chapters to distinguish response families, link scales, covariate adjustment and dependence structures.

## 2026-12-20 — Step 13: core regression and model-family batch

- Reviewed the public contracts and guide chapters for `lm`, `glm`, `glmNb`, `clm`, `lmer`, `glmer`, `clmm`, `geeglm`, `aovEz` and `svyglm`.
- Authored metadata and English explanations for linear regression, ANOVA, repeated-measures ANOVA, estimated marginal means/contrasts, the GLM framework and logistic/Poisson/quasi-Poisson/Gamma families, negative-binomial regression, ordinal regression, linear/generalized/ordinal mixed models, GEE and weighted GLM.
- Important contract-driven correction: rStats.js `svyglm` is not a general complex-survey estimator. Its documented design is `ids = ~1` with positive observation weights and an HC0 sandwich variance correction; it requires complete rows, rejects zero weights, has t tests on n-p degrees of freedom, and does not support negative-binomial/quasi families. The concept was renamed `model.weighted-glm` and its English text corrected accordingly.
- Added implementation-specific limits for `glmer` (Laplace default; adaptive quadrature restrictions), `clmm` (factor response and quadrature restrictions), `lmer` (REML default/singular fits), GEE (sandwich SE only), and `aovEz` (Type III/GG/generalized eta-squared defaults and incomplete-cell handling).
- Found and removed one duplicate `model.linear.regression` concept/English record created when the pilot was expanded. Re-ran uniqueness and cross-file checks after deduplication.
- Final in-session check for this batch: 64 unique concepts and 64 English entries; every concept export maps to the audit, every related ID resolves, all method exports map to inventory IDs, and there are no errors.
- Next: continue with other regression families (multinomial, beta, Tobit, quantile, robust, nonlinear, penalized and log-linear), then survival and meta-analysis.

## 2026-12-20 — Step 14: advanced regression and resistant methods

- Reviewed the Analysis guide chapters on likelihood/optimization and splines/ANOVA/free1way/resistant methods, plus the public contracts for multinomial, beta, Tobit, quantile, robust M, nonlinear least squares, penalized GLM, log-linear, Bradley–Terry, custom MLE, free1way, projection pursuit, Tukey's line and median polish.
- Authored metadata and English explanations for 14 additional concepts; the dataset now contains 78 unique concept records.
- Corrected three area-based misclassifications: projection pursuit regression (`ppr`) is a regression model, Tukey's resistant line (`line`) is a distinct robust bivariate method, and `medpolish` is a robust additive table decomposition—not a smoother.
- Recorded material implementation limits: beta regression rejects exact 0/1; Tobit defaults to left censoring at zero; quantile regression requires tau in (0,1) and does not support offsets; MM regression has restricted psi/weight/start options; nonlinear least squares requires starts unless self-starting; penalized GLM uses a lambda path; log-linear structural zeros affect df; Bradley–Terry abilities are relative to a fixed reference.
- Ran the in-session cross-file check: 78 concepts and 78 English entries are unique and paired; every concept export maps to the API audit; all related IDs resolve; every method export maps to inventory; no errors.
- Next: complete survival and competing-risk models, then meta-analysis, causal methods, multivariate methods, time-series/smoothing and sample-size/power. Continue checking each family for materially distinct data contracts.

## 2026-12-20 — Step 15: survival and competing-risk methods

- Reviewed the survival guide and public contracts for `survfit`, `survdiff`, `coxph`, `coxme`, `survreg`, `crr`, `cuminc`, `rmst2` and `cox.zph`.
- Expanded Kaplan–Meier metadata to cover Nelson–Aalen/Fleming–Harrington cumulative hazards and counting-process risk sets; reclassified plotting/table extraction and interval-preparation functions as support.
- Authored metadata and English explanations for log-rank/G-rho tests, Cox regression, time-dependent/counting-process Cox models, Cox frailty/mixed effects, competing-risk cumulative incidence and Fine–Gray regression, Gray's test, parametric AFT regression, RMST/RMTL and proportional-hazards diagnostics. The dataset now has 87 concepts.
- Recorded key contract differences: coxph's Efron tie default and robust-variance triggers/output distinction; coxme's exact tie handling and sparse approximation; survreg's Weibull default and censoring forms; Fine–Gray censoring weights; cuminc's Aalen–Johansen estimator and Gray rho weighting; RMST's tau default; cox.zph's exclusion of robust/clustered variance.
- Mapped the coxph prediction overload of `survfit` to both Kaplan–Meier estimation and Cox-model prediction; attached support helpers to their correct parent concepts.
- Ran the in-session cross-file check: 87 concept/English pairs; 121 mapped method concepts; all 923 exports classified; all concept exports map to the audit; related IDs and spec references resolve; no errors.
- Next: complete meta-analysis concepts and their effect-size/heterogeneity/publication-bias diagnostics, then causal and multivariate methods.

## 2026-12-20 — Step 16: meta-analysis methods and diagnostics

- Reviewed Analysis guide 5 and public contracts for rma, rma.mv, meta-regression, network meta-analysis, robust variance, trim-and-fill and funnel-asymmetry tests.
- Split meta-analysis into effect-size calculation, equal/random-effects pooling, moderator/subgroup analysis, multilevel, multivariate, network, sparse-event, publication-bias, influence, heterogeneity and robust-variance concepts.
- Authored metadata and English explanations for 11 meta-analysis concepts; after removing one duplicate pilot `meta.random_effects` record, the dataset contains 97 unique concept/English pairs.
- Recorded key model distinctions: REML default for tau-squared in rma; within-study sampling covariance versus true-effect covariance; multi-arm correlation and network connectivity; Mantel–Haenszel/Peto/binomial-normal rare-event models; CR1/CR2 cluster-robust inference; and the limited meaning/power of funnel asymmetry tests.
- Reclassified network result summaries/data-preparation functions as support; mapped `escalc` to effect-size calculation rather than random-effects pooling.
- Ran the in-session cross-file check: 97 unique concepts and 97 English entries; all exports/related IDs resolve; 128 mapped method concepts; 923 API exports still fully classified; no errors.
- Next: causal inference, multivariate/statistical dimension reduction and diagnostics, then time series/smoothing and sample-size/power coverage.

## 2026-12-20 — Step 17: agreement, reliability and ROC analysis

- Reviewed guide 6 and public contracts for Bland–Altman, Cohen/Fleiss kappa, ICC, Cronbach alpha, method-comparison regression and ROC.
- Authored metadata and English explanations for Bland–Altman (including repeated/regression variants), categorical agreement, quantitative reliability/internal consistency, Deming/Passing–Bablok method comparison and binary/multiclass ROC/AUC. The dataset now contains 102 concepts.
- Replaced the vague `method.comparison` concept with `agreement.method-comparison`, reflecting the actual errors-in-variables method-comparison regression API.
- Distinguished agreement (Bland–Altman), reliability (ICC/alpha/omega), categorical agreement (kappa/Kendall W), method-comparison regression and diagnostic discrimination (ROC/AUC); these are related but not interchangeable.
- Ran the in-session cross-file check: 102 unique concept/English pairs; all concept exports map to the audit; all related IDs and source spec references resolve; no errors.
- Next: causal methods (matching, weighting, mediation, interactions), then multivariate analysis and process-control methods.

## 2026-12-20 — Step 18: causal inference and interaction probing

- Reviewed public contracts for nearest-neighbour matching, balancing/propensity weights, causal mediation, Monte Carlo product-of-coefficients, moderated mediation, Sobel, simple slopes and Johnson–Neyman.
- Authored metadata and English explanations for matching, weighting, mediation and interaction probing; the dataset now contains 106 unique concept/English pairs.
- Reclassified simple-slopes and Johnson–Neyman as regression interaction interpretation rather than causal inference. They probe conditional associations and do not establish causal effects.
- Recorded exact restrictions: matching uses a supplied scalar score and matches without replacement with random tie-breaking; weightit supports only glm/CBPS/IPT/EBAL and specific estimands; mediate requires same-row lm/glm models without weights/offsets and numeric treatment/mediator; causal mediation assumptions are strong and not testable from observed data alone.
- Distinguished rStats.js-specific mediation helpers (Monte Carlo product, moderated mediation and Sobel) from the full quasi-Bayesian/bootstrap `mediate` procedure.
- Ran the in-session cross-file check: 106 unique concept/English pairs; all exports and related IDs resolve; 127 mapped method concepts; no errors.
- Remaining unwritten mapped concepts: 22 (control charts, multivariate methods, power, smoothing, z tests and time series).
- Next: author multivariate methods and control charts, then power, smoothing and time-series methods.

## 2026-12-20 — Step 19: multivariate analysis and classification

- Reviewed guide 7 and public contracts for PCA, Mahalanobis distance, hierarchical/k-means/optimal 1D clustering, metric/non-metric/Sammon MDS, maximum-likelihood factor analysis, LDA, naive Bayes, canonical correlation, correspondence analysis/MCA and MANOVA.
- Authored metadata and English explanations for 10 concepts; the dataset now contains 116 unique concept/English pairs.
- Split multidimensional scaling from clustering. Reclassified distance conversion, cluster cutting and model-summary/prediction helpers as support rather than standalone methods.
- Recorded implementation-specific details: PCA covariance divisor n and sign convention; ckmeans is deterministic and one-dimensional; LDA supports the moment method only; naive Bayes uses Gaussian numeric predictors and categorical frequencies with Laplace smoothing; MANOVA uses sequential Type I sums of squares; factor analysis uses ML and varimax by default.
- Ran the in-session cross-file check: 116 unique concept/English pairs; all concept exports map to the audit; related IDs resolve; no errors.
- Remaining unwritten mapped concepts: 13 (control charts, power, smoothing, z tests and time series).
- Next: complete statistical process-control charts, then sample-size/power, smoothing and time-series methods.

## 2026-12-20 — Step 20: statistical process control and quality tools

- Reviewed guide 6 and public contracts for Shewhart qcc charts, CUSUM, EWMA, operating-characteristic curves, median charts, Pareto charts, process capability, count overdispersion and Hotelling T-squared charts.
- Authored metadata and English explanations for six concepts; the dataset now contains 122 unique concept/English pairs.
- Split Shewhart, CUSUM/EWMA, multivariate T-squared, count overdispersion, Pareto analysis and process capability into separate concepts. This avoids treating a Pareto chart or capability index as a control chart.
- Recorded implementation limits: chart families and subgroup-size rules; JIS median chart size 2–10 and not an R function; EWMA lambda default 0.2; OC curves only for equal subgroup sizes and supported types; T2 phase I F/Beta limits; Cp/Cpk/Cpm use specification limits, not control limits.
- Reclassified qcc grouping/plot-data functions as support.
- Ran the in-session cross-file check: 122 unique concept/English pairs; all exports, related IDs and source references resolve; no errors.
- Remaining unwritten mapped concepts: 11 (power, smoothing, z tests and time series).
- Next: sample-size/power and z-test methods, then smoothing and time-series coverage.


## 2026-12-20 — Step 21: known-variance z test

- Reviewed the public `zTest` contract and semantics in rStats.js `spec/rstats-cs/functions/hypothesis-tests/z-test.json`.
- Added the `test.z` concept and its English explanation. The record distinguishes one-sample from two-independent-sample use, requires known positive finite population SDs, notes the minimum of three non-missing observations per sample, and explicitly excludes paired designs.
- Kept the concept in `draft`: implementation-specific alternative direction and interval endpoint conventions still need a direct check against the implementation tests before statistical approval.
- Cross-file checks: 123 unique concepts, 123 unique English entries, full concept/English ID parity, `zTest` export mapping, audit mapping and inventory ID all confirmed.
- Next: author the remaining power/sample-size concepts, then smoothing and time-series concepts; review each method's actual contract and source evidence before writing.


## 2026-12-20 — Step 22: clinical and epidemiological study planning

- Reviewed the sample-size/power guide (chapter 15) and the public contracts for TrialSize, epiR, powerSurvEpi, exact paired-binary, Simon phase II and group-sequential calculations.
- Added the umbrella concept `power.trial` and an English explanation, mapped to 38 exports. The entry explicitly distinguishes participants, per-arm/group sizes, matched pairs, required events and precision calculations; it also warns that margins, approximation families and interim-analysis boundaries are design-specific.
- Kept the record in `draft`: this is a broad navigation concept spanning materially different estimands and formulas, so its grouping and individual output conventions require continued review rather than being treated as one universal calculation.
- Cross-file checks: 124 unique concepts, 124 unique English entries, full ID parity, all 38 export mappings, inventory ID and audit references confirmed. 9 mapped concept IDs remain without records.
- Next: author and review the classical power-analysis family, then move to smoothing and time-series methods.


## 2026-12-20 — Step 23: classical power and sample-size calculations

- Reviewed the sample-size guide and public contracts for noncentral-t, arcsine, one-way ANOVA, chi-squared, correlation and general-linear-model power calculations.
- Added `power.classical` and its English explanation, mapping 16 public method exports. The explanation distinguishes test designs, standardized effect-size scales, balanced versus unequal allocation, solved quantities and per-group versus total sample-size conventions.
- Kept the entry in `draft`: the family intentionally groups related planning tools for navigation, but each function's effect-size definition and output convention still needs method-level verification.
- Cross-file checks: 125 unique concepts, 125 unique English entries, full ID parity, all 16 audit mappings, inventory ID and audit references confirmed. 8 mapped concept IDs remain without records.
- Next: begin smoothing concepts, distinguishing local regression/kernel smoothers from spline/isotonic and robust running smoothers; then cover time-series methods.


## 2026-12-20 — Step 24: smoothing methods

- Reviewed Analysis guide 11 and public contracts for `loess`, `lowess`, `ksmooth`, `supsmu`, `smoothSpline`, `interpSpline`, `isoreg`, `runmed` and `tukeySmooth`.
- Added two distinct concepts and English entries: `smoothing.loess-kernel` (4 exports) for local polynomial/kernel/LOWESS/super-smoother methods, and `smoothing.spline-isotonic` (5 exports) for smoothing/interpolation splines, monotone least-squares fitting and running-median smoothers.
- The explanations explicitly distinguish smoothing from interpolation, monotone constraints from unconstrained trends, and descriptive fitting from inferential or causal claims. Boundary, tuning, missing-value and tie-handling cautions are recorded.
- Cross-file checks: 127 unique concepts, 127 unique English entries, full ID parity, all smoothing export mappings, inventory IDs and audit references confirmed. 6 mapped concept IDs remain without records.
- Next: cover time-series forecasting, dependence diagnostics, ARIMA, decomposition, missing-data interpolation and outlier cleaning; retain time-ordering and forecast-validation distinctions.


## 2026-12-20 — Step 25: time-series methods

- Reviewed Analysis guide 10 and public contracts for AR fitting, forecasting/accuracy, ACF/PACF/CCF, unit-root and stationarity tests, spectral diagnostics, decomposition, state-space/Kalman methods, interpolation and outlier cleaning.
- Added six concepts and English entries covering 54 method exports: `timeseries.forecast` (26), `timeseries.autocorrelation` (17), autoregressive AR fitting (1), `timeseries.decomposition` (7), `timeseries.missing-data` (1) and `timeseries.outlier-cleaning` (2).
- Corrected the misleading inventory ID `timeseries.arima` to `timeseries.autoregressive` across the concept data, English locale, export audit and inventory because the mapped export is `ar` (an AR model), not an ARIMA fit. Removed an unrelated general missing-values guide reference from the time-series interpolation concept.
- The explanations distinguish time-ordered validation from random cross-validation; ADF/PP unit-root nulls from KPSS stationarity null; filtered from smoothed states; and interpolation/automatic outlier replacement from general missing-data or measurement-error correction.
- Cross-file checks: 133 unique concept records and 133 English entries with full ID parity; all 923 API exports remain accounted for; all 132 method concept IDs in the audit now have records; all concept IDs and related IDs resolve in the inventory. One additional navigation concept (`meta.robust`) is not directly mapped to a method export.
- Remaining mapped concept IDs without records: 0. Next: reconcile the coverage summary and perform a systematic statistical/content review of the full English dataset before any translation work.


## 2026-12-20 — Step 26: full structural validation and schema repair

- Reproduced the checks in `docs/beginner-guides/validate.mjs` against the current branch data. The first full pass found that 120 existing concept records lacked the required per-record `schemaVersion`, plus three schema-shape errors: an unsupported predictor `notes` property in `causal.mediation` and the unsupported predictor measurement `time_series` in `control.cusum-ewma` and `control.multivariate`.
- Added `schemaVersion: "0.1.0"` to all 120 records and corrected the three schema-shape issues without changing their statistical meaning.
- Repeated the full validator-equivalent pass: **0 errors** across 133 concept records, 133 English entries and 923 audit entries. Concept and English IDs are unique and in full parity; all related IDs, export names, method mappings, controlled measurement/dependence values and audit counts resolve.
- The current audit totals remain 383 method, 394 support and 146 context-only exports; all 132 mapped method concept IDs have records. This is structural validation only, not a statistical/content approval, and the actual `node docs/beginner-guides/validate.mjs` command has not been executed in a repository runtime.
- Next: systematic review of the English explanations and concept granularity, including the 132 mapped concepts and the separate `meta.robust` navigation entry; do not begin translations until this review is complete.


## 2026-12-20 — Step 27: first content-review batch

- Cross-checked the new z-test explanation against the public contract, the `zTest` test harness and its R-derived fixture. Confirmed that the two-sample estimate and interval are for mean(x) − mean(y), and that one-sided intervals have an open endpoint.
- Updated the `test.z` concept and English interpretation to state the x-minus-y convention explicitly and added the fixture as supporting evidence.
- Reviewed the newly added power, smoothing and time-series entries against their cited guide chapters and public contract summaries. Their high-level distinctions are consistent, but the umbrella concepts remain in draft because per-function assumptions and output conventions need more granular review.
- The structural validator-equivalent pass remains clean after the z-test clarification; no translation work has begun.
- Next: refine the power-family mapping where a generic trial-planning bucket includes non-trial-specific power calculations, then continue the method-family content audit.


## 2026-12-20 — Step 28: refine power-family concept mapping

- Reviewed the `powerFree1wayTest` public contract and guide 11. It plans the semiparametric free1way shift model, with expected Fisher information, link-specific shifts and group/block allocation; it is not a clinical-trial design calculator.
- Corrected its audit mapping from `power.trial` to `power.classical`, following the inventory's rank-test power grouping. Removed it from the trial-planning exports and expanded the classical concept/English text with its control-group sample-size and multi-group Wald-test conventions.
- Rechecked that every export in both concepts maps back to the corresponding audit concept ID, the related `model.free1way` ID exists in the inventory, and English/concept IDs remain in parity.
- Next: continue the systematic review of the earlier method families, beginning with group-comparison and categorical-test concepts, and resolve any other audit-to-concept granularity mismatches found.


## 2026-12-20 — Step 29: review of initial group-comparison concepts

- Compared the independent, paired and one-sample t-test concepts with the public `tTest` contract and R-derived fixture. Found and corrected an English interpretation error: the one-sample result's `estimate` is the sample mean and its confidence interval is for the population mean, not the mean-minus-reference difference. Clarified that the independent two-sample result reports both group means while its test/interval concern mean(x) − mean(y).
- Confirmed the paired t-test target is the mean of paired differences x − y, and that missing pairs are omitted together; its unresolved source note was updated accordingly.
- Reviewed Wilcoxon rank-sum and Brunner–Munzel concepts against their contracts. Clarified Brunner–Munzel direction: relative effect below 1/2 means X tends to be larger than Y, and the `greater` alternative tests that direction.
- The reviewed entries remain drafts pending the wider statistical-content audit; no broad approval is inferred from these targeted corrections.
- Next: review k-sample/blocked rank tests, trend tests, variance and distribution tests, then categorical and rate procedures.


## 2026-12-20 — Step 30: refine ordered-trend and scale-test concepts

- Split the previous mixed trend concept: `test.rank.trend` now covers Jonckheere–Terpstra only, while the new `test.dose-control.trend` covers Williams and Shirley–Williams. Their control-group structure, normal/common-variance versus rank-based assumptions, and critical-value/permutation output differences are materially distinct.
- Updated the export audit and inventory for the split. Confirmed each of the three exports maps to the correct concept and that the new concept has an English entry.
- Reviewed Mood's public contract: `moodTest` is Mood's two-sample test of scale, not a Mood median test. Removed the unsupported `test.mood` inventory candidate and folded the scale-test description into `test.variance`, alongside Ansari–Bradley.
- Refined Grubbs' test description to state that type 10 selects the value farthest from the sample mean (highest on a tie), while `opposite` selects the other end.
- Cross-file checks: concept/English parity holds; all 133 mapped method concept IDs resolve; the trend exports, inventory rows and Mood correction are consistent.
- Next: continue with the categorical and rate-test family, then refresh the coverage snapshot and rerun the structural validator-equivalent pass.


## 2026-12-20 — Step 31: review of categorical and rate tests

- Reviewed contingency-table, goodness-of-fit, one-/multi-group proportion, paired-proportion, proportion-trend and Poisson-rate concepts against the public API contracts.
- Clarified that Boschloo's exact unconditional test is restricted to 2×2 independent-binomial tables, while Fisher's exact test supports fixed-margin tables including larger RxC tables. Added direct source references for Pearson chi-square and G tests, including the goodness-of-fit forms and simulated Pearson p-values.
- Confirmed one-sample binomTest and propTest default the null proportion to 0.5 when omitted; documented this explicitly. Added the default Holm adjustment for pairwise proportion tests, the default equally spaced trend scores 1,…,k, and the default Poisson rate ratio/time bases.
- Rechecked paired categorical methods as distinct: McNemar for two paired binary conditions, Cochran's Q for more than two paired binary conditions, and Stuart–Maxwell for marginal homogeneity with multiple categories.
- Next: review the remaining group-comparison and diagnostic concepts, then continue through model and effect-size families. Structural validation will be rerun after the next review batch.


## 2026-12-20 — Step 32: review of rank, variance and distribution diagnostics

- Checked Kruskal–Wallis, Friedman, Quade and Page contracts. Confirmed complete unreplicated blocks for Friedman/Quade/Page, and documented the important matrix-versus-formula missing-cell distinction for Friedman/Quade; Page rejects incomplete blocks.
- Reviewed the normality family against all seven contracts. Added method-specific sample-size limits (Shapiro–Wilk 3–5000, Anderson–Darling/Cramér–von Mises at least 8, Lilliefors at least 5, Shapiro–Francia 5–5000) and clarified Pearson's class/df condition.
- Added exactness thresholds and work-limit caveats to the KS distribution test. Confirmed Grubbs type 10 selects the most distant value from the mean, chooses the high value on a tie, and requires at least two finite observations.
- Reviewed the variance/scale family: the F and Bartlett tests rely on normality; Levene defaults to median-centred deviations; Fligner–Killeen is median-centred and rank-based; Ansari–Bradley and Mood are two-sample scale tests. Added Bartlett's direct contract source and corrected the inventory's earlier erroneous 'Mood median test' candidate.
- Next: review effect-size and association measures, then continue into regression/model families and diagnostic tools.


## 2026-12-20 — Step 33: review of association and effect-size concepts

- Reviewed Pearson/Spearman/Kendall correlation, partial correlation, polychoric/polyserial correlation, Goodman–Kruskal gamma, Cohen's d/Hedges' g, ANOVA effect sizes, categorical effect sizes and binary risk/odds measures against their public contracts.
- Clarified that corTest tests a zero population correlation; partialR returns only a coefficient from a complete finite matrix; and Goodman–Kruskal gamma supplies an asymptotic standard error/Wald interval but no test of gamma = 0.
- Added the latent-normal/threshold model and category-coding evidence for polychoric/polyserial methods. Clarified that esW1/esW2 validate individual probability entries but do not validate that the supplied probabilities sum to one.
- Corrected the scope of `effect.odds-risk-rate`: its exports calculate binary risk differences, risk ratios and odds ratios, not rate ratios. Documented the exact 2×2 orientation and the distinct default interval methods (Wilson, Agresti–Caffo, Katz log and mid-p); rate ratios remain under the Poisson-rate concept.
- Next: review diagnostic-accuracy and agreement concepts, then proceed through regression/model families. Structural validation will be repeated after this batch.


## 2026-12-20 — Step 34: review of diagnostic accuracy and agreement methods

- Reviewed binary diagnostic accuracy, ordinary/multiclass ROC, time-dependent ROC, kappa/Kendall concordance, ICC/internal consistency, Bland–Altman and method-comparison regression against the public contracts.
- Clarified the diagnostic 2×2 orientation (test status in rows, disease status in columns), optional prevalence-adjusted predictive values, ROC control/case level order and median-based automatic direction, half-credit for marker ties, and the distinct AUC-versus-whole-curve comparison methods.
- Added the timeROC cumulative/dynamic case/control definitions, both competing-risk control definitions, censoring-weight options, iid restriction, same-subject/time comparison requirement and the strict event-time boundary at t. Also recorded the marker > cutpoint rule for time-dependent Se/Sp/PPV/NPV.
- Clarified agreement-method conventions: Bland–Altman x−y versus reversed mode, repeated-measurement structure and regression-variant interval limitation; ICC/Kendall/Fleiss missingness and tie options; and Deming's errorRatio = variance(reference x)/variance(test y).
- Next: continue through the regression and generalized-model families, checking the estimand, outcome scale, link, dependence structure and model-specific limitations. Structural validation will be rerun after the next batch.


## 2026-12-20 — Step 35: review of core regression and ANOVA concepts

- Reviewed linear regression, one-/factorial ANOVA, repeated-measures ANOVA, estimated marginal means, GLM, logistic, Poisson, quasi-Poisson, Gamma and negative-binomial concepts against their public contracts.
- Clarified ANOVA API distinctions: `anova(fit)` is sequential Type I; `Anova` defaults to Type II and supports Type III (contrast-dependent); `onewayTest` defaults to Welch and only uses pooled variance when requested; formula `aov` supports one `Error()` term with separate error strata.
- Corrected the GLM framework description so quasi families are treated as mean/variance specifications without a full likelihood, not ordinary probability distributions; documented that the generic `glm` default family is Gaussian.
- Confirmed aovEz defaults (Type III, Greenhouse–Geisser, generalized eta squared), emmeans' equal-weight default, Gamma's inverse-link default, and negative-binomial theta estimation/Poisson limit from the public specs.
- Next: review mixed models, GEE, ordinal/multinomial models and robust/quantile regression, with special attention to dependence structures, link functions and estimand interpretation.


## 2026-12-20 — Step 36: review of mixed, ordinal and specialized regression models

- Reviewed linear/generalized/ordinal mixed models, GEE, cumulative-link and multinomial regression, beta regression, Tobit, quantile regression and robust M/MM regression against their public contracts.
- Clarified that lmer and glmer coefficient summaries do not provide p-values; mixed-model fixed effects are conditional on random effects, whereas GEE estimates population-average effects and requires a cluster ID with sandwich standard errors.
- Confirmed clmm supports crossed/nested random intercepts and slopes but adaptive quadrature beyond Laplace is restricted to one scalar random-effects term. Clarified clm's default logit link/flexible thresholds and its nominal/scale extensions.
- Documented multinom's first-level reference and the fact that decay penalizes estimates while reported standard errors use the unpenalized likelihood Hessian. Added beta-regression bias-correction/reduction options, vector tau support for rq, and the Huber/MM psi and case-weight restrictions for rlm.
- Tobit censoring versus truncation and beta regression's strict (0,1) response restriction remain explicit.
- Next: review remaining specialist models (survival, causal, meta-analysis, longitudinal and distributional methods), then run another complete structural check and refresh coverage counts.


## 2026-12-20 — Step 37: review of survival-analysis concepts

- Reviewed Kaplan–Meier/cumulative-hazard estimation, G-rho/log-rank tests, Cox regression, counting-process time-dependent models, frailty, competing risks/Gray's test, parametric AFT regression, RMST and proportional-hazards diagnostics against their public contracts.
- Confirmed the Cox default Efron tie method, counting-process risk set start < t ≤ stop, robust-variance field distinction (model-based `se` versus `robustSe` for z/p/interval/Wald), and that likelihood-ratio/score tests do not use the robust variance.
- Clarified Fine–Gray censoring weights and cengroup, cuminc strata's effect on Gray's test only, RMST tau defaults, and cox.zph's default KM time transformation, global test and term grouping.
- The survival entries remain drafts pending review of all status-code and model-specific edge cases.

## 2026-12-20 — Step 38: review of meta-analysis and causal-inference concepts

- Reviewed effect-size preparation, common/random-effects pooling, moderators, multilevel/multivariate models, network meta-analysis, sparse-event methods, funnel asymmetry, influence diagnostics, heterogeneity intervals and cluster-robust meta-analysis.
- Corrected network-method scope: `netmeta` requires a connected network; `netcomb` decomposes a fitted network; `discomb` estimates additive components and can handle disconnected networks but only two-arm studies. Clarified that `baujat` returns plot coordinates rather than drawing a plot, and that `genqInterval` targets tau-squared rather than a prediction interval.
- Added study-count and method-specific caveats for `metabias` and `trimfill`; distinguished leave-one-out/cumulative common-effect defaults from random-effects options.
- Reviewed matching, weighting, mediation and interaction-probing contracts. Confirmed matching is without replacement with random tie-breaking; IPT/EBAL do not support ATO and ignore stabilization; mediate requires same-row lm/glm models without weights/offsets; moderated mediation has its own Monte Carlo/mediate modes and index definition.
- Correction to the earlier coverage note: `meta.robust` is a real support-helper concept mapped to `robustRma` (audit decision `support`), not an unmapped navigation-only concept. The next coverage refresh will reflect this distinction and the new dose-control trend concept.
- Next: review remaining specialist analysis families (weighted GLM, nonlinear/penalized/loglinear, free1way, projection-pursuit, resistant line and medpolish), then update counts and rerun structural validation.


## 2026-12-20 — Step 39: review of specialist regression and model families

- Reviewed weighted GLM, nonlinear least squares, penalized GLM paths, log-linear models, Bradley–Terry paired comparisons, generic maximum likelihood, free1way, projection pursuit, Tukey's resistant line and median polish.
- Corrected a weighted-GLM statement: quasibinomial is supported (and gives the same table as binomial); negative-binomial and quasi-Poisson are not supported. Reaffirmed the design-based HC0 variance correction, t reference on n−p degrees of freedom, complete-row requirement, zero-weight rejection and missing AIC.
- Corrected Bradley–Terry scope: the current interface is a binary winner/loser model and does not support tied contests. Documented the reference-player ability, optional player covariates and PQL random player effects.
- Confirmed nonlinear least squares requires more complete observations than parameters; log-linear zero cells can be structural zeros and the default IPF tolerance is 0.1; generic MLE bounds switch to L-BFGS-B and BIC requires nobs.
- Reviewed glmnet's decreasing lambda path and documented the unresolved penaltyFactor Infinity documentation/validation contradiction; it must not be relied on until reconciled. Projection-pursuit directions only roughly reproduce R's SMART search; free1way exact permutation is restricted to the two-group, one-block, uncensored case.
- Next: review remaining data, descriptive and distributional concepts, then refresh the coverage snapshot and rerun the structural validator-equivalent pass.


## 2026-12-20 — Step 40: review of post-hoc, multiplicity and equivalence methods

- Reviewed all-pairs and many-to-one post-hoc procedures, generic p-value adjustment, equivalence/minimal-effect tests and Mauchly's sphericity test.
- Clarified Dunn's stepwise p-value adjustment (not monotone like pAdjust), Conover's default studentized-range single-step method, Nemenyi's default uncorrected-for-ties Tukey method, and the sorted-first control convention for Dunnett/Steel many-to-one procedures. Added the minimum-three-group requirement for manyOneU's default single-step method.
- Documented pAdjust's default Holm method and its n constraint (finite and at least the number of non-missing p-values).
- Clarified Mauchly's input orientation (subjects in rows, repeated measurements in columns), M/X contrast formulas and missing/infinite-value handling.
- The equivalence entries retain the key distinction between equivalence and minimal-effect hypotheses, the 90% dual interval at alpha .05, and the outcome-specific estimands (mean, rank location, absolute proportion difference).
- Next: review descriptive/distribution, multivariate, quality-control and process-capability concepts; then run full structural validation and refresh the coverage snapshot.


## 2026-12-20 — Step 41: review of descriptive statistics

- Reviewed location/spread, distribution shape, histogram/ECDF/density, frequency tables and boxplot outlier summaries against their public contracts.
- Corrected geometric-mean wording: zero values are accepted and yield zero; negative values make the result undefined. Added sample-variance n−1, default quantile type 7 versus Tukey hinges, MAD's 1.4826 scaling, meanAD's unconditional missing-value omission, and CV's sample-SD/mean default.
- Added default type-3 skewness/kurtosis and excess-kurtosis notes, plus mode tie/no-mode behavior. Clarified histogram Sturges-style breaks/right-closed bins, density's nrd0/FFT approximation and automatic-weight limitation, table/xtabs missing-value defaults, tabulate's integer truncation, and boxplotStats' treatment of infinities.
- Next: review multivariate methods and quality-control/process-capability concepts, then run the complete structural check.


## 2026-12-20 — Step 42: review of multivariate methods

- Reviewed PCA/rotation, Mahalanobis distance, hierarchical and partitioning clustering, MDS, maximum-likelihood factor analysis, LDA, naive Bayes, canonical correlation, correspondence analysis and MANOVA.
- Clarified hclust's condensed-distance input requirement (square matrices must be converted with asDist), k-means algorithm choices and Hartigan–Wong empty-cluster/cluster-count restrictions, and cmdscale's default dimension/range and negative-eigenvalue interpretation.
- Added LDA's absent-class-level warning and naive Bayes' class-specific Gaussian predictor caveat for zero/near-zero within-class variance.
- Corrected MANOVA's predictor contract to allow categorical factors and quantitative covariates, and added model/residual rank and missing/infinite response handling.
- Next: review control-chart and process-capability concepts, then run the full structural validation and reconcile the audit coverage summary.


## 2026-12-20 — Step 43: review of statistical process control and quality tools

- Reviewed Shewhart, median, CUSUM, EWMA, Hotelling T-squared, binomial/Poisson overdispersion, Pareto and process-capability procedures against their public contracts.
- Added qcc defaults and limitations: Xbar default; UWAVE-R/UWAVE-SD/MR sigma estimators; Xbar groups above 25 switch to RMSDF and R-chart limits become unavailable. Kept the JIS median chart explicitly separate from R/qcc and its equal subgroup size 2–10 restriction.
- Clarified CUSUM's default center/head start, EWMA's per-subgroup time-varying limits, Hotelling T-squared's default confidence level (1−0.0027)^p and opt-in phase II prediction limits.
- Added Pareto missing-frequency rejection and process-capability one-sided-specification behavior (Cp/Cpk/Cpm undefined with one limit missing; only one-sided indices remain meaningful).
- The overdispersion test's missing-x and vector-size alignment behavior remains a targeted follow-up item; no unsupported assumption was added.
- Next: refresh the coverage counts and run the full structural validator-equivalent pass; then inspect remaining open review notes and correct any cross-file inconsistencies.


## 2026-12-20 — Step 45: source-reference path audit

- Enumerated every unique `sourceRefs.path` in the 134 concept records and checked all **217 distinct paths** against the public `numero-uno-jpn/rStats.js` repository.
- All 217 paths resolved successfully; no broken source-file references were found.
- The structural validator-equivalent pass remains at 0 errors after the coverage refresh: 923 audit entries, 134 concept/English records, 133 method concept IDs and no unmapped method IDs.
- The actual Node.js validator has not yet been run because no repository runtime has been available through the GitHub editing connection. Attempt a local checkout/runtime validation if the execution environment permits; otherwise report this limitation explicitly.
- Next: attempt the exact Node.js validation in a checkout, then inspect any remaining content-review notes and decide whether the branch is ready for user-side testing.


## 2026-12-20 — Step 46: Pareto-chart statistical review

- Checked the machine-readable API contract against the actual `paretoChart` implementation, rather than treating the contract as authoritative where runtime behavior differs.
- Confirmed descending-frequency ordering with stable input-order ties; null/NaN values remain as missing rows at the end and do not contribute to the total or cumulative sums; zero counts remain; and an all-zero total makes percentages undefined.
- Corrected the data contract and beginner cautions, and added the implementation source reference. The implementation accepts negative numbers without validation, which is now explicitly flagged rather than presented as valid count data.
- The separate process-capability concept remains draft for its own formula/interval review.


## 2026-12-20 — Step 47: process-capability statistical review

- Checked the implementation's supported chart types, option defaults and returned indices against the public contract and source formulas.
- Verified Cp/Cp_l/Cp_u/Cp_k/Cpm definitions, the use of chart sigma and chart `nsigmas`, target defaults, one-sided specification behavior, confidence-interval constructions, and the distinct model-based expected versus empirical observed fractions outside specifications.
- Rewrote the English explanation to distinguish capability from stability, control limits from specification limits, within-process spread from centering, and Cpk-style capability from target-sensitive Cpm. Documented the normal-model and 1e−4 reporting caveats.


## 2026-12-20 — Step 48: multiclass ROC statistical review

- Reviewed the Hand–Till pairwise construction and the implementation's two input forms: one marker and one score column per class.
- Corrected the inventory/data-contract claim that at least three classes are required; the function supports at least two selected classes. Verified equal weighting of class pairs, two directional score AUCs per pair, tie handling, first-class/control orientation, level and column ordering, direction restrictions, warnings and per-column missing-score handling.
- Rewrote the English entry to distinguish multiclass AUC from binary threshold metrics and from one-versus-rest averaging. Explicitly stated that score columns need not be calibrated probabilities.


## 2026-12-20 — Step 49: autoregressive AR statistical review

- Reviewed the AR(p) model contract and each of the Yule–Walker, Burg, OLS and MLE fitting branches.
- Verified the default method, demeaning, AIC selection, candidate-order limits, zero-order behavior, missing/infinite-value rejection and constant-series restrictions. Corrected the option interpretation: `varMethod` is used in the Burg branch, not Yule–Walker as the public option description says.
- Updated the English guide to explain lagged self-prediction, stationarity, trend/seasonality, the limits of AIC selection and the distinction between AR and ARIMA.


## 2026-12-20 — Step 50: local and kernel smoothing statistical review

- Reviewed all four method implementations: `loess`, `lowess`, `ksmooth` and `supsmu`.
- Verified local polynomial versus robust local linear versus Nadaraya–Watson versus running-line objectives, key defaults and tuning parameters, multi-predictor normalization, kernel evaluation behavior, boundary sensitivity, missingness rules, periodicity/weights and tied-x cross-validation behavior.
- Updated the English explanation to distinguish these methods and to avoid treating smooth curves as inferential or causal evidence.


## 2026-12-20 — Step 51: time-series forecasting statistical review

- Reviewed all 21 exports in the forecasting concept against the implementation modules for dispatch, simple methods, ETS, ARIMA, automatic ARIMA, STL and Holt–Winters.
- Verified the raw-series dispatch rules, horizon/level defaults, method families, ETS model selection and positive-data restrictions, autoArima tests/search/approximation, Box–Cox and xreg handling, STL reseasonalization/missing-value interpolation, and regression-with-seasonal-dummies behavior.
- Revised the English guidance to put simple benchmarks first, distinguish method objectives and interval constructions, and require forward-only evaluation rather than random cross-validation. Documented method-specific cycle/sample-size limits.


## 2026-12-20 — Step 52: time-series outlier-cleaning statistical review

- Reviewed the detector's full sequence: initial interpolation for smoothing, robust MSTL seasonal-strength check, seasonal adjustment when strength >= 0.6, super-smoother residuals, 3×IQR fences, repeated passes and interpolation of flagged observations.
- Verified the distinct return contracts of `tsoutliers` (zero-based indices and replacement values) and `tsclean` (new series; remaining missing values interpolated by default but retained with `replaceMissing=false`).
- Updated beginner guidance to preserve raw data and replacement provenance, and to distinguish statistical unusualness from data error or causal explanation.


## 2026-12-20 — Step 53: structural time-series and Kalman statistical review

- Reviewed the structural equations and implementation for local level, local linear trend and basic structural seasonal models, including maximum-likelihood estimation of disturbance variances and input restrictions.
- Reviewed Kalman filtering, fixed-interval smoothing and forecast propagation, including missing-observation handling, initialization modes, model-dimension requirements and the variance scale returned for fitted models.
- Rewrote the English guide to distinguish filtered, smoothed and forecast states, explain variance components and avoid causal interpretation of latent states. This completes the first-pass statistical review of all 168 concepts.


## 2026-12-20 — Step 54: English freeze and Japanese translation batch 1

- Completed the first-pass statistical review of all 168 concepts and validated the English locale against concept IDs and required text fields. The cross-reference pass found no duplicate IDs, broken related IDs or unknown exports.
- Began Stage 5 with Japanese, preserving concept IDs, field semantics, formulas, option names and export names. Translated the first five entries (independent t-test, paired t-test, contingency-table association, Kaplan–Meier, and two-group mean power/sample size).
- Added a Japanese terminology guide for recurring statistical terms. The Japanese file is a work-in-progress batch and is not yet at full 168-entry parity.


## 2026-12-20 — Step 55: Japanese translation batch 2

- Translated five additional concepts, preserving the English distinctions between test target, estimator convention, degrees of freedom, and plotting parameters.
- Added consistent Japanese terms for one-sample t-test, goodness of fit, location/spread, skewness/kurtosis, ECDF, kernel density and IQR/MAD.
- Checked IDs and all required locale fields for this batch; Japanese locale currently contains 10 of 168 entries.


## 2026-12-20 — Step 56: Japanese translation batch 3

- Translated five concepts covering categorical summaries, exploratory outliers, correlation, partial correlation and ordinal association.
- Preserved distinctions among Pearson linear correlation, rank correlation, latent bivariate-normal correlations and Goodman–Kruskal gamma, including their assumptions and output limitations.
- Added the corresponding Japanese terminology. Japanese locale currently contains 15 of 168 entries.


## 2026-12-20 — Step 57: Japanese translation batch 4

- Translated five rank-based group-comparison concepts, preserving the distinction between distributional nulls, location-shift interpretations, relative effects and blocked/repeated designs.
- Preserved exact-method, tie-handling, Hodges–Lehmann, Pratt and multiplicity caveats, and added consistent Japanese terms.
- Japanese locale currently contains 20 of 168 entries.


## 2026-12-20 — Step 58: Japanese translation batch 5

- Translated five concepts spanning ordered rank trends, blocked ordered trends, variance homogeneity, two-sample scale and single-outlier testing.
- Preserved the differences between stochastic-order alternatives and effect-size estimation, normality requirements, scale-ratio limitations and the single-outlier testing scope.
- Added Japanese terms and checked required fields/IDs. Japanese locale currently contains 25 of 168 entries.


## 2026-12-20 — Step 59: Japanese translation batch 6

- Translated five concepts covering normality, distribution equality, one-sample proportions, independent proportions and paired categorical outcomes.
- Preserved distinctions among parameter-estimated normality tests and ordinary KS calibration, exact binomial versus chi-square/Wilson inference, and symmetry versus marginal homogeneity.
- Added consistent Japanese terminology. Japanese locale currently contains 30 of 168 entries.


## 2026-12-20 — Step 60: Japanese translation batch 7

- Translated five concepts covering proportion trends, Poisson event rates, multiplicity, all-pairs group means and treatment-versus-control comparisons.
- Preserved the distinction between a one-degree-of-freedom trend and omnibus group differences, exact rate inference and regression alternatives, FWER and FDR, and pooled-variance versus unequal-variance post-hoc methods.
- Added Japanese terminology. Japanese locale currently contains 35 of 168 entries.


## 2026-12-20 — Step 61: Japanese translation batch 8

- Translated five concepts covering adjusted p-values and equivalence testing across general, mean, rank and proportion estimands.
- Preserved the distinction between equivalence and non-inferiority, TOST and MET, one-sided tests and dual intervals, and the design-specific assumptions of mean/rank/proportion procedures.
- Added Japanese terminology. Japanese locale currently contains 40 of 168 entries.


## 2026-12-20 — Step 62: Japanese translation batch 9

- Translated five concepts covering sphericity and standardized effects across mean differences, ANOVA terms and categorical proportions.
- Preserved the distinction between sphericity and compound symmetry, pooled versus paired standardizers, partial versus non-partial ANOVA effects, and h/w probability-table effects.
- Added Japanese terms for sphericity and effect-size notation. Japanese locale currently contains 45 of 168 entries.


## 2026-12-20 — Step 63: Japanese translation batch 10

- Translated five concepts spanning risk/odds measures, binary diagnostic accuracy, time-dependent ROC, linear regression and ANOVA.
- Preserved case-control prevalence caveats, PPV/NPV prevalence dependence, competing-risk control definitions, regression interpretation and sums-of-squares distinctions.
- Added Japanese terminology. Japanese locale currently contains 50 of 168 entries.


## 2026-12-20 — Step 64: Japanese translation batch 11

- Translated five concepts covering repeated-measures ANOVA, estimated marginal means/contrasts, GLMs, logistic regression and Poisson regression.
- Preserved subject alignment and sphericity requirements, reference-grid estimands, link-scale interpretation, binomial event coding, offsets and Poisson overdispersion caveats.
- Added Japanese terminology. Japanese locale currently contains 55 of 168 entries.


## 2026-12-20 — Step 65: Japanese translation batch 12

- Translated five concepts covering quasi-likelihood count models, positive continuous Gamma outcomes, negative-binomial overdispersion, cumulative-link ordinal regression and linear mixed effects.
- Preserved the implementation-specific Gamma default inverse link, negative-binomial theta behavior, ordinal proportional-odds and level-order requirements, and REML/ML distinction.
- Added Japanese terminology. Japanese locale currently contains 60 of 168 entries.


## 2026-12-20 — Step 66: Japanese translation batch 13

- Translated five concepts covering GLMMs, ordinal mixed models, GEE, weighted GLM and multinomial regression.
- Preserved conditional versus marginal estimands, quadrature restrictions, cumulative threshold interpretation, survey-design scope limits, HC0 finite-sample scaling and baseline-category coding.
- Added Japanese terminology. Japanese locale currently contains 65 of 168 entries.


## 2026-12-20 — Step 67: Japanese translation batch 14

- Translated five regression concepts covering beta proportions, censored outcomes, conditional quantiles, robust M/MM estimation and nonlinear least squares.
- Preserved strict (0,1) beta-response support, censoring-versus-truncation distinction, quantile estimands, leverage limitations, robust psi options and nonlinear optimizer/starting-value requirements.
- Added Japanese terminology. Japanese locale currently contains 70 of 168 entries.


## 2026-12-20 — Step 68: Japanese translation batch 15

- Translated five concepts covering glmnet regularization, log-linear models, Bradley–Terry contests, custom MLE and free1way shift models.
- Preserved cross-validation leakage and penalty caveats, structural versus sampling zeros, reference ability identification, likelihood/Hessian limitations and exact-permutation restrictions.
- Added Japanese terminology. Japanese locale currently contains 75 of 168 entries.


## 2026-12-20 — Step 69: Japanese translation batch 16

- Translated five concepts covering projection pursuit, resistant bivariate lines, median polish, weighted log-rank tests and Cox regression.
- Preserved predictive versus causal interpretation, median-based robustness, censoring assumptions, proportional-hazards meaning, robust variance behavior and competing-risk estimands.
- Added Japanese terminology. Japanese locale currently contains 80 of 168 entries.


## 2026-12-20 — Step 70: Japanese translation batch 17

- Translated five concepts covering time-dependent Cox, Cox frailty, competing risks/Fine–Gray, Gray's test and parametric survival regression.
- Preserved the distinction between time-varying covariates and coefficients, conditional versus marginal risk, cumulative incidence versus cause-specific hazards, and AFT time ratios versus Cox hazard ratios.
- Added Japanese terminology. Japanese locale currently contains 85 of 168 entries.


## 2026-12-20 — Step 71: Japanese translation batch 18

- Translated five concepts covering restricted mean survival time, Schoenfeld-residual PH diagnostics and core meta-analysis workflows.
- Preserved RMST horizon estimands, the scope of PH diagnostics, yi/vi study-level inputs and transformation scales, tau-squared/prediction intervals, and ecological-fallacy limitations of study-level meta-regression.
- Added Japanese terminology. Japanese locale currently contains 90 of 168 entries.


## 2026-12-20 — Step 72: Japanese translation batch 19

- Translated five concepts covering dependent-effect meta-analysis, multivariate covariance, treatment networks, rare binary events and small-study effects.
- Preserved sampling-error versus true-effect covariance, transitivity/consistency, multi-arm correlation, Mantel–Haenszel/Peto common-effect limits, GLMM corrections, and the non-diagnostic nature of funnel asymmetry.
- Added Japanese terminology. Japanese locale currently contains 95 of 168 entries.


## 2026-12-20 — Step 73: Japanese translation batch 20

- Translated five concepts covering influence/sensitivity diagnostics, heterogeneity, robust meta-analysis inference, continuous-method agreement and categorical-rater agreement.
- Preserved common-effect defaults for leave-one-out/cumulative analyses, Q/tau²/I² versus prediction intervals, cluster-count requirements, repeated-measure dependence and kappa/Kendall-W distinctions.
- Added Japanese terminology. Japanese locale currently contains 100 of 168 entries.


## 2026-12-20 — Step 74: Japanese translation batch 21

- Translated five concepts covering quantitative reliability, internal consistency, measurement-method regression, diagnostic ROC and matching.
- Preserved ICC model/target distinctions, alpha/omega assumptions, error-variance-ratio conventions, ROC class/direction/partial-AUC definitions, and the design-versus-effect-estimation distinction in matching.
- Added Japanese terminology. Japanese locale currently contains 105 of 168 entries.


## 2026-12-20 — Step 75: Japanese translation batch 22

- Translated five concepts covering causal weighting/mediation, conditional interaction slopes, PCA and Mahalanobis distance.
- Preserved weighting estimands and overlap assumptions, mediation identification assumptions, data-row alignment for probing, covariance-versus-correlation PCA and squared-distance semantics.
- Added Japanese terminology. Japanese locale currently contains 110 of 168 entries.


## 2026-12-20 — Step 76: Japanese translation batch 23

- Translated five concepts covering hierarchical/k-means/one-dimensional clustering, classical/non-metric/Sammon MDS, factor analysis, LDA and naive Bayes.
- Preserved Euclidean/scale assumptions, MDS stress and orientation caveats, factor-analysis versus PCA distinction, common-covariance LDA, and naive Bayes conditional-independence limitations.
- Added Japanese terminology. Japanese locale currently contains 115 of 168 entries.


## 2026-12-20 — Step 77: Japanese translation batch 24

- Translated five concepts covering canonical correlation, categorical correspondence maps, MANOVA, Shewhart control charts and cumulative-sum/EWMA monitoring.
- Preserved paired variable-block requirements, MCA inertia distinctions, sequential Type I MANOVA, chart-specific data assumptions and OC-beta versus average-run-length limitations.
- Added Japanese terminology. Japanese locale currently contains 120 of 168 entries.


## 2026-12-20 — Step 78: Japanese translation batch 25

- Translated five concepts covering multivariate control charts, count overdispersion, Pareto prioritization, capability indices and known-population-SD z tests.
- Preserved Phase-I/II limit distinctions, one-sided overdispersion, Pareto frequency-versus-impact caveats, stability-before-capability requirements, and known-SD versus estimated-SD test selection.
- Added Japanese terminology. Japanese locale currently contains 125 of 168 entries.


## 2026-12-20 — Step 79: Japanese translation batch 26

- Translated five concepts covering design-specific trial planning, classical power/sample-size methods, local/kernel smoothers, splines and forecasting.
- Preserved output-unit conventions, effect-size scales, solve-for-one-unknown behavior, smoother-specific defaults, spline interpolation versus denoising, temporal validation and forecast interval caveats.
- Added Japanese terminology. Japanese locale currently contains 130 of 168 entries.


## 2026-12-20 — Step 80: Japanese translation batch 27

- Translated five concepts covering ACF/PACF/CCF and white-noise tests, AR models, decomposition, interpolation and outlier cleaning.
- Preserved lag conventions and fitdf, AR-versus-ARIMA scope, decomposition cycle requirements, deterministic interpolation limitations, and the distinction between outlier flags and a cleaned series.
- Added Japanese terminology. Japanese locale currently contains 135 of 168 entries.


## 2026-12-20 — Step 81: Japanese translation batch 28

- Translated five concepts covering ordered dose-versus-control inference and time-series stationarity, long-run relations, frequency-domain structure and nonlinear dependence.
- Preserved parametric versus rank-based dose procedures, opposite unit-root/stationarity nulls, cointegration table bounds, cumulative-periodogram reference-band interpretation and randomized White-test reproducibility.
- Added Japanese terminology. Japanese locale currently contains 140 of 168 entries.


## 2026-12-20 — Step 82: Japanese translation batch 29

- Translated five concepts covering binary-sequence randomness, independent/blocked rank post-hoc procedures, pairwise Wilcoxon and multiclass ROC.
- Preserved conditional-on-counts runs-test assumptions, method-specific post-hoc references/tie corrections, paired versus independent inference, and Hand–Till pairwise AUC rather than one-versus-rest interpretation.
- Added Japanese terminology. Japanese locale currently contains 145 of 168 entries.


## 2026-12-20 — Step 83: Japanese translation batch 30

- Translated five study-planning concepts covering estimation precision, survival/event counts, paired binary outcomes and sequential/Phase II designs.
- Preserved sample-size versus power distinctions, finite-population formulas, event-versus-participant units, discordant-pair dependence, exact search behavior and prespecified sequential boundaries.
- Added Japanese terminology. Japanese locale currently contains 150 of 168 entries.


## 2026-12-20 — Step 84: Japanese translation batch 31

- Translated five concepts covering Croston-family intermittent demand, forecast evaluation/DM testing and meta-analysis of binary, continuous and correlation outcomes.
- Preserved Croston/SBA/SBJ formulas and implementation convention, out-of-sample validation, measure-specific zero-cell inclusion, MD/SMD/ROM estimands and Fisher-z/COR variance differences.
- Added Japanese terminology. Japanese locale currently contains 155 of 168 entries.


## 2026-12-20 — Step 85: Japanese translation batch 32

- Translated five concepts covering comparative and single-group meta-analysis of rates/proportions/means plus structural state-space models.
- Preserved person-time versus participant denominators, transformation-specific zero corrections, single-group versus comparative estimands, filtering versus smoothing and Kalman forecast variance scaling.
- Added Japanese terminology. Japanese locale currently contains 160 of 168 entries.


## 2026-12-20 — Step 86: Japanese translation batch 33

- Translated five concepts covering logistic-GLMM proportion synthesis, coefficient-product and moderated mediation, isotonic regression and running-median smoothing.
- Preserved logit-scale heterogeneity, Sobel/Monte Carlo uncertainty, causal-identification limits, monotonicity as a constraint rather than a test, and runmed's nonstandard default missing-value handling.
- Added Japanese terminology. Japanese locale currently contains 165 of 168 entries.


## 2026-12-20 — Step 87: Japanese translation batch 34

- Completed the final three Japanese concept entries: independent rank-based many-to-one, blocked Friedman–Nemenyi many-to-one and pairwise t tests.
- Preserved control-group ordering conventions, simultaneous probability adjustments, complete-block requirements and paired versus pooled-variance inference.
- Japanese locale now contains all 168 concept IDs. A separate parity/schema/quality validation pass remains before declaring the Japanese locale complete.


## 2026-12-20 — Step 88: Japanese locale validation

- Checked concept/English/Japanese ID parity: 168 unique IDs in each; no missing or extra Japanese entries.
- Checked required fields, non-empty content arrays and exact entry-key parity with English for all 168 Japanese entries.
- Deduplicated the glossary by case-insensitive English headword, retaining the first established Japanese equivalent. The glossary had 307 rows and 292 unique headwords after cleanup.
- Structural validation passed. A further editorial/statistical review remains appropriate; this pass does not claim independent subject-matter certification of every translated sentence.


## 2026-12-20 — Step 89: Simplified Chinese translation batch 1

- Created locale zh-CN and translated the first 10 concepts from the English source.
- Kept stable IDs and exact locale field structure; preserved statistical symbols, export/option names, group order, censoring and estimator conventions.
- Chinese terminology glossary and full-locale validation will be completed in subsequent batches.


## 2026-12-20 — Step 90: Simplified Chinese translation batch 2

- Translated concepts 11–20 from the English source into zh-CN.
- Preserved frequency denominators, outlier flag interpretation, correlation method assumptions, latent ordinal models, relative-effect direction, exact/tie handling and complete-block design requirements.
- Chinese locale now contains 20 of 168 entries.


## 2026-12-20 — Step 91: Simplified Chinese translation batch 3

- Translated concepts 21–30 into zh-CN.
- Preserved ordered alternative direction, complete-block requirements, variance-test assumptions, Grubbs single-endpoint scope, normality test null/calibration differences, KS parameter-estimation limits and paired-proportion design distinctions.
- Chinese locale now contains 30 of 168 entries.


## 2026-12-20 — Step 92: Simplified Chinese translation batch 4

- Translated concepts 31–40 into zh-CN.
- Preserved ordered proportion trend, exact Poisson rate interpretation, FWER/FDR distinctions, pairwise versus shared-control comparison, and equivalence/minimal-effect null structures across means, ranks and proportions.
- Chinese locale now contains 40 of 168 entries.


## 2026-12-20 — Step 93: Simplified Chinese translation batch 5

- Translated concepts 41–50 into zh-CN.
- Preserved Mauchly contrast-space defaults, partial/non-partial ANOVA effect sizes, risk versus odds estimands, target-prevalence predictive values, competing-risk timeROC control definitions, regression reference levels and ANOVA sums-of-squares types.
- Chinese locale now contains 50 of 168 entries.


## 2026-12-20 — Step 94: Simplified Chinese translation batch 6

- Translated concepts 51–60 into zh-CN.
- Preserved repeated-measures completeness and sphericity, EMM averaging weights, GLM family/link assumptions, count dispersion and exposure offsets, Gamma link default, negative-binomial theta behavior, ordinal response ordering and mixed-model inference distinctions.
- Chinese locale now contains 60 of 168 entries.


## 2026-12-20 — Step 95: Simplified Chinese translation batch 7

- Translated concepts 61–70 into zh-CN.
- Preserved GLMM conditional effects, cumulative-link thresholds and prediction modes, GEE estimands, weighted-GLM HC0 correction, multinomial reference category, beta response boundaries, Tobit censoring, quantile estimands, robust psi restrictions and nonlinear optimizer/bounds behavior.
- Chinese locale now contains 70 of 168 entries.


## 2026-12-20 — Step 96: Simplified Chinese translation batch 8

- Translated concepts 71–80 into zh-CN.
- Preserved regularization and fold leakage, log-linear zero semantics, Bradley–Terry reference ability, optimizer/Hessian caveats, free1way exact-permutation restrictions, projection-pursuit numerical scope, median-polish missingness and Cox cause-specific/robust-variance distinctions.
- Chinese locale now contains 80 of 168 entries.


## 2026-12-20 — Step 97: Simplified Chinese translation batch 9

- Translated concepts 81–90 into zh-CN.
- Preserved time-dependent covariate versus coefficient distinctions, frailty conditional estimands, competing-risk CIF/Fine–Gray interpretation, RMST horizon, Schoenfeld diagnostics, effect-scale harmonization, tau-squared and meta-regression ecological caveats.
- Chinese locale now contains 90 of 168 entries.


## 2026-12-20 — Step 98: Simplified Chinese translation batch 10

- Translated concepts 91–100 into zh-CN.
- Preserved multilevel dependence, network assumptions, sparse binary event estimands, small-study-effect limitations, influence versus quality, heterogeneity measures, robust-cluster inference and agreement analysis targets.
- Chinese locale now contains 100 of 168 entries.


## 2026-12-20 — Step 99: Simplified Chinese translation batch 11

- Translated concepts 101–110 into zh-CN.
- Preserved ICC model labels, alpha limitations, Deming error-ratio assumptions, ROC discrimination versus calibration, propensity-score overlap/estimands, mediation identification, interaction conditional effects and covariance-adjusted multivariate distance.
- Chinese locale now contains 110 of 168 entries.


## 2026-12-20 — Step 100: Simplified Chinese translation batch 12

- Translated concepts 111–120 into zh-CN.
- Preserved distance/scale dependence, MDS coordinate indeterminacy, factor/PCA distinction, LDA covariance assumptions, canonical variable sign convention, MCA inertia variants, sequential Type I MANOVA and Shewhart/CUSUM implementation-specific limits.
- Chinese locale now contains 120 of 168 entries.


## 2026-12-20 — Step 101: Simplified Chinese translation batch 13

- Translated concepts 121–130 into zh-CN.
- Preserved multivariate chart limit distributions, binomial/Poisson variance formulas, capability versus specification limits, known population-SD requirement, sample-size output conventions, smoother-specific defaults and forecast horizon/interval caveats.
- Chinese locale now contains 130 of 168 entries.


## 2026-12-20 — Step 102: Simplified Chinese translation batch 14

- Translated concepts 131–135 into zh-CN, covering autocorrelation/cross-correlation, autoregressive models, time-series decomposition, missing-value interpolation and outlier detection/cleaning.
- Preserved lag conventions and white-noise nulls, AR versus ARIMA scope and stability cautions, method-specific seasonal-cycle requirements, deterministic interpolation limitations, and the distinction between flagged positions and a cleaned series.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 135 Chinese IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Chinese locale now contains 135 of 168 entries.


## 2026-12-20 — Step 103: Simplified Chinese translation batch 15

- Translated concepts 136–140 into zh-CN, covering dose-versus-control trend tests, unit-root/stationarity tests, cointegration, spectral analysis and time-series nonlinearity tests.
- Preserved parametric versus rank-based dose procedures and their implementation-specific defaults, opposite unit-root/stationarity nulls, residual-based cointegration scope, spectral reference-band interpretation, and randomized-test reproducibility.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 140 Chinese IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Chinese locale now contains 140 of 168 entries.


## 2026-12-20 — Step 104: Simplified Chinese translation batch 16

- Translated concepts 141–145 into zh-CN, covering binary-sequence runs tests, independent-group rank post-hoc comparisons, blocked Friedman post-hoc comparisons, pairwise Wilcoxon tests and multiclass ROC analysis.
- Preserved the runs-test conditional null and approximation limits, method-specific post-hoc statistics/tie corrections, complete-block design requirements, paired alignment and Pratt zero convention, and Hand–Till pairwise AUC rather than one-versus-rest interpretation.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 145 Chinese IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Chinese locale now contains 145 of 168 entries.


## 2026-12-20 — Step 105: Simplified Chinese translation batch 17

- Translated concepts 146–150 into zh-CN, covering precision-based sample size for means/proportions, survival/event-rate planning, paired-binary planning, and phase-II/group-sequential designs.
- Preserved precision versus power, true versus apparent prevalence and imperfect-test correction, participants versus events and implementation-specific output conventions, discordant-pair dependence, and prespecified sequential boundaries/tie behavior.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 150 Chinese IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Chinese locale now contains 150 of 168 entries.


## 2026-12-20 — Step 106: Simplified Chinese translation batch 18

- Translated concepts 151–155 into zh-CN, covering intermittent-demand forecasting, forecast evaluation, and meta-analysis of binary, continuous and correlation outcomes.
- Preserved Croston/SBA/SBJ forecast conventions, out-of-sample and rolling-origin validation, zero-event inclusion differences by effect measure, MD/SMD/ROM estimands, and Fisher-z versus direct-correlation variance requirements.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 155 Chinese IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Chinese locale now contains 155 of 168 entries.


## 2026-12-20 — Step 107: Simplified Chinese translation batch 19

- Translated concepts 156–160 into zh-CN, covering comparative incidence-rate and single-proportion meta-analysis, structural state-space/Kalman models, single-group mean synthesis and single-group incidence-rate synthesis.
- Preserved person-time denominators, transformation-specific zero-event corrections, inverse-variance versus GLMM implementation distinctions, filtering versus smoothing versus forecasting, and model-specific null-effect and variance conventions.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 160 Chinese IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Chinese locale now contains 160 of 168 entries.


## 2026-12-20 — Step 108: Simplified Chinese translation batch 20

- Translated concepts 161–165 into zh-CN, covering logistic-GLMM single-proportion synthesis, product-of-coefficients mediation, moderated mediation, isotonic regression and running-median smoothing.
- Preserved logit-scale heterogeneity and GLMM scope, causal-identification limitations, moderator-value/index conventions, monotonicity as a constraint rather than a test, and runmed's nonstandard default missing-value handling.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 165 Chinese IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Chinese locale now contains 165 of 168 entries.


## 2026-12-20 — Step 109: complete Simplified Chinese locale and parity validation

- Completed the final three zh-CN entries: independent rank-based many-to-one, blocked Friedman–Nemenyi many-to-one and pairwise t tests.
- Preserved control-group ordering, simultaneous probability adjustments, complete-block requirements, paired alignment and pooled-variance restrictions.
- Validated JSON parsing; 168 unique IDs in concepts, English and Chinese; exact ID parity across all three; exact required locale keys; and non-empty required text fields. No structural or cross-reference errors were found.
- Simplified Chinese now contains all 168 concept IDs. This is a structural and source-parity check, not independent subject-matter certification of every translated sentence.


## 2026-12-20 — Step 110: Korean translation batch 1

- Created the Korean locale and translated the first five concepts: independent and paired t tests, contingency-table association, Kaplan–Meier survival estimation, and two-group mean power/sample-size planning.
- Preserved Welch versus pooled-variance assumptions, paired-difference estimands, fixed-margin versus unconditional exact tests, censoring/risk-set definitions, and per-group versus total sample-size conventions.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all five Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 5 of 168 entries.


## 2026-12-20 — Step 111: Korean translation batch 2

- Translated concepts 6–10 into Korean, covering one-sample t testing, chi-square goodness-of-fit, location/spread summaries, distribution shape and distribution plots.
- Preserved the reference-mean estimand, goodness-of-fit versus independence distinction, software-specific summary conventions, and histogram/density/ECDF implementation behavior.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 10 Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 10 of 168 entries.


## 2026-12-20 — Step 112: Korean translation batch 3

- Translated concepts 11–15 into Korean, covering frequency/proportion tables, exploratory outlier flags, Pearson/Spearman/Kendall correlation, partial correlation and ordinal association.
- Preserved denominator interpretation, exploratory versus inferential outlier handling, pairwise-missingness effects on correlation matrices, linear adjustment scope, and latent bivariate-normal threshold assumptions for polychoric/polyserial correlation.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 15 Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 15 of 168 entries.


## 2026-12-20 — Step 113: Korean translation batch 4

- Translated concepts 16–20 into Korean, covering independent Wilcoxon rank-sum, Brunner–Munzel relative effects, paired Wilcoxon signed-rank, Kruskal–Wallis and Friedman/Quade blocked tests.
- Preserved distributional versus location-shift nulls, relative-effect direction, Pratt handling of zero differences, omnibus versus pairwise interpretation, and complete-block requirements.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 20 Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 20 of 168 entries.


## 2026-12-20 — Step 114: Korean translation batch 5

- Translated concepts 21–25 into Korean, covering independent and blocked ordered-trend tests, group-variance and two-sample scale tests, and Grubbs' single-outlier test.
- Preserved prespecified ordering, complete-block design requirements, Levene/Fligner/Bartlett distribution assumptions, scale versus location estimands, and the single-extreme-observation normality scope of Grubbs' test.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 25 Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 25 of 168 entries.


## 2026-12-20 — Step 115: Korean translation batch 6

- Translated concepts 26–30 into Korean, covering normality tests, one-/two-sample distribution equality, one-sample and independent proportion tests, and paired categorical outcomes.
- Preserved parameter-estimation calibration for normality/KS procedures, exact versus asymptotic inference, denominator requirements, omnibus versus pairwise comparisons, and symmetry versus marginal-homogeneity null hypotheses.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 30 Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 30 of 168 entries.


## 2026-12-20 — Step 116: Korean translation batch 7

- Translated concepts 31–35 into Korean, covering proportion-trend tests, exact Poisson rate tests, multiplicity control, parametric all-pairs comparisons and Dunnett many-to-one comparisons.
- Preserved prespecified numeric trend scores, exposure denominators, family-wise error versus false-discovery-rate targets, variance-specific post-hoc procedures, and shared-control contrast direction/default conventions.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 35 Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 35 of 168 entries.


## 2026-12-20 — Step 117: Korean translation batch 8

- Translated concepts 36–40 into Korean, covering generic p-value adjustment, the equivalence/MET framework, mean TOST, rank-based TOST and independent-proportion equivalence.
- Preserved family-wise versus false-discovery-rate targets, EQU versus MET null directions, dual 1−2α intervals, estimand-specific assumptions, and the distinction between equivalence and non-inferiority.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 40 Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 40 of 168 entries.


## 2026-12-20 — Step 118: Korean translation batch 9

- Translated concepts 41–45 into Korean, covering Mauchly's sphericity test and standardized effect-size concepts for general effects, means, ANOVA terms and proportions/categorical tables.
- Preserved the conventional repeated-measures contrast-space specification, sphericity versus compound-symmetry distinction, partial/non-partial ANOVA denominators, design-specific d/g standardizers, and probability normalization requirements for categorical w measures.
- Checked JSON parsing, unique IDs, exact locale field keys, non-empty required text, and that all 45 Korean IDs belong to the 168-entry English source. No structural or cross-reference errors were found.
- Korean locale now contains 45 of 168 entries.


## 2026-12-20 — Step 119: Korean translation batch 10

- Translated concepts 46–50 into Korean: risk differences/ratios/odds ratios, binary diagnostic-test accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA.
- Preserved the distinction between probability, risk and odds; the case-control sampling limitation; diagnostic-table orientation and prevalence dependence; cumulative/dynamic case-control definitions and competing-risk control definitions; censoring-weight and iid restrictions; and regression/ANOVA coefficient, contrast and sums-of-squares interpretation.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 50 of 168 entries; no structural errors were found.
- Next: translate concepts 51–55, covering repeated-measures ANOVA, estimated marginal means/contrasts, the GLM framework, logistic regression and Poisson regression.


## 2026-12-20 — Step 120: Korean translation batch 11

- Translated concepts 51–55 into Korean: repeated-measures/mixed-design ANOVA, estimated marginal means and contrasts, generalized linear models, logistic regression and Poisson regression.
- Preserved subject-level dependence and sphericity, incomplete-cell handling and factor ordering; reference-grid estimands and averaging weights; link-scale versus response-scale interpretation; binomial event coding and separation; and Poisson exposure offsets/overdispersion.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 55 of 168 entries; no structural errors were found.
- Next: translate concepts 56–60, covering quasi-Poisson, Gamma, negative-binomial and ordinal regression, and linear mixed-effects models.


## 2026-12-20 — Step 121: Korean translation batch 12

- Translated concepts 56–60 into Korean: quasi-Poisson, Gamma, negative-binomial, ordinal and linear mixed-effects regression.
- Preserved quasi-likelihood limits and dispersion interpretation; positive-continuous Gamma response and inverse-link default; negative-binomial theta estimation and Poisson limit; ordered-factor/proportional-odds assumptions; and mixed-model grouping, REML/ML distinction, singular fits and absence of default coefficient p-values.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 60 of 168 entries; no structural errors were found.
- Next: translate concepts 61–65, covering generalized mixed models, ordinal mixed models, GEE, weighted GLM and multinomial regression.


## 2026-12-20 — Step 122: Korean translation batch 13

- Translated concepts 61–65 into Korean: generalized linear mixed models, cumulative-link mixed models, GEE, weighted GLM with sandwich standard errors, and multinomial logistic regression.
- Preserved conditional versus population-average estimands; Laplace/adaptive quadrature limits and unsupported GLMM families; ordinal thresholds, proportional odds and conditional/population predictions; GEE cluster-count and sandwich limitations; the simple ids = ~1 weighted-GLM design with HC0 × n/(n−1) and t(n−p) inference; and multinomial reference-category/penalty behavior.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 65 of 168 entries; no structural errors were found.
- Next: translate concepts 66–70, covering Tobit, quantile regression, robust regression, nonlinear least squares and penalized regression.


## 2026-12-20 — Step 123: Korean translation batch 14

- Translated concepts 66–70 into Korean: beta regression, Tobit regression, quantile regression, robust M/MM regression and nonlinear least-squares regression.
- Preserved strict beta-response boundaries and mean/precision links; Tobit censoring versus truncation and latent-error distributions; conditional quantile versus mean estimands; M/MM psi, leverage and option restrictions; and nonlinear parameter starts, identifiability, optimizer/bounds and weight behavior.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 70 of 168 entries; no structural errors were found.
- Next: translate concepts 71–75, covering penalized regression, log-linear models, Bradley–Terry models, custom maximum-likelihood models and free1way.


## 2026-12-20 — Step 124: Korean translation batch 15

- Translated concepts 71–75 into Korean: penalized glmnet regression, log-linear contingency-table models, Bradley–Terry paired comparisons, custom maximum-likelihood estimation and free1way.
- Preserved family/response constraints and elastic-net lambda/fold behavior; structural versus sampling zeros and hierarchical margins; relative ability identification and unsupported ties; numerical-Hessian/profile-likelihood limitations; and free1way's link-specific rank-test equivalence, exact-permutation restrictions and random-stream behavior.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 75 of 168 entries; no structural errors were found.
- Next: translate concepts 76–80, covering projection-pursuit regression, Tukey's resistant line, median polish, Kaplan–Meier survival estimation and log-rank tests.


## 2026-12-20 — Step 125: Korean translation batch 16

- Translated concepts 76–80 into Korean: projection-pursuit regression, Tukey's resistant line, median polish, log-rank/weighted log-rank tests and Cox proportional-hazards regression.
- Preserved projection/smoother and R-compatibility limitations; paired-data, iteration and missing/infinite-value behavior for the resistant line; additive median decomposition and missing-cell handling; G-rho event-time weighting; and Cox hazard-ratio, Efron ties, robustSe versus model-based se, and cause-specific competing-event interpretation.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 80 of 168 entries; no structural errors were found.
- Next: translate concepts 81–85, covering Cox time-varying effects, frailty/mixed survival models, competing-risk cumulative incidence, Fine–Gray regression and Gray's test.


## 2026-12-20 — Step 126: Korean translation batch 17

- Translated concepts 81–85 into Korean: time-dependent Cox models, Cox frailty/mixed-effects models, competing-risk cumulative incidence and Fine–Gray regression, Gray's test, and parametric survival regression.
- Preserved start/stop risk-set boundaries and future-information bias; conditional frailty effects and coxme sparse/exact approximation; Aalen–Johansen versus Fine–Gray estimands and censoring weights; Gray-test-only strata/rho behavior; and Weibull/AFT defaults, censoring types and unsupported counting-process data.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 85 of 168 entries; no structural errors were found.
- Next: translate concepts 86–90, covering RMST, proportional-hazards diagnostics, meta-analysis effect-scale harmonization, conventional pairwise meta-analysis and multilevel meta-analysis.


## 2026-12-20 — Step 127: Korean translation batch 18

- Translated concepts 86–90 into Korean: restricted mean survival time, proportional-hazards diagnostics, meta-analysis effect-size calculation, equal/fixed- and random-effects meta-analysis, and meta-regression/subgroup analysis.
- Preserved common tau-horizon and arm-coding requirements; Grambsch–Therneau score-test scope and lack of robust-variance use; study-level yi/vi versus pooled estimates, supported effect scales and continuity-correction behavior; mean-effect versus prediction intervals and tau-squared estimator differences; and study-level ecological interpretation, moderator alignment and omission rules.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 90 of 168 entries; no structural errors were found.
- Next: translate concepts 91–95, covering multilevel/multivariate meta-analysis, network meta-analysis, sparse binary meta-analysis, small-study effects and meta-analysis influence/quality assessment.


## 2026-12-20 — Step 128: Korean translation batch 19

- Translated concepts 91–95 into Korean: three-level/multilevel meta-analysis, multivariate meta-analysis, network meta-analysis, sparse binary-outcome meta-analysis, and funnel-plot/small-study-effect assessment.
- Preserved nested effect dependence versus sampling covariance; V positive-definiteness and true-effect covariance distinctions; network connectedness, transitivity/consistency, multi-arm covariance, tau² and additive component assumptions; common-effect versus GLMM sparse-event estimands and runtime correction defaults; and the exploratory/non-causal interpretation and minimum-study requirements of asymmetry diagnostics.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 95 of 168 entries; no structural errors were found.
- Next: translate concepts 96–100, covering meta-analysis influence diagnostics, heterogeneity measures, intraclass correlation, Cronbach's alpha and inter-rater reliability.


## 2026-12-20 — Step 129: Korean translation batch 20

- Translated concepts 96–100 into Korean: meta-analysis influence/sensitivity diagnostics, heterogeneity measures, robust variance estimation for dependent meta-analytic effects, Bland–Altman agreement analysis, and categorical-rater agreement.
- Preserved common-effect defaults and cumulative study ordering; Q/tau²/I² and prediction versus heterogeneity intervals; CR1/CR2 cluster-count and adjustment behavior; paired-difference direction, repeated-measures and regression-variant interval limits; and kappa versus Kendall's W, category ordering, weighting and exact-mode distinctions.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 100 of 168 entries; no structural errors were found.
- Next: translate concepts 101–105, covering intraclass correlation, Cronbach's alpha, Deming regression, ROC/AUC analysis and propensity-score methods.


## 2026-12-20 — Step 130: Korean translation batch 21

- Translated concepts 101–105 into Korean: intraclass correlation, internal consistency (alpha/omega), measurement-method comparison regression, ROC/AUC analysis and nearest-neighbour matching.
- Preserved ICC model/type/unit and missing-data distinctions; alpha versus factor-based omega and default factor settings; Deming error-variance ratio and method-specific interval behavior; ROC case/control ordering, direction, partial-AUC specificity scale, DeLong/bootstrap and smoothing limitations; and ATT/ATC/ATE estimands, no-replacement matching and random tie handling.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 105 of 168 entries; no structural errors were found.
- Next: translate concepts 106–110, covering propensity-score weighting, mediation, interaction/effect modification, multivariate distance and multidimensional scaling.


## 2026-12-20 — Step 131: Korean translation batch 22

- Translated concepts 106–110 into Korean: propensity-score/balancing weights, causal mediation, simple-slopes/Johnson–Neyman interaction probing, principal components analysis and Mahalanobis distance.
- Preserved ATE/ATT/ATC/ATO target populations and method-specific support; mediation identification assumptions and current model restrictions; conditional-slope covariance, data-row alignment and t/z reference differences; covariance versus correlation PCA, divisor-n convention and orthogonal/oblique rotation; and squared-distance, inverse-covariance, positive-definiteness and finite-sample calibration limitations.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 110 of 168 entries; no structural errors were found.
- Next: translate concepts 111–115, covering multidimensional scaling, factor analysis, discriminant analysis, canonical correlation and correspondence analysis.


## 2026-12-20 — Step 132: Korean translation batch 23

- Translated concepts 111–115 into Korean: cluster analysis, multidimensional scaling, maximum-likelihood factor analysis, linear discriminant analysis and naive Bayes classification.
- Preserved the distinction between hierarchical/k-means/one-dimensional ckmeans; linkage and initialization limitations; classical/non-metric/Sammon stress criteria and arbitrary map orientation; factor-model versus PCA assumptions, degrees of freedom and rotation; LDA common-covariance/prior/CV behavior; and naive Bayes conditional independence, class-specific normal/categorical likelihoods, smoothing and missing-level behavior.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 115 of 168 entries; no structural errors were found.
- Next: translate concepts 116–120, covering multivariate analysis of variance, multivariate control charts, Shewhart charts, CUSUM charts and process capability analysis.


## 2026-12-20 — Step 134: Korean translation batch 25

- Translated concepts 121–125 into Korean: Hotelling T-squared multivariate control charts, binomial/Poisson overdispersion testing, Pareto frequency charts, process capability indices and one-/two-sample z tests with known population standard deviations.
- Preserved subgroup versus individual chart input structures, Phase I/II limit formulas and variable-dependent default confidence level; overdispersion test direction, runtime type selection and count-versus-proportion contract discrepancy; Pareto missing/zero/tie behavior; Cp/Cpk/Cpm distinctions and one-sided specification handling; and known-population-SD requirements, independent-sample assumptions and one-sided interval endpoints.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 125 of 168 entries; no structural errors were found.
- Next: translate concepts 126–130, covering clinical-trial sample-size/power planning, classical power analysis, LOESS/kernel smoothing, smoothing splines and time-series forecasting.


## 2026-12-20 — Step 135: Korean translation batch 26

- Translated concepts 126–130 into Korean: clinical-trial/epidemiologic sample-size and power planning, classical power analysis, LOESS/kernel smoothing, smoothing/interpolation splines, and time-series forecasting.
- Preserved estimand/design selection and per-arm versus total sample-size conventions; epiR allocation/rounding and equality/equivalence/NIS margin sign; classical test-specific effect-size scales and solve-one-unknown restrictions; smoother-specific local span/kernel and missing-value behavior; spline flexibility versus exact interpolation; and forecast horizon, seasonality, chronological validation, ETS/ARIMA selection, exogenous-regressor and interval limitations.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 130 of 168 entries; no structural errors were found.
- Next: translate concepts 131–135, covering time-series autocorrelation diagnostics, autoregressive models, time-series decomposition, missing-value interpolation and outlier detection/cleaning.


## 2026-12-20 — Step 139: Korean translation batch 30

- Translated concepts 146–150 into Korean: precision-based sample size for means and proportions, survival sample-size/power planning, paired-binary sample size/power, and phase-II/group-sequential designs.
- Preserved absolute versus relative margin conventions and finite-population corrections; imperfect-test sensitivity/specificity and Youden adjustment; required events versus participants and function-specific survival output units; discordant-pair probabilities and exact McNemar power/search behavior; and interim-look information fractions, alpha spending, futility boundaries, Simon two-stage and randomized selection-design tie handling.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 150 of 168 entries; no structural errors were found.
- Next: translate concepts 151–155, covering intermittent-demand forecasting, forecast accuracy/cross-validation, binary-outcome meta-analysis, continuous-outcome meta-analysis and correlation meta-analysis.


## 2026-12-20 — Step 140: Korean translation batch 31

- Translated concepts 151–155 into Korean: intermittent-demand forecasting, time-series forecast evaluation, comparative binary-outcome meta-analysis, two-group continuous-outcome meta-analysis and correlation meta-analysis.
- Preserved Croston/SBA/SBJ corrections and final-observation convention; rolling-origin validation, horizon-dependent Diebold–Mariano variance behavior and benchmark scaling; binary measure-specific zero-cell inclusion and REML pooling; MD/SMD/ROM scale and zero-SD exclusion; and Fisher-z versus direct-correlation variance/boundary handling.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 155 of 168 entries; no structural errors were found.
- Next: translate concepts 156–160, covering comparative incidence-rate meta-analysis, single-proportion meta-analysis, structural state-space/Kalman methods, single-mean meta-analysis and single-incidence-rate meta-analysis.


## 2026-12-20 — Step 141: Korean translation batch 32

- Translated concepts 156–160 into Korean: comparative incidence-rate meta-analysis, single-proportion meta-analysis, structural time-series/Kalman state-space methods, single-group mean meta-analysis and single-group incidence-rate meta-analysis.
- Preserved person-time versus participant denominators and Mantel–Haenszel versus study-level continuity increments; PLOGIT versus separate GLMM behavior; filtering versus smoothing versus forecasting and StructTS initialization/variance-scale details; raw versus log mean scale and zero-SD exclusion; and single-group rate transformations, zero-count corrections and person-time validation.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 160 of 168 entries; no structural errors were found.
- Next: translate concepts 161–165, covering GLMM meta-analysis of single proportions, product-of-coefficients mediation, moderated mediation, isotonic regression and running-median/Tukey smoothing.


## 2026-12-20 — Step 142: Korean translation batch 33

- Translated concepts 161–165 into Korean: single-proportion GLMM meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression and running-median/Tukey smoothing.
- Preserved the GLMM logit random-intercept and adaptive-quadrature interpretation; a/b path coefficient roles, Sobel variance and Monte Carlo defaults; low/high moderator values and index sign convention; monotonicity as a shape constraint rather than a test; and runmed's unusual +Big_alternate missing-value default versus na.omit/fail.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 165 of 168 entries; no structural errors were found.
- Next: translate the final three concepts 166–168: rank-based many-to-one comparisons, blocked Friedman many-to-one Nemenyi comparisons, and pairwise t tests.


## 2026-12-20 — Step 143: Korean translation batch 34 (final concepts)

- Translated the final concepts 166–168 into Korean: rank-based many-to-one comparisons, Friedman many-to-one Nemenyi comparisons, and pairwise t tests.
- Preserved control-group ordering differences across Steel/Conover versus Dunn; single-step normal versus multivariate-t/Dunnett adjustment; complete unreplicated block requirements and the Nemenyi statistic; and independent versus position-matched paired t-test variance, Holm adjustment, matrix triangle and residual-degrees-of-freedom behavior.
- Checked JSON serialization, unique IDs, exact English locale field-key parity, non-empty required text and concept-ID membership. Korean locale now contains 168 of 168 entries; translation coverage is complete, pending a full cross-file validation pass.
- Next: run full locale integrity checks against concepts.json and en.json, inspect the final branch diff and verify no files outside the designated branch were changed.


## 2026-12-20 — Step 144: cross-locale integrity and branch-scope validation

- Checked concepts.json and the English, Japanese, Simplified Chinese and Korean locale files together: 168 unique concepts; 168 entries in each locale; IDs in identical order; exact field-key parity; all required strings and arrays non-empty.
- Checked that all concept related IDs resolve and every concept export name exists in the 923-entry export audit. The audit has no review_required entries and no method exports without concept mappings.
- Confirmed the locale schema supports eight codes: en, ja, zh-CN, ko, es, de, fr and pt-BR. Four locale files remain to be created and translated: es, de, fr and pt-BR.
- Compared work/beginner-guides-data with main. The branch diff contains only 16 added files under docs/beginner-guides; no files outside the designated work area are changed in the branch diff. The branch is ahead of main by 841 commits from its recorded base; this comparison is a path-scope check, not a claim that those commits are all part of the current translation work.
- This was an in-session structural/cross-file check; the repository's dependency-free validate.mjs has not yet been extended to validate all locale files or run as a local Node process.
- Next: begin Spanish (es) translation in batches, then German, French and Brazilian Portuguese; extend the repeatable validator and perform final locale-wide validation after all seven companion locales are complete.

## 2026-12-20 — Step 145: Spanish translation batch 1

- Created the Spanish locale file and translated concepts 1–5: independent two-sample t test, paired t test, contingency-table association, Kaplan–Meier survival estimation and two-group mean power/sample-size planning.
- Preserved Welch versus pooled Student variance assumptions, paired-difference direction and formula syntax; Pearson/Fisher/Boschloo scope and expected-count caveats; Kaplan–Meier event/censor coding, counting-process risk sets and Nelson–Aalen defaults; and per-group sample-size units and power assumptions.
- Checked JSON serialization, concept order, exact English field-key parity, non-empty required text and five-entry count. Spanish locale now contains 5 of 168 entries.
- Next: translate concepts 6–10, covering one-sample t tests, chi-square goodness of fit, location/spread summaries, distribution shape and distribution plots.

## 2026-12-20 — Step 146: Spanish translation batch 2

- Translated concepts 6–10 into Spanish: one-sample t test, chi-square goodness of fit, location/spread summaries, distribution shape and distribution plots.
- Preserved the distinction between a confidence interval for the mean and a test against a reference value; expected-probability and degrees-of-freedom requirements; sample-variance denominator n−1 and Hyndman–Fan/Tukey quantile conventions; skewness/kurtosis estimator types and excess-kurtosis definition; and histogram bin, ECDF, density bandwidth and non-finite-value behavior.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 10 of 168 entries.
- Next: translate concepts 11–15, covering frequency summaries, outlier summaries, correlation, partial correlation and ordinal association.

## 2026-12-20 — Step 147: Spanish translation batch 3

- Translated concepts 11–15 into Spanish: frequency/proportion tables, exploratory outlier flags, Pearson/Spearman/Kendall correlation, partial correlation and ordinal association (polychoric, polyserial and Goodman–Kruskal gamma).
- Preserved denominator and marginal-table interpretation; 1.5-IQR as a descriptive rule and infinity handling; Pearson linear versus rank association and pairwise missing-data caveats; linear residualization and complete-matrix requirements; and latent bivariate-normal threshold assumptions, two-step versus ML estimation, and gamma's treatment of ties.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 15 of 168 entries.
- Next: translate concepts 16–20, covering independent rank-sum tests, Brunner–Munzel, paired rank tests, k-sample rank tests and blocked rank tests.

## 2026-12-20 — Step 148: Spanish translation batch 4

- Translated concepts 16–20 into Spanish: independent Wilcoxon/Mann–Whitney rank-sum, Brunner–Munzel, paired Wilcoxon signed-rank, Kruskal–Wallis and Friedman/Quade blocked tests.
- Preserved distributional null versus location-shift interpretation; relative-effect direction for Brunner–Munzel; Pratt zero-difference handling and Hodges–Lehmann option; k−1 chi-square omnibus reference; and complete-block requirements plus Quade's within-block weighting.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 20 of 168 entries.
- Next: translate concepts 21–25, covering ordered rank-trend tests, blocked rank trends, variance homogeneity, two-sample scale comparison and Grubbs' outlier test.

## 2026-12-20 — Step 149: Spanish translation batch 5

- Translated concepts 21–25 into Spanish: Jonckheere–Terpstra ordered trend, Page's blocked ordered trend, variance-homogeneity tests, two-sample scale tests and Grubbs' single-outlier test.
- Preserved prespecified stochastic ordering and variant-specific exact/normal conventions; complete-block and treatment-order requirements; F/Bartlett normality sensitivity versus Levene/Fligner robustness; scale-ratio interval's zero-location convention; and Grubbs type-10 endpoint selection, two-sided option and minimum finite sample size.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 25 of 168 entries.
- Next: translate concepts 26–30, covering normality tests, equality-of-distribution tests, one-sample proportion inference, independent two-proportion comparison and paired-proportion inference.

## 2026-12-20 — Step 150: Spanish translation batch 6

- Translated concepts 26–30 into Spanish: normality tests, Kolmogorov–Smirnov distribution comparison, one-sample proportion inference, independent proportion comparisons and paired categorical-outcome tests.
- Preserved normality-test-specific sample limits and parameter-estimation calibration; one-/two-sample KS continuity/tie and exact-computation caveats; exact binomial versus Yates-corrected chi-square/Wilson inference; omnibus k−1 degrees of freedom and pairwise Holm adjustment; and McNemar/Bowker/Cochran Q/Stuart–Maxwell null-hypothesis distinctions and complete-block/missing-cell handling.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 30 of 168 entries.
- Next: translate concepts 31–35, covering ordered proportion trends, Poisson rates, multiple-comparison adjustment, all-pairs post-hoc procedures and many-to-one post-hoc comparisons.

## 2026-12-20 — Step 151: Spanish translation batch 7

- Translated concepts 31–35 into Spanish: ordered trend tests for proportions, exact Poisson rate tests, multiple-comparison planning/adjustment, all-pairs parametric post-hoc comparisons and Dunnett many-to-one comparisons.
- Preserved one-degree-of-freedom linear trend and nonnegative statistic/direction limitation; person-time denominators and conditional exact-binomial rate-ratio inference; family-wise error versus false-discovery-rate goals; Tukey/Tukey–Kramer versus Games–Howell/Tamhane/Scheffé variance and reference-distribution differences; and shared-control order plus distinct Dunnett two-sided probability constructions.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 35 of 168 entries.
- Next: translate concepts 36–40, covering multiplicity adjustment methods, equivalence testing, mean equivalence, rank-based equivalence and proportion equivalence.

## 2026-12-20 — Step 152: Spanish translation batch 8

- Translated concepts 36–40 into Spanish: generic p-value multiplicity adjustment, equivalence/MET overview, mean TOST, rank-based TOST and two-independent-proportion equivalence.
- Preserved FWER versus FDR goals and method-specific dependence assumptions; EQU versus MET hypothesis direction and 1−2alpha dual intervals; design-specific mean/paired/log/bootstrap restrictions; rank-based location/symmetry estimands and Pratt zero handling; and absolute risk-difference margins with Miettinen–Nurminen/Farrington–Manning/Wald variance differences.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 40 of 168 entries.
- Next: translate concepts 41–45, covering sphericity, standardized effect sizes, standardized mean differences, ANOVA effect sizes and proportion effect sizes.

## 2026-12-20 — Step 153: Spanish translation batch 9

- Translated concepts 41–45 into Spanish: Mauchly sphericity testing/corrections, standardized effect-size overview, standardized mean differences, ANOVA effect sizes and proportion effect sizes.
- Preserved repeated-measures covariance interpretation and epsilon corrections; distinction among standardized denominators and small-sample corrections; eta-squared versus partial eta-squared/omega-squared; and risk difference, risk ratio, odds ratio and paired-data caveats.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 45 of 168 entries.
- Next: translate concepts 46–50, covering odds/risk/rate measures, diagnostic test accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA.

## 2026-12-20 — Step 154: Spanish translation batch 10

- Translated concepts 46–50 into Spanish: risk/odds/rate measures, binary diagnostic accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA.
- Preserved risk difference versus risk ratio versus odds ratio and case-control limitations; 2×2 diagnostic table orientation and prevalence-dependent predictive values; cumulative/dynamic AUC case/control definitions and competing-risk alternatives; conditional coefficient interpretation and weighted-least-squares limits; and Type I/II/III sums-of-squares, Welch one-way default and repeated-measures error-stratum distinctions.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 50 of 168 entries.
- Next: translate concepts 51–55, covering repeated-measures ANOVA, estimated marginal means/contrasts, generalized linear models, logistic regression and Poisson regression.

## 2026-12-20 — Step 155: Spanish translation batch 11

- Translated concepts 51–55 into Spanish: repeated-measures/mixed-design ANOVA, estimated marginal means and contrasts, generalized linear models, logistic regression and Poisson regression.
- Preserved within-subject ID linking, duplicate-cell averaging and incomplete-subject removal; reference-grid averaging weights and Kenward–Roger defaults; Gaussian identity GLM default and quasi-likelihood limitations; binomial event/reference coding and separation; and Poisson mean-variance, offset and overdispersion interpretation.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 55 of 168 entries.
- Next: translate concepts 56–60, covering quasi-Poisson, Gamma regression, negative-binomial regression, ordinal regression and linear mixed models.

## 2026-12-20 — Step 156: Spanish translation batch 12

- Translated concepts 56–60 into Spanish: quasi-Poisson, Gamma, negative-binomial, ordinal cumulative-link and linear mixed-effects regression.
- Preserved quasi-likelihood dispersion scaling and lack of full likelihood/AIC; Gamma's strictly positive response and inverse-link default; negative-binomial theta parameterization and Poisson limit; ordered-factor and proportional-odds requirements with clm/polr level-count differences; and random-effect structure, REML/ML comparison and singular-fit interpretation.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 60 of 168 entries.
- Next: translate concepts 61–65, covering generalized mixed models, ordinal mixed models, GEE, weighted GLMs and multinomial regression.

## 2026-12-20 — Step 157: Spanish translation batch 13

- Translated concepts 61–65 into Spanish: generalized linear mixed models, cumulative-link mixed models, GEE, weighted GLMs with sandwich errors and multinomial logistic regression.
- Preserved conditional versus marginal estimands; Laplace/adaptive quadrature limits and no-p-value glmer summaries; cumulative threshold/proportional-odds structure and conditional versus zero-random-effect predictions; independent-cluster/sandwich large-sample assumptions; simple ids=~1 weighted design and HC0×n/(n−1) correction; and baseline-category reference order, penalty/standard-error caveat and offset limitation.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 65 of 168 entries.
- Next: translate concepts 66–70, covering beta regression, Tobit/censored regression, quantile regression, robust regression and nonlinear regression.

## 2026-12-20 — Step 158: Spanish translation batch 14

- Translated concepts 66–70 into Spanish: beta regression, Tobit censored regression, quantile regression, robust M/MM regression and nonlinear least-squares regression.
- Preserved strict (0,1) beta support and separate precision model; Tobit censoring versus truncation and latent-response interpretation; conditional quantile rather than mean estimand; M versus MM psi/start/weight restrictions and leverage caveat; and nonlinear starting-value, identifiability, Gauss–Newton/port bounds and offset restrictions.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 70 of 168 entries.
- Next: translate concepts 71–75, covering penalized regression, log-linear models, paired-comparison models, maximum-likelihood estimation and the free one-way design.

## 2026-12-20 — Step 159: Spanish translation batch 15

- Translated concepts 71–75 into Spanish: glmnet penalized regression, log-linear contingency-table models, Bradley–Terry paired comparisons, custom maximum-likelihood estimation and the semiparametric free1way shift model.
- Preserved lasso/ridge/elastic-net alpha and lambda selection, fold leakage and lack of ordinary post-selection inference; structural versus sampling zeros and loglin/loglm degrees-of-freedom differences; reference-ability identifiability and PQL random-player option; BFGS versus bounded L-BFGS-B and numerical-Hessian caveats; and free1way's logit rank-test special cases, exact-permutation limits and Jeffreys-penalty inference restriction.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 75 of 168 entries.
- Next: translate concepts 76–80, covering projection pursuit, resistant-line regression, median polish, log-rank survival comparison and Cox proportional-hazards regression.

## 2026-12-20 — Step 160: Spanish translation batch 16

- Translated concepts 76–80 into Spanish: projection-pursuit regression, Tukey's resistant line, median polish, log-rank/weighted log-rank tests and Cox proportional-hazards regression.
- Preserved ridge-function/smoother and implementation-specific search caveats; resistant-line missing/infinite handling; medpolish additive cell decomposition and missing-value behavior; G-rho weighting of pooled survival; and Cox hazard-ratio versus risk-ratio distinction, Efron ties, robust-SE field behavior and cause-specific hazard interpretation.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 80 of 168 entries.
- Next: translate concepts 81–85, covering time-dependent Cox/ROC, frailty models, competing-risks regression, Gray's test and parametric survival models.

## 2026-12-20 — Step 161: Spanish translation batch 17

- Translated concepts 81–85 into Spanish: time-dependent Cox models, Cox frailty/mixed effects, competing-risk cumulative incidence and Fine–Gray regression, Gray's test, and parametric survival regression.
- Preserved counting-process (start, stop] risk-set and tmerge tie/update conventions; conditional frailty versus cluster-robust sandwich distinction; cumulative incidence versus cause-specific/subdistribution hazards and cengroup/strata roles; Gray's rho weighting; and AFT time ratios, censoring-type support and Weibull/t defaults.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 85 of 168 entries.
- Next: translate concepts 86–90, covering restricted mean survival time, proportional-hazards diagnostics, effect-size meta-analysis, random-effects meta-analysis and meta-regression/moderator analysis.

## 2026-12-20 — Step 162: Spanish translation batch 18

- Translated concepts 86–90 into Spanish: restricted mean survival time, Cox proportional-hazards diagnostics, study-level effect-size calculation for meta-analysis, fixed/random-effects meta-analysis and meta-regression/subgroup analysis.
- Preserved common-support horizon and group-coding rules for RMST; Schoenfeld-residual diagnostic limits and robust-variance exclusion; escalc effect-measure scales, continuity-correction policy and non-finite yi/vi filtering; REML/tau-squared and confidence-versus-prediction intervals; and ecological-confounding, moderator missingness and subgroup Q-statistic interpretation.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 90 of 168 entries.
- Next: translate concepts 91–95, covering multilevel, multivariate and network meta-analysis, sparse binary meta-analysis and publication-bias assessment.

## 2026-12-20 — Step 163: Spanish translation batch 19

- Translated concepts 91–95 into Spanish: three-level/multilevel meta-analysis, multivariate meta-analysis, network meta-analysis, sparse binary/rare-event meta-analysis and funnel/publication-bias diagnostics.
- Preserved within-study sampling covariance versus true-effect covariance; V matrix and positive-definiteness requirements; network connectedness/transitivity/consistency, tau² estimation and component additivity; Mantel–Haenszel/Peto common-effect versus GLMM random-effects behavior and auxiliary continuity corrections; and funnel asymmetry versus publication-bias causation plus trim-and-fill assumptions.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 95 of 168 entries.
- Next: translate concepts 96–100, covering influence diagnostics, heterogeneity, robust meta-analysis, Bland–Altman agreement and categorical agreement.

## 2026-12-20 — Step 164: Spanish translation batch 20

- Translated concepts 96–100 into Spanish: leave-one-out/cumulative/Baujat influence diagnostics, heterogeneity measures and prediction intervals, cluster-robust meta-analysis inference, Bland–Altman method agreement and categorical-rater agreement.
- Preserved common-effect defaults for influence diagnostics and cumulative-order behavior; Q/tau²/I²/H versus prediction-interval distinctions; CR1 versus CR2/HTZ and cluster-count requirements; x−y orientation, repeated-measures and regression Bland–Altman limitations; and Cohen/Fleiss/weighted kappa versus Kendall W assumptions and tie/order conventions.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 100 of 168 entries.
- Next: translate concepts 101–105, covering reliability/ICC, internal consistency, method-comparison agreement, ROC analysis and propensity-score matching.

## 2026-12-20 — Step 165: Spanish translation batch 21

- Translated concepts 101–105 into Spanish: intraclass correlation/reliability, internal consistency, method-comparison regression, ROC/AUC analysis and nearest-neighbour matching.
- Preserved ICC model/target and missingness differences between irr/psych variants; alpha versus omega factor-model assumptions and omega defaults; Deming error-variance ratio and paired-data requirements; ROC class order/direction, partial-AUC specificity scale and paired/whole-curve comparison choices; and ATT/ATC/ATE target populations, no-replacement matching and post-match balance assessment.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 105 of 168 entries.
- Next: translate concepts 106–110, covering propensity-score weighting, mediation, interaction probing, principal component analysis and multivariate distance.

## 2026-12-20 — Step 166: Spanish translation batch 22

- Translated concepts 106–110 into Spanish: propensity-score/balancing weights, causal mediation, simple-slopes/Johnson–Neyman interaction probing, PCA and Mahalanobis distance.
- Preserved ATE/ATT/ATC/ATO target populations and IPT/EBAL restrictions; ACME/ADE/tau definitions and mediation identification assumptions; retained-row alignment, lm/GLM reference-distribution differences and Johnson–Neyman failure flags; covariance divisor n, varimax/promax and supplied-covariance behavior; and squared Mahalanobis distance, valid covariance requirements and non-exact estimated-parameter chi-square reference.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 110 of 168 entries.
- Next: translate concepts 111–115, covering clustering, multidimensional scaling, factor analysis, linear discriminant analysis and Bayesian classification.

## 2026-12-20 — Step 167: Spanish translation batch 23

- Translated concepts 111–115 into Spanish: hierarchical/k-means/ckmeans clustering, classical/non-metric/Sammon MDS, maximum-likelihood factor analysis, LDA and Naive Bayes classification.
- Preserved Ward.D2 versus ward alias behavior, ckmeans one-dimensional BIC selection and silhouette limitations; Euclidean/non-Euclidean eigenvalue and Cailliez correction interpretation; factor-model uniqueness/rotation/scoring and fit-test requirements; LDA common covariance/priors/CV return behavior; and Naive Bayes conditional independence, numeric normality, Laplace smoothing and missing/unseen-level handling.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 115 of 168 entries.
- Next: translate concepts 116–120, covering canonical correlation, correspondence analysis, MANOVA, Shewhart control charts and CUSUM/EWMA charts.

## 2026-12-20 — Step 168: Spanish translation batch 24

- Translated concepts 116–120 into Spanish: canonical correlation, simple/multiple correspondence analysis, MANOVA, Shewhart control charts and CUSUM/EWMA charts.
- Preserved centered versus uncentered cross-products and rank-tolerance behavior; simple CA/MCA geometry and adjusted/indicator/Burt inertia distinctions; MANOVA four-statistic and sequential Type I sums-of-squares behavior; chart-type-specific subgroup/opportunity requirements and ReactiveStat medianChart/JIS distinction; and CUSUM/EWMA continuation, parameter defaults and OC beta versus ARL interpretation.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 120 of 168 entries.
- Next: translate concepts 121–125, covering multivariate control charts, count overdispersion, Pareto analysis, process capability and z tests.

## 2026-12-20 — Step 169: Spanish translation batch 25

- Translated concepts 121–125 into Spanish: Hotelling T² multivariate control charts, binomial/Poisson count overdispersion testing, Pareto charts, process capability indices and known-SD z tests.
- Preserved T2 subgroup versus individual data shapes and F/Beta Phase-I limits; one-sided upper-tail overdispersion and runtime binomial/Poisson selection; Pareto count-versus-impact caveats and zero/negative frequencies; Cp/Cpk/Cpm definitions, within-process sigma and one-sided limits; and known population-SD requirements plus one-sided interval behavior for z tests.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 125 of 168 entries.
- Next: translate concepts 126–130, covering classical power/sample-size planning, classical power tests, LOESS/kernel smoothing, spline/isotonic smoothing and time-series forecasting.

## 2026-12-20 — Step 170: Spanish translation batch 26

- Translated concepts 126–130 into Spanish: clinical/epidemiological trial-planning overview, classical power/sample-size calculations, LOESS/LOWESS/kernel smoothing, smoothing/interpolation splines and time-series forecasting.
- Preserved TrialSize group-1 size versus total/participants/pairs/events output conventions; pwr effect-size scales and free1way/repeated-measures caveats; local-neighborhood/span/bandwidth defaults and function-specific missing-value rules; smoothing versus exact interpolation and boundary behavior; and forecast horizon/interval defaults, training-only validation, ARIMA external regressors and model-specific limitations.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 130 of 168 entries.
- Next: translate concepts 131–135, covering autocorrelation, autoregressive models, time-series decomposition, missing-data methods and time-series outlier cleaning.

## 2026-12-20 — Step 171: Spanish translation batch 27

- Translated concepts 131–135 into Spanish: ACF/PACF/CCF, autoregressive/ARIMA models, time-series decomposition, missing-data methods and time-series outlier detection/cleaning.
- Preserved stationarity and lag conventions, Bartlett ACF-only bands and correlation-versus-covariance defaults; ARIMA order/seasonality/exogenous-regressor requirements; additive/multiplicative/STL distinctions; MCAR/MAR/MNAR, listwise/simple/multiple-imputation assumptions; and additive outlier/level-shift/temporary-change interpretations plus tsclean STL/spline defaults.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 135 of 168 entries.
- Next: translate concepts 136–140, covering dose-control trend tests, stationarity, cointegration, spectral analysis and nonlinearity diagnostics.

## 2026-12-20 — Step 172: Spanish translation batch 28

- Translated concepts 136–140 into Spanish: Williams/Shirley–Williams dose-versus-control trend tests, ADF/PP/KPSS/OCSB stationarity tests, Phillips–Ouliaris cointegration, spectral/periodogram analysis and Teraesvirta/White nonlinearity tests.
- Preserved Williams normal/common-variance versus Shirley–Williams rank assumptions and runtime bootstrap default; opposite unit-root/stationarity null hypotheses and KPSS table bounds; cointegration series-count/lag and p-value table limits; periodogram detrending/spans precedence and KS band interpretation; and randomized White test seed/reproducibility behavior.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 140 of 168 entries.
- Next: translate concepts 141–145, covering sequence-randomness tests, all-pairs rank post hoc, blocked all-pairs rank post hoc, pairwise Wilcoxon comparisons and multiclass ROC analysis.

## 2026-12-20 — Step 173: Spanish translation batch 29

- Translated concepts 141–145 into Spanish: two-value runs test, independent-group all-pairs rank post hoc, blocked Friedman all-pairs post hoc, pairwise Wilcoxon and multiclass Hand–Till ROC.
- Preserved conditional-on-counts randomness null and normal-approximation limits; DSCF/Dunn/Conover/Nemenyi reference distributions and tie corrections; complete unreplicated block requirements and Conover/Nemenyi formulas; pairwise Wilcoxon exact/midrank/Pratt handling and last-comparison method label; and Hand–Till pair weighting, own-class score directions and score-column omission rules.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 145 of 168 entries.
- Next: translate concepts 146–150, covering precision/sample-size planning for means, precision/sample-size planning for proportions, survival sample-size planning, paired-binary planning and phase-II/group-sequential planning.

## 2026-12-20 — Step 174: Spanish translation batch 30

- Translated concepts 146–150 into Spanish: mean-estimation precision, proportion-estimation precision, survival/event-rate planning, paired-binary planning and phase-II/group-sequential designs.
- Preserved precision versus power distinction and distinct finite-population formulas; imperfect-test Youden correction; Cox event-count versus exponential group-2 sample-size output conventions and powerCT pilot-data difference; McNemar discordant-pair unit and exact-search limits; and Simon/selection/sequential stopping boundaries, information fractions and randomized tie handling.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 150 of 168 entries.
- Next: translate concepts 151–155, covering intermittent-demand forecasting, forecast evaluation, binary-outcome meta-analysis, continuous-outcome meta-analysis and correlation meta-analysis.

## 2026-12-20 — Step 175: Spanish translation batch 31

- Translated concepts 151–155 into Spanish: intermittent-demand forecasting, time-series forecast evaluation, comparative binary-outcome meta-analysis, two-group continuous-outcome meta-analysis and correlation meta-analysis.
- Preserved Croston/SBA/SBJ correction formulas and final-nonzero implementation difference; rolling-origin/no-leakage evaluation and Diebold–Mariano HLN/t reference; RR/OR/RD measure and zero-event inclusion rules; MD/SMD/ROM estimands and zero-SD exclusions; and Fisher-z versus direct-COR variance/sample-size requirements.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 155 of 168 entries.
- Next: translate concepts 156–160, covering incidence-rate meta-analysis, proportion meta-analysis, state-space time-series models, single-mean meta-analysis and single-incidence-rate meta-analysis.

## 2026-12-20 — Step 176: Spanish translation batch 32

- Translated concepts 156–160 into Spanish: comparative incidence-rate meta-analysis, single-proportion meta-analysis, structural/Kalman state-space time-series models, single-group mean meta-analysis and single-group incidence-rate meta-analysis.
- Preserved person-time versus participant denominator and Mantel–Haenszel continuity rules; PLOGIT zero/all-event correction and inverse-variance versus separate GLMM implementation; filtering versus smoothing versus forecasting and StructTS/low-level Kalman input restrictions; raw versus log mean scale and zero-SD exclusion; and IR/IRLN-specific zero-count increments plus person-time denominator validation caveat.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 160 of 168 entries.
- Next: translate concepts 161–165, covering sparse single-proportion meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression and running-median smoothing.

## 2026-12-20 — Step 177: Spanish translation batch 33

- Translated concepts 161–165 into Spanish: single-proportion logistic mixed-model meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression and running-median/Tukey smoothing.
- Preserved logit-scale random-intercept variance and GLMM versus inverse-variance distinction; a×b/Sobel standard error and Monte Carlo simulation defaults; conditional ACME/ADE and moderator default values; non-decreasing pool-adjacent-violators interpretation; and runmed +Big_alternate missing-value default versus na.omit behavior.
- Checked JSON serialization, exact concept ID order, field-key parity and non-empty required text. Spanish locale now contains 165 of 168 entries.
- Next: translate the final concepts 166–168, covering rank-based many-to-one post hoc comparisons, blocked many-to-one comparisons and pairwise t tests. Then perform full locale parity/content checks and fix any translation issues found.

## 2026-12-20 — Step 178: reconcile Spanish completion and subsequent review

- Verified the branch commit history rather than relying on the stale progress tail. Commit `94c955f` added Spanish concepts 166–168; `29f7f1b` marked the locale complete and enabled it in the validator.
- Confirmed `data/locales/es.json` contains 168 entries and its final IDs match the English source: `test.posthoc.rank-many-to-one`, `test.posthoc.blocked-many-to-one` and `test.posthoc.pairwise-t`.
- Confirmed the latest branch commit `3381e8f` refines Spanish explanations of effect sizes, Welch/Student inference and Mauchly's sphericity test. No additional Spanish translation was needed.
- Corrected the progress record in this step; no locale data was changed.
- Next: start German localization from the reviewed English source. Keep the English IDs and field structure unchanged and validate each batch before committing.

## 2026-12-20 — Step 179: German translation batch 1

- Created the German locale with concepts 1–5: independent two-sample t test, paired t test, contingency-table association, Kaplan–Meier survival/cumulative hazard, and two-group mean power/sample-size planning.
- Preserved stable IDs and the English field structure; translated all user-facing strings while retaining function names, options, formulas, symbols and output conventions.
- Checked the batch's intended ID order against the English source before creating the file. The new locale contains 5/168 entries.
- Next: translate concepts 6–10, then run a structural check on the accumulated German entries.

## 2026-12-20 — Step 180: German translation batch 2

- Translated concepts 6–10: one-sample t test, chi-square goodness of fit, location/spread summaries, distribution shape and distribution plots.
- Preserved reference-value versus population-mean interpretation, goodness-of-fit versus independence, estimator conventions, geometric-mean domain, kurtosis-as-excess, ECDF meaning, histogram bin behavior and density bandwidth/FFT details.
- Checked the accumulated German locale against English: 10 entries, exact ID order and field-key parity, non-empty required strings and arrays, and correct locale metadata. Result: zero structural issues.
- Next: translate concepts 11–15 and repeat the batch-level checks.

## 2026-12-20 — Step 181: German translation batch 3

- Translated concepts 11–15: frequency/proportion tables, exploratory outlier flags, correlation, partial correlation and ordinal association.
- Preserved denominator semantics and missing-value behavior; Pearson versus rank-based correlation; partial-correlation linear residualization; and the latent bivariate-normal threshold assumptions, gamma tie handling and model-fit interpretation.
- Checked the accumulated 15-entry German locale against English for exact ID order, field-key parity, non-empty strings/arrays and locale metadata. The first wording scan caught a split-word typo in one contingency-table alternative; corrected it and repeated the scan.
- Result after correction: zero structural or wording-pattern issues.
- Next: translate concepts 16–20 and repeat the checks.

## 2026-12-20 — Step 182: German translation batch 4

- Translated concepts 16–20: independent Wilcoxon rank-sum, Brunner–Munzel, paired Wilcoxon signed-rank, Kruskal–Wallis, and Friedman/Quade procedures.
- Preserved the different null hypotheses and estimands (distribution equality versus relative effect), the symmetry condition for paired location-shift interpretation, tie/zero handling, multiplicity after omnibus tests, and complete-block requirements.
- Validated the accumulated 20-entry German locale against English for exact ID order, field-key parity, non-empty strings/arrays and locale metadata. A wording-pattern scan found no placeholders or obvious split-word artifacts.
- Result: zero structural issues. Next: translate concepts 21–25.

## 2026-12-20 — Step 183: German translation batch 5

- Translated concepts 21–25: Jonckheere–Terpstra ordered trend, Page's blocked ordered trend, variance homogeneity, two-sample scale tests and Grubbs' test for one outlier.
- Preserved the prespecified-order requirement, complete-block design, distinct variance-homogeneity versus two-sample scale estimands, and Grubbs' single-extreme-observation normal-population model.
- Validated the accumulated 25-entry German locale against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. A targeted wording scan found no placeholders or split-word artifacts.
- Result: zero structural issues. Next: translate concepts 26–30.

## 2026-12-20 — Step 184: German translation batch 6

- Translated concepts 26–30: normality tests, Kolmogorov–Smirnov distribution test, one-sample proportion inference, independent-proportion comparisons, and paired categorical-outcome tests.
- Preserved the calibration distinction for normality tests with estimated parameters, KS continuity/tie requirements, exact binomial two-sided p-value definition, chi-square approximation caveats, and the different null hypotheses of Bowker symmetry and Stuart–Maxwell marginal homogeneity.
- Validated all 30 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. Placeholder and obvious split-word scan also returned no findings.
- Result: zero structural or wording-pattern issues. Next: translate concepts 31–35.

## 2026-12-20 — Step 185: German translation batch 7

- Translated concepts 31–35: trend tests for proportions, exact Poisson event-rate tests, multiple-comparison principles, all-pairs group-mean comparisons and treatment-versus-common-control comparisons.
- Preserved the one-degree-of-freedom score-based trend interpretation, exposure-adjusted rates and exact probability ordering, family-wise error versus FDR, method-specific variance assumptions, and the distinct two-sided p-value constructions of dunnettTest and glhtDunnett.
- Validated the accumulated 35-entry German locale against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. A terminology scan prompted a more natural German title for the many-to-one concept; after correction the scan returned no findings.
- Result: zero structural or wording-pattern issues. Next: translate concepts 36–40.

## 2026-12-20 — Step 186: German translation batch 8

- Translated concepts 36–40: p-value adjustment, general equivalence and minimal-effect testing, mean TOST, rank-based TOST, and equivalence testing for two independent proportions.
- Preserved the distinction between family-wise error and FDR; EQU, MET and non-inferiority hypotheses; the dual 1−2α interval interpretation; design-specific t/rank assumptions; and Miettinen–Nurminen, Farrington–Manning and Wald variance conventions.
- Validated the accumulated 40-entry German locale against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. Result: zero structural issues and no placeholder/obvious wording-pattern findings.
- Next: translate concepts 41–45.

## 2026-12-20 — Step 187: German translation batch 9

- Translated concepts 41–45: Mauchly's test of sphericity; standardized effect sizes; Cohen's d/Hedges' g; eta-, omega- and epsilon-squared; and effect sizes for proportions and categorical tables.
- Preserved Mauchly's tested contrast space and API defaults, distinction between sphericity and compound symmetry, the special one-term non-partial ANOVA outputs, design-specific standardized-mean denominators, and probability-vector/matrix normalization requirements for categorical effect sizes.
- Validated all 45 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. The terminology pass also replaced remaining English "many-to-one" wording in user-facing alternatives with clear German descriptions.
- Result: zero structural issues and no placeholder/obvious wording-pattern findings. Next: translate concepts 46–50.

## 2026-12-20 — Step 188: German translation batch 10

- Translated concepts 46–50: risk differences/ratios/odds ratios, diagnostic test accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA.
- Preserved risk-versus-odds interpretation and case-control sampling limits; sensitivity/specificity versus prevalence-dependent PPV/NPV; AUC1/AUC2 control definitions with competing risks; and linear-model/ANOVA assumptions, contrast coding, sums-of-squares types and error strata.
- Validated all 50 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 51–55.

## 2026-12-20 — Step 189: German translation batch 11

- Translated concepts 51–55: repeated-measures and mixed-design ANOVA, estimated marginal means/model contrasts, generalized linear models, logistic regression and Poisson regression.
- Preserved within-subject dependence, sphericity and incomplete-cell behavior; reference-grid and averaging-weight estimands; family/link support and Gaussian default; logistic event/reference coding; and Poisson mean-variance, exposure-offset and overdispersion distinctions.
- Validated all 55 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 56–60.

## 2026-12-20 — Step 190: German translation batch 12

- Translated concepts 56–60: quasi-Poisson, Gamma, negative-binomial, ordinal cumulative-link and linear mixed-effects models.
- Preserved the lack of full likelihood for quasi families; Gamma's inverse-link default; negative-binomial theta/Poisson limit and glmNb versus general glm behavior; ordered-factor and proportional-odds requirements; and random-effects structure, singular fits and REML/ML distinctions.
- Validated all 60 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 61–65.

## 2026-12-20 — Step 191: German translation batch 13

- Translated concepts 61–65: generalized linear mixed models, cumulative-link mixed models, GEE, weighted GLM with sandwich standard errors, and multinomial logistic regression.
- Preserved conditional versus marginal estimands; Laplace/adaptive quadrature restrictions; cumulative threshold and proportional-odds assumptions; GEE cluster independence and robust variance; the weighted GLM's ids = ~1 design, positive-weight requirement and HC0 × n/(n−1) variance; and multinomial baseline-category/reference coding.
- Validated all 65 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 66–70.

## 2026-12-20 — Step 192: German translation batch 14

- Translated concepts 66–70: beta regression, Tobit regression, quantile regression, robust M/MM regression and nonlinear least-squares regression.
- Preserved strict (0,1) beta-response support and precision-link defaults; Tobit censoring versus truncation and latent-error options; conditional-quantile estimands; robust residual weighting versus leverage; and nonlinear starting-value, identifiability, optimizer and bound constraints.
- Validated all 70 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 71–75.

## 2026-12-20 — Step 193: German translation batch 15

- Translated concepts 71–75: penalized regression with glmnet, log-linear contingency-table models, Bradley–Terry paired comparisons, custom maximum-likelihood estimation and the semiparametric free1way shift model.
- Preserved lasso/ridge/elastic-net tuning and cross-validation leakage constraints; structural versus sampling zeros and model hierarchy; relative rather than absolute latent abilities; numerical optimizer/Hessian and profile-likelihood limitations; and free1way's logit special case and exact-permutation restrictions.
- Validated all 75 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 76–80.
## 2026-12-20 — Step 194: German translation batch 16

- Translated concepts 76–80 into German: projection-pursuit regression, Tukey's resistant line, median polish, log-rank/weighted log-rank tests and Cox proportional-hazards regression.
- Preserved the ridge-function smoother and optimizer details; median-based robustness, input and missing-value behavior; G-rho weighting of event times; and Cox hazard-ratio interpretation, robust versus model-based standard errors, competing-risk estimand and prediction restrictions.
- Validated all 80 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 81–85.
## 2026-12-20 — Step 195: German translation batch 17

- Translated concepts 81–85 into German: time-dependent Cox models, Cox frailty/mixed-effects models, competing-risk cumulative incidence and Fine–Gray regression, Gray's test, and parametric survival regression.
- Preserved start/stop risk-set boundaries and tmerge update/tie semantics; conditional versus population-average interpretation and coxme approximation/convergence details; Aalen–Johansen and Fine–Gray estimands, censoring weights and defaults; Gray-test weighting/strata behavior; and parametric distribution, censoring-type and AFT time-ratio distinctions.
- Validated all 85 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 86–90.
## 2026-12-20 — Step 196: German translation batch 18

- Translated concepts 86–90 into German: restricted mean survival time, proportional-hazards diagnostics, meta-analysis effect-size calculation, equal-/random-effects meta-analysis, and meta-regression/subgroup analysis.
- Preserved the common-support tau and two-arm requirements; scaled Schoenfeld residual diagnostics and coxZph restrictions; study-level yi/vi interpretation, continuity-correction/drop00 policies and ZCOR/SMD edge cases; tau-squared estimation and prediction intervals; and moderator alignment, ecological-fallacy and subgroup heterogeneity semantics.
- Validated all 90 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 91–95.
## 2026-12-20 — Step 197: German translation batch 19

- Translated concepts 91–95 into German: three-/multilevel meta-analysis, multivariate meta-analysis, network meta-analysis, sparse/rare binary-event meta-analysis, and funnel plots/small-study effects.
- Preserved sampling-error versus true-effect covariance; network connectedness/transitivity/consistency, tau² runtime behavior and additive-component constraints; Mantel–Haenszel/Peto common-effect methods versus GLMM raw-count likelihoods and defaults; and the exploratory interpretation, minimum study counts and limitations of asymmetry/trim-and-fill diagnostics.
- Validated all 95 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 96–100.
## 2026-12-20 — Step 198: German translation batch 20

- Translated concepts 96–100 into German: influence/sensitivity diagnostics, meta-analysis heterogeneity, robust variance estimation for meta-analysis, Bland–Altman agreement analysis, and categorical-rater agreement.
- Preserved leave-one-out and cumulative refit defaults/order; Cochran Q, tau², I² and prediction-interval interpretations; CR1/CR2 corrections and independent-cluster requirements; Bland–Altman sign convention, agreement limits and repeated-measures confidence-interval differences; and Cohen/Fleiss kappa, Kendall W, category ordering and tie-correction behavior.
- Validated all 100 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 101–105.
## 2026-12-20 — Step 199: German translation batch 21

- Translated concepts 101–105 into German: intraclass correlation coefficient, internal consistency of multi-item scales, method-comparison regression, ROC/AUC diagnostics, and nearest-neighbour matching.
- Preserved ICC one-/two-way and agreement/consistency variants with their missing-data paths; alpha/omega factor assumptions and defaults; Deming error-variance ratio, Passing–Bablok and interval defaults; ROC class ordering, marker direction, partial-AUC specificity axis and DeLong/bootstrap/Venkatraman requirements; and matching score, ATT/ATC/ATE, no-replacement and balance conditions.
- Validated all 105 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 106–110.
## 2026-12-20 — Step 200: German translation batch 22

- Translated concepts 106–110 into German: propensity-score/balancing weights, causal mediation, simple slopes and Johnson–Neyman analysis, principal components analysis, and Mahalanobis distance.
- Preserved ATE/ATT/ATC/ATO target populations and IPT/EBAL restrictions; mediation identification assumptions and supported lm/glm model paths; simple-slope t/z references, retained-row data alignment and Johnson–Neyman failure/allSig semantics; PCA divisor n, rotation behavior and covmat output restrictions; and squared Mahalanobis distance, covariance ordering/validity and estimated-parameter calibration caveats.
- Validated all 110 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 111–115.
## 2026-12-20 — Step 201: German translation batch 23

- Translated concepts 111–115 into German: cluster analysis, multidimensional scaling, maximum-likelihood factor analysis, linear discriminant analysis, and naive Bayes classification.
- Preserved hierarchical linkage/Ward variants, k-means initialization and one-dimensional ckmeans restrictions; Euclidean/non-Euclidean MDS geometry, Cailliez correction and method-specific stress; factor-model normality, uniqueness bounds, fit degrees of freedom and scoring paths; LDA common-covariance, priors and CV return behavior; and naive Bayes conditional-independence, Laplace, unseen-level and naAction runtime semantics.
- Validated all 115 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 116–120.
## 2026-12-20 — Step 202: German translation batch 24

- Translated concepts 116–120 into German: canonical correlation analysis, correspondence/multiple correspondence analysis, MANOVA, Shewhart control charts, and CUSUM/EWMA control charts.
- Preserved canonical variate rank/sign and scaling conventions; CA/MCA inertia variants, supplementary projections, category indexing and unsupported JCA lambda; sequential Type-I MANOVA hypotheses and residual SSP rank; Shewhart chart/data-type, subgroup-size and ReactiveStat medianChart/JIS distinctions; and CUSUM/EWMA defaults, OC-curve supported types and beta-versus-ARL interpretation.
- Validated all 120 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 121–125.
## 2026-12-20 — Step 203: German translation batch 25

- Translated concepts 121–125 into German: Hotelling T-squared control charts, overdispersion tests for binomial/Poisson charts, Pareto frequency charts, process capability indices, and one-/two-sample z tests with known population standard deviations.
- Preserved T2 versus T2.single input shapes and F/Beta Phase-I limits; one-sided overdispersion test, runtime type selection and NaN propagation; Pareto missing/tied/negative frequency behavior; Cp/Cp_l/Cp_u/Cp_k/Cpm definitions and one-sided specification restrictions; and known positive population-SD, minimum n and one-sided confidence-interval semantics for z tests.
- Validated all 125 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 126–130.
## 2026-12-20 — Step 204: German translation batch 26

- Translated concepts 126–130 into German: clinical/epidemiological trial-planning overview, classical power and sample-size calculations, local regression/kernel smoothing, smoothing/interpolation splines, and time-series forecasting models.
- Preserved design-specific sample-size units, group allocation and rounding; pwr effect-size scales and free1way/repeated-measures defaults; LOESS/LOWESS/ksmooth/supsmu defaults and local-boundary/data limitations; smoothing versus exact interpolation; and forecasting benchmarks, temporal validation, horizon defaults, model-selection assumptions, external regressors and interval caveats.
- Validated all 130 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 131–135.
## 2026-12-20 — Step 205: German translation batch 27

- Translated concepts 131–135 into German: autocorrelation/cross-correlation, autoregressive models, classical/STL time-series decomposition, missing time-series interpolation, and time-series outlier detection/replacement.
- Preserved cross-correlation lag direction and Box.test fitdf semantics; AR versus ARIMA scope, stationarity and Yule–Walker/Burg option behavior; decomposition cycle/frequency and robust STL conditions; interpolation thresholds and uncertainty limitations; and tsclean/tsoutliers residual thresholds, MSTL seasonal-strength trigger, missing-value handling and review-before-replacement warnings.
- Validated all 135 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 136–140.
## 2026-12-20 — Step 206: German translation batch 28

- Translated concepts 136–140 into German: Williams and Shirley–Williams dose-versus-control trend tests, unit-root/stationarity tests, cointegration, spectral analysis/periodograms, and tests for neglected time-series nonlinearity.
- Preserved Williams normal/common-variance assumptions versus Shirley–Williams ranks and actual bootstrap default; ADF/PP unit-root versus KPSS stationarity nulls and OCSB seasonal frequency; Phillips–Ouliaris two-to-six series and tabulated p-value limits; specPgram detrending/spans and cumulative-periodogram KS-band meaning; and Teraesvirta/White lag terms, random hidden units and seed-dependent reproducibility.
- Validated all 140 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 141–145.
## 2026-12-20 — Step 207: German translation batch 29

- Translated concepts 141–145 into German: runs test for a two-valued sequence, all-pairs rank comparisons for independent groups, blocked all-pairs comparisons after Friedman, pairwise Wilcoxon tests, and multiclass ROC analysis.
- Preserved the runs-test conditional randomness null and original sequence order; DSCF/Dunn/Conover/Nemenyi statistics, references and tie corrections; complete unreplicated block structure and post-hoc degrees of freedom; paired Wilcoxon alignment, exact/permutation midrank and Pratt-zero conventions; and Hand–Till pairwise averaging, score-column direction and class/score omission behavior.
- Validated all 145 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 146–150.
## 2026-12-20 — Step 208: German translation batch 30

- Translated concepts 146–150 into German: sample-size precision for a population mean and proportion, survival/event-rate trial planning, paired-binary sample-size/power planning, and Phase-II/group-sequential trial designs.
- Preserved absolute versus relative precision and the distinct finite-population corrections; total participants versus required events and group-specific output conventions; discordant-pair probabilities, exact McNemar power and bounded sample-size search; and Simon two-stage/selection/group-sequential boundaries, information fractions and tie/search behavior.
- Validated all 150 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 151–155.
## 2026-12-20 — Step 209: German translation batch 31

- Translated concepts 151–155 into German: intermittent-demand forecasting, time-series forecast evaluation, comparative binary-outcome meta-analysis, two-group continuous-outcome meta-analysis, and correlation meta-analysis.
- Preserved Croston/SBA/SBJ forecast formulas and end-of-series nonzero-demand difference from R; rolling-origin validation, overlapping multi-step errors and Harvey–Leybourne–Newbold correction; RR/OR/RD-specific zero-event inclusion and Peto assumptions; MD/SMD/ROM scales and zero-SD exclusions; and ZCOR versus direct COR variance/sample-size and ±1 correlation behavior.
- Validated all 155 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 156–160, then complete the final eight entries and perform a full-locale review.
## 2026-12-20 — Step 210: German translation batch 32

- Translated concepts 156–160 into German: comparative incidence-rate meta-analysis, single-proportion meta-analysis, structural/Kalman state-space time-series models, single-group mean meta-analysis, and single-group incidence-rate meta-analysis.
- Preserved person-time denominators, Mantel–Haenszel pooled versus study-level zero increments and separate interval levels; PLOGIT (x+0.5)/(n+1) boundary handling and inverse-variance default versus metapropGlmm; filtering/smoothing/forecasting state information and StructTS/Kalman missing/initial-state restrictions; MRAW/MLN scales and zero-SD exclusion; and IR/IRLN-specific zero-count correction plus unvalidated person-time denominator checks.
- Validated all 160 German entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate the final eight concepts 161–168, then perform a full-locale review and update completion status.
## 2026-12-20 — Step 211: complete German localization and integrate validation

- Completed German translation for concepts 161–168: single-proportion logistic mixed-model meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression, running-median smoothing, rank-based many-to-one post-hoc comparisons, blocked Friedman many-to-one comparisons, and pairwise t tests.
- Validated all 168 German entries against English for exact ID order, field-key parity, locale metadata, non-empty required strings/arrays and placeholder patterns. Result: zero structural issues and no placeholder/empty-field findings.
- Added de to companionLocaleCodes in validate.mjs and updated README.md to list German as complete (168/168). The dependency-free validator was not executed in this remote-edit session; direct full-file parity checks were performed against the fetched source and translation.
- German localization is complete. Next: begin French localization, followed by Brazilian Portuguese, preserving the same batch validation and logging discipline.
## 2026-12-20 — Step 212: French translation batch 1

- Initialized docs/beginner-guides/data/locales/fr.json and translated concepts 1–5 into French: independent two-sample t test, paired t test, contingency-table association, Kaplan–Meier survival/cumulative hazard, and two-group mean power/sample-size planning.
- Preserved Welch/Student variance assumptions and mean-difference direction; paired-difference model and complete-pair omission; Pearson/Fisher/Boschloo fixed-margin/unconditional distinctions; survival censoring, counting-process risk sets and status coding; and power/sample-size units and defaults.
- Validated the first five French entries against English for exact ID order, field-key parity and non-empty required strings/arrays. Result: zero structural issues.
- Next: translate concepts 6–10.
## 2026-12-20 — Step 213: French translation batch 2

- Translated concepts 6–10 into French: one-sample t test, chi-square goodness of fit, location/spread summaries, distribution shape and distribution plots.
- Preserved reference-mean interpretation versus difference intervals and one-sided alternatives; goodness-of-fit versus independence, G deviance and simulated-p-value behavior; geometric-mean nonnegative domain and zero handling; excess-kurtosis and type 1/2/3 estimator distinctions; and histogram/ECDF/density binning, non-finite-value, FFT and bandwidth defaults.
- Validated all 10 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 11–15.
## 2026-12-20 — Step 214: French translation batch 3

- Translated concepts 11–15 into French: frequency/proportion tables, exploratory outlier flags, correlation, partial correlation, and ordinal association.
- Preserved denominator and missing-category behavior; IQR outlier flags versus model-specific influence; Pearson/Spearman/Kendall inference, null-correlation and pairwise-deletion caveats; partial-correlation complete/finite matrix and collinearity requirements; and polychoric/polyserial latent-normal assumptions versus Goodman–Kruskal gamma's concordant/discordant-pair estimand.
- Validated all 15 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 16–20.
## 2026-12-20 — Step 215: French translation batch 4

- Translated concepts 16–20 into French: independent Wilcoxon rank-sum, Brunner–Munzel, paired Wilcoxon signed-rank, Kruskal–Wallis, and Friedman/Quade blocked tests.
- Preserved rank-sum distributional versus location-shift interpretation and exact/tie handling; Brunner–Munzel relative-effect orientation, NaN handling and unclipped interval; Pratt convention and Hodges–Lehmann option; Kruskal–Wallis omnibus/chi-square interpretation and formula missingness; and Friedman/Quade complete-block, within-block ranking and post-hoc distinctions.
- Validated all 20 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 21–25.
## 2026-12-20 — Step 216: French translation batch 5

- Translated concepts 21–25 into French: Jonckheere–Terpstra ordered trend, Page's blocked aligned-rank trend, variance-homogeneity tests, two-sample scale tests, and Grubbs' single-outlier test.
- Preserved prespecified group order and exact-versus-normal fallback; complete unreplicated treatment-by-block structure; F/Bartlett/Levene/Fligner–Killeen assumptions and tie handling; Ansari–Bradley scale-ratio interval limitations and Mood sample/tie requirements; and Grubbs type-10 endpoint selection, normality assumption and one-/two-sided p-value behavior.
- Validated all 25 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 26–30.
## 2026-12-20 — Step 217: French translation batch 6

- Translated concepts 26–30 into French: normality tests, Kolmogorov–Smirnov distribution tests, one-sample proportion tests, independent proportion comparisons, and paired categorical-outcome tests.
- Preserved test-specific n limits and calibration; KS fitted-parameter, tie and exact-work-limit caveats; exact binomial versus chi-square/Wilson one-proportion inference; multi-group omnibus versus pairwise Holm adjustment and sparse expected-count cautions; and McNemar/Bowker symmetry, Cochran Q complete-block, and Stuart–Maxwell marginal-homogeneity distinctions.
- Validated all 30 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 31–35.
## 2026-12-20 — Step 218: French translation batch 7

- Translated concepts 31–35 into French: trend test for proportions, exact Poisson-rate test, multiple comparisons, all-pairs group-mean comparisons, and parametric Dunnett many-to-one comparisons.
- Preserved one-degree-of-freedom linear trend and default scores; Poisson exposure units, exact conditional binomial inference and rate-ratio orientation; family-wise versus false-discovery-rate criteria and Hommel constraints; pooled versus unequal-variance post-hoc references and Scheffé contrast inference; and Dunnett control ordering plus implementation-specific simultaneous two-sided p-values.
- Validated all 35 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 36–40.
## 2026-12-20 — Step 219: French translation batch 8

- Translated concepts 36–40 into French: generic p-value adjustment, equivalence/minimal-effect testing, mean TOST, rank-based TOST, and two-proportion equivalence.
- Preserved family-wise versus FDR adjustment assumptions and family-size constraints; EQU versus MET null/alternative direction and dual confidence intervals; mean TOST design-specific Welch/Student/log/bootstrap options and ratio bounds; rank-shift versus mean estimands, Pratt zero handling and approximation limits; and Miettinen–Nurminen/Farrington–Manning/Wald variance and boundary behavior.
- Validated all 40 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 41–45.
## 2026-12-20 — Step 220: French translation batch 9

- Translated concepts 41–45 into French: Mauchly's sphericity test, standardized effect sizes, Cohen's d/Hedges' g, ANOVA eta/omega/epsilon squared, and categorical proportion/table effect sizes.
- Preserved the conventional within-subject contrast-space requirement (X = ~1), Mauchly test dimensionality and epsilon-correction limitations; design-specific standardizers and partial/generalized ANOVA definitions; pooled versus paired d denominators and noncentral-t intervals; and Cohen h/w probability definitions, input normalization requirements and zero-null/zero-margin edge cases.
- Validated all 45 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 46–50.
## 2026-12-20 — Step 221: French translation batch 10

- Translated concepts 46–50 into French: risk differences/ratios and odds ratios, diagnostic test accuracy, time-dependent diagnostic accuracy, linear regression, and ANOVA.
- Preserved risk-versus-odds estimands and case-control limits; diagnostic 2×2 table orientation, target-prevalence dependence, interval methods and zero-cell behavior; competing-risk AUC1/AUC2 control definitions, censoring-weight and iid restrictions, output-scale differences; regression reference-level, coefficient and WLS interpretation; and ANOVA Type I/II/III sums of squares, contrast coding and repeated-measures error strata.
- Validated all 50 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 51–55.
## 2026-12-20 — Step 222: French translation batch 11

- Translated concepts 51–55 into French: repeated/mixed-design ANOVA, estimated marginal means and contrasts, generalized linear models, logistic regression, and Poisson regression.
- Preserved aovEz duplicate/incomplete-cell handling, within-/between-factor ordering and sphericity corrections; reference-grid covariate reduction, averaging weights, contrast direction and ordinal latent scale; GLM family/link and quasi-likelihood/AIC limitations; logistic event-level ordering, binomial link options and separation; and Poisson log-offset, mean-variance assumption, overdispersion and cluster-dependence caveats.
- Validated all 55 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 56–60.
## 2026-12-20 — Step 223: French translation batch 12

- Translated concepts 56–60 into French: quasi-Poisson regression, Gamma regression, negative-binomial regression, cumulative-link ordinal regression, and linear mixed-effects models.
- Preserved quasi-likelihood dispersion scaling and unavailable likelihood-based AIC/LR tests; Gamma strict positivity and inverse-link default; negative-binomial variance parameterization, theta estimation and Poisson limit; ordinal ordered-factor requirement, threshold/link defaults and proportional-odds extensions; and mixed-model random-effect assumptions, REML versus ML use and singular-fit diagnostics.
- Validated all 60 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 61–65.
## 2026-12-20 — Step 223: French translation batch 13

- Translated concepts 61–65 into French: generalized linear mixed models, cumulative-link mixed models, GEE, weighted GLM with sandwich standard errors, and multinomial logistic regression.
- Preserved conditional versus population-average estimands; clmm cumulative equation, threshold/link options, conditional prediction, numerical-Hessian inference and nested likelihood-ratio comparisons; GEE independence/working-correlation and robust-cluster requirements; weighted GLM ids=~1 design, strictly positive weights, HC0 × n/(n−1) covariance and family limitations; and multinomial baseline-category logits, decay penalty and unsupported offsets.
- Validated all 65 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 66–70.
## 2026-12-20 — Step 224: French translation batch 14

- Translated concepts 66–70 into French: beta regression, Tobit regression, quantile regression, robust M/MM regression, and nonlinear least-squares regression.
- Preserved strict (0,1) beta support, mean/precision links and estimation methods; Tobit censoring versus truncation, latent error distributions and limits; quantile versus conditional-mean estimands; M/ MM psi functions, robust starts, leverage and weight restrictions; and nonlinear least-squares initialization, identifiability, Gauss–Newton/port algorithm and bound support.
- Validated all 70 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 71–75.
## 2026-12-20 — Step 225: French translation batch 15

- Translated concepts 71–75 into French: glmnet penalized regression, log-linear contingency-table models, Bradley–Terry paired comparisons, custom maximum-likelihood estimation, and the free1way semiparametric shift model.
- Preserved glmnet alpha/lambda path, penalty-factor and lambda-order implementation details, fold-ID requirements and nested-CV caution; structural versus sampling zeros, loglin/loglm degrees-of-freedom adjustment and convergence defaults; Bradley–Terry reference ability, tie restriction and PQL random effects; BFGS/L-BFGS-B bounds, fixed parameters and numerical-Hessian covariance; and free1way exact permutation limits, logit/Wilcoxon/Kruskal–Wallis special case and MPL_Jeffreys Wald-only inference.
- Validated all 75 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 76–80.
## 2026-12-20 — Step 226: French translation batch 16

- Translated concepts 76–80 into French: projection-pursuit regression, Tukey's resistant line, median polish, log-rank/weighted log-rank tests, and Cox proportional-hazards regression.
- Preserved data-driven ridge-function interpretation and implementation-specific numerical differences; resistant-line outer-thirds/iteration and infinite-y handling; median-polish eps/iteration defaults and missing/infinite-cell behavior; G-rho pooled-KM weighting and independent-group assumptions; and Cox Efron ties, timefix, start<stop counting-process condition, robust/model-based SE separation and cause-specific hazard interpretation under competing risks.
- Validated all 80 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 81–85.
## 2026-12-20 — Step 227: French translation batch 17

- Translated concepts 81–85 into French: time-dependent Cox models, Cox mixed-effects/frailty models, competing-risk cumulative incidence and Fine–Gray regression, Gray's test, and parametric survival regression.
- Preserved counting-process (start, stop] risk sets, tmerge first-call/ID matching and tied-time update rules; coxme Gaussian frailty, sparse approximation and exact tie handling; Aalen–Johansen versus Fine–Gray subdistribution estimands, censoring weights and crr convergence; Gray rho weighting and strata-only-test behavior; and AFT time-ratio interpretation, supported censoring types and Weibull/t defaults.
- Validated all 85 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 86–90.
## 2026-12-20 — Step 228: French translation batch 18

- Translated concepts 86–90 into French: restricted mean survival time (RMST), proportional-hazards diagnostics, meta-analysis effect-size calculation, fixed/equal- and random-effects meta-analysis, and meta-regression/subgroup analysis.
- Preserved common follow-up support for tau and 0/1 arm coding; cox.zph processed-row, event, global-test and robust-variance restrictions; escalc's 13 runtime measures, log-scale transformations, continuity-correction policies and drop00 NaN behavior; REML default, positive within-study variances and confidence versus prediction intervals; and study-level moderator alignment, ecological-fallacy limits, subgroup Q.b/Q.w and tauCommon behavior.
- Validated all 90 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 91–95.
## 2026-12-20 — Step 229: French translation batch 19

- Translated concepts 91–95 into French: three-level/multilevel meta-analysis, multivariate meta-analysis, network meta-analysis, sparse/rare-event meta-analysis, and funnel plots/small-study-effect diagnostics.
- Preserved nested variance components versus within-study sampling covariance; V versus true-effect covariance and vcalc positive-definiteness; network connectedness, transitivity/consistency, tau² runtime default, multi-arm dependence and additive component-model restrictions; Mantel–Haenszel/Peto common-effect versus GLMM estimands and add/drop00 behavior; and metabias minimum-study requirements, binary-method default caution and trim-and-fill L0/REML assumptions.
- Validated all 95 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 96–100.
## 2026-12-20 — Step 230: French translation batch 20

- Translated concepts 96–100 into French: influence/sensitivity diagnostics, meta-analysis heterogeneity, robust variance estimation for meta-analysis, Bland–Altman agreement analysis, and categorical-rater agreement.
- Preserved leave-one-out and cumulative refit defaults/order; Cochran Q, tau², I² and prediction-interval interpretations; CR1/CR2 corrections and independent-cluster requirements; Bland–Altman sign convention, agreement limits and repeated-measures confidence-interval differences; and Cohen/Fleiss kappa, Kendall W, category ordering and tie-correction behavior.
- Validated all 100 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 101–105.
## 2026-12-20 — Step 231: French translation batch 21

- Translated concepts 101–105 into French: intraclass correlation coefficient, internal consistency of multi-item scales, method-comparison regression, ROC/AUC diagnostics, and nearest-neighbour matching.
- Preserved ICC one-/two-way and agreement/consistency variants with their missing-data paths; alpha/omega factor assumptions and defaults; Deming error-variance ratio, Passing–Bablok and interval defaults; ROC class ordering, marker direction, partial-AUC specificity axis and DeLong/bootstrap/Venkatraman requirements; and matching score, ATT/ATC/ATE, no-replacement and balance conditions.
- Validated all 105 French entries against English for exact ID order, field-key parity, non-empty required strings/arrays and locale metadata. No empty fields or translation placeholders were found.
- Result: zero structural issues. Next: translate concepts 106–110.

## 2026-12-20 — Step 232: French translation batch 22

- Translated concepts 106–110 into French: propensity-score/balancing weights, causal mediation, simple slopes and Johnson–Neyman analysis, principal components analysis, and Mahalanobis distance.
- Preserved ATE/ATT/ATC/ATO target populations and overlap/stabilization limitations; ACME/ADE/tau definitions and sequential ignorability assumptions; moderator-row alignment and implementation-specific t/z reference distinctions; covariance-versus-correlation PCA, divisor-n convention and rotation interpretation; and squared-distance, covariance-inversion and finite-sample chi-square caveats.
- Added the five entries in English ID order, retaining all required locale fields and stable IDs. French now contains 110/168 entries.
- Next: translate concepts 111–115.

## 2026-12-20 — Step 233: French translation batch 23

- Translated concepts 111–115 into French: cluster analysis, multidimensional scaling, maximum-likelihood factor analysis, linear discriminant analysis, and naive Bayes classification.
- Preserved the distinctions among hierarchical/k-means/one-dimensional ckmeans; metric, non-metric and Sammon stress criteria; common-factor versus total-variance PCA; LDA common-covariance and prior assumptions; and naive Bayes conditional independence, smoothing, missing-level and posterior-calibration limitations.
- Added five entries in the exact English ID order with all required locale fields. French now contains 115/168 entries.
- Next: translate concepts 116–120.

## 2026-12-20 — Step 234: French translation batch 24

- Translated concepts 116–120 into French: canonical correlation, correspondence analysis/MCA, MANOVA, Shewhart control charts, and CUSUM/EWMA charts.
- Preserved the two-block canonical association and rank limitations; chi-square profile geometry and MCA inertia variants; MANOVA's four related statistics and sequential Type I hypotheses; Shewhart chart/data-type selection and control-versus-specification limits; and CUSUM/EWMA state continuation, parameter defaults and OC beta versus average-run-length distinction.
- Added five entries in exact English ID order with all required locale fields. French now contains 120/168 entries.
- Next: translate concepts 121–125.

## 2026-12-20 — Step 235: French translation batch 25

- Translated concepts 121–125 into French: Hotelling T-squared control charts, binomial/Poisson overdispersion testing, Pareto frequency charts, process capability indices, and one-/two-sample z tests with known population standard deviations.
- Preserved the phase-I/phase-II reference distributions and covariance requirements; the one-sided overdispersion null and implementation-specific missing/type behavior; Pareto frequency versus severity and zero-total edge cases; process stability versus specification limits and normal-model capability interpretation; and known population SD versus estimated sample SD, independent-group design and one-sided intervals.
- Added five entries in exact English ID order with all required locale fields. French now contains 125/168 entries.
- Next: translate concepts 126–130.

## 2026-12-20 — Step 236: French translation batch 26

- Translated concepts 126–130 into French: clinical/epidemiological trial-planning overview, classical power/sample-size calculations, local regression/kernel smoothing, smoothing/interpolation splines, and time-series forecasting models.
- Preserved design-specific output units and allocation conventions; distinct pwr effect-size scales and free1way assumptions; local-neighborhood/span/bandwidth defaults and inferential limitations; smoothing versus exact interpolation; and time ordering, rolling-origin validation, seasonal-frequency, prediction-interval and external-regressor requirements.
- Added five entries in exact English ID order with all required locale fields. French now contains 130/168 entries.
- Next: translate concepts 131–135.

## 2026-12-20 — Step 237: French translation batch 27

- Translated concepts 131–135 into French: autocorrelation/cross-correlation, autoregressive models, classical/STL decomposition, missing time-series interpolation, and time-series outlier detection/cleaning.
- Preserved lag orientation and Box-test degrees of freedom; AR versus ARIMA scope and stationarity constraints; component extraction and cycle requirements; interpolation versus missingness modelling; and robust seasonal screening, zero-based flagged positions, replacement uncertainty and the risk of erasing real events.
- Added five entries in exact English ID order with all required locale fields. French now contains 135/168 entries.
- Next: translate concepts 136–140.

## 2026-12-20 — Step 238: French translation batch 28

- Translated concepts 136–140 into French: Williams/Shirley–Williams dose-versus-control tests, unit-root/stationarity tests, multivariate cointegration, spectral analysis/periodograms, and time-series nonlinearity tests.
- Preserved parametric versus rank-based dose procedures and runtime permutation default; opposite unit-root/stationarity nulls and deterministic/lag choices; Phillips–Ouliaris series-count and p-value-table bounds; spectral preprocessing and white-noise reference interpretation; and randomized White-test reproducibility/lag assumptions.
- Added five entries in exact English ID order with all required locale fields. French now contains 140/168 entries.
- Next: translate concepts 141–145.

## 2026-12-20 — Step 239: French translation batch 29

- Translated concepts 141–145 into French: binary-sequence runs test, independent-group rank post-hoc comparisons, blocked Friedman post-hoc comparisons, pairwise Wilcoxon tests, and multiclass ROC analysis.
- Preserved conditional-on-counts randomness null and normal approximation; method-specific rank estimands/tie adjustments; complete unreplicated block requirements and Nemenyi/Conover references; paired alignment, Pratt zeros and final-comparison method label; and Hand–Till pairwise averaging, class/score orientation and distinction from one-versus-rest AUC.
- Added five entries in exact English ID order with all required locale fields. French now contains 145/168 entries.
- Next: translate concepts 146–150.

## 2026-12-20 — Step 240: French translation batch 30

- Translated concepts 146–150 into French: mean-estimation precision, proportion-estimation precision, survival/event-rate trial planning, paired-binary sample-size planning, and phase-II/group-sequential designs.
- Preserved precision versus power, relative/absolute error and distinct finite-population corrections; apparent versus true prevalence under imperfect tests; participants versus events and Cox versus exponential group-size conventions; discordant-pair inputs and exact search limits; and interim information fractions, stopping boundaries and selection-probability tie behavior.
- Added five entries in exact English ID order with all required locale fields. French now contains 150/168 entries.
- Next: translate concepts 151–155.

## 2026-12-20 — Step 241: French translation batch 31

- Translated concepts 151–155 into French: intermittent-demand forecasting, forecast evaluation/comparison, comparative binary-outcome meta-analysis, two-group continuous-outcome meta-analysis, and correlation-coefficient meta-analysis.
- Preserved Croston/SBA/SBJ corrections and terminal-demand convention; held-out/rolling-origin evaluation and horizon-dependent Diebold–Mariano variance; binary effect-measure-specific zero-study inclusion and REML; raw versus standardized mean effects and ROM positivity; and Fisher-z versus direct-correlation variance/sample-size requirements.
- Added five entries in exact English ID order with all required locale fields. French now contains 155/168 entries.
- Next: translate concepts 156–160.

## 2026-12-20 — Step 242: French translation batch 32

- Translated concepts 156–160 into French: comparative incidence-rate meta-analysis, single-proportion meta-analysis, structural/state-space time-series models, single-group mean meta-analysis, and single-group incidence-rate meta-analysis.
- Preserved person-time versus participant denominators and Mantel–Haenszel continuity rules; inverse-variance PLOGIT versus the separate GLMM implementation; filtered versus smoothed versus forecast states and StructTS/Kalman initialization restrictions; single-group means versus comparative mean differences; and transformation-specific zero-count corrections and person-time validation caveats.
- Added five entries in exact English ID order with all required locale fields. French now contains 160/168 entries.
- Next: translate concepts 161–165.

## 2026-12-20 — Step 243: complete French translation

- Translated concepts 161–168 into French: single-proportion logistic-GLMM meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression, running-median smoothers, rank-based many-to-one comparisons, Friedman blocked many-to-one comparisons, and pairwise t tests.
- Preserved GLMM logit-scale heterogeneity; Sobel versus Monte-Carlo uncertainty and causal limits; moderated ACME index and moderator-value conventions; monotonicity constraints; runmed missing-value action; control-ordering and tie-corrected rank procedures; complete-block requirements; and paired alignment/pooled-variance restrictions.
- French now contains all 168/168 entries in the exact English ID order, with all required locale fields. Translation is complete; automated parity validation and terminology review remain.
- Next: include French in the repeatable validator, then run a full cross-locale structural check before starting Brazilian Portuguese.

## 2026-12-20 — Step 244: French locale parity validation

- Added fr to the repeatable validator's companion-locale list and updated the data-format README to mark French complete and Brazilian Portuguese outstanding.
- Ran an in-session cross-file validation against the branch contents: 168 concepts, 923 export-audit entries, and 168 entries each in English, Japanese, Simplified Chinese, Korean, Spanish, German and French.
- Checked unique concept/English IDs, exact locale ID order and count, all required text fields and non-empty arrays, locale metadata, related-ID resolution and concept export names against the API audit. Result: **0 errors**.
- This reproduces the structural/cross-file checks in the repository validator, but is not a local node docs/beginner-guides/validate.mjs execution. The committed validator now includes French for the next repository-side run.
- Next: author Brazilian Portuguese in batches, then add it to the validator and repeat the full eight-locale check.

## 2026-12-20 — Step 245: Brazilian Portuguese translation pilot

- Created the pt-BR locale file and translated concepts 1–10: independent/paired t tests, contingency-table association, Kaplan–Meier survival, two-group mean power, one-sample t, goodness-of-fit, location/spread, distribution shape and distribution plots.
- Preserved the Welch default and mean-difference orientation; paired-difference assumptions; Fisher/Boschloo/Pearson distinctions; censoring and counting-process risk sets; sample-size units; p-value interpretation; and implementation-specific summary/plot defaults.
- The new locale follows the schema envelope and English ID order for the first 10 entries. Portuguese translation is in progress (10/168); full parity is not yet expected.
- Next: translate concepts 11–20.

## 2026-12-20 — Step 246: Brazilian Portuguese translation batch 2

- Translated concepts 11–20 into Brazilian Portuguese: frequency/proportion tables, exploratory outlier flags, correlation, partial correlation, ordinal association, independent Wilcoxon, Brunner–Munzel, paired Wilcoxon, Kruskal–Wallis, and Friedman/Quade.
- Preserved denominator and missing-category handling; descriptive outlier flags versus model influence; Pearson/Spearman/Kendall estimands; partial adjustment and matrix completeness; latent-normal assumptions versus gamma concordance; and the distinct null/interpretation of independent, relative-effect, paired and blocked rank procedures.
- Portuguese now contains 20/168 entries in exact English ID order. Next: translate concepts 21–30.

## 2026-12-20 — Step 247: Brazilian Portuguese translation batch 3

- Translated concepts 21–30 into Brazilian Portuguese: Jonckheere–Terpstra ordered trend, Page's blocked trend, variance-homogeneity tests, two-sample scale tests, Grubbs' single-outlier test, normality tests, Kolmogorov–Smirnov distribution tests, one-sample proportions, independent proportions, and paired categorical outcomes.
- Preserved ordered-factor and exact/normal inference behavior; complete-block requirements; F/Bartlett/Levene/Fligner distinctions; Ansari–Bradley/Mood scale targets; Grubbs normality and endpoint conventions; test-specific sample-size limits and null hypotheses; KS parameter-estimation/tie caveats; and independent versus paired proportion designs.
- Portuguese now contains 30/168 entries in exact English ID order. Next: translate concepts 31–40.

## 2026-12-20 — Step 248: Brazilian Portuguese translation batch 4

- Translated concepts 31–40 into Brazilian Portuguese: proportion trend, exact Poisson rate, multiple-comparison framework, all-pairs mean comparisons, parametric many-to-one comparisons, generic p-value adjustment, equivalence/MET overview, mean TOST, rank-based TOST, and two-proportion equivalence.
- Preserved ordered-score trend versus omnibus testing; event-count/person-time denominators and exact conditional inference; family-wise versus FDR criteria; pooled versus unequal-variance post-hoc methods; Dunnett shared-control conventions; EQU versus MET null/alternative direction; dual 90% intervals at alpha 0.05; and design-specific estimands and margins.
- Portuguese now contains 40/168 entries in exact English ID order. Next: translate concepts 41–50.

## 2026-12-20 — Step 249: Brazilian Portuguese translation batch 5

- Translated concepts 41–50 into Brazilian Portuguese: Mauchly's sphericity test, standardized effect sizes, Cohen's d/Hedges' g, ANOVA eta/omega/epsilon squared, categorical effect sizes, risk/odds measures, diagnostic accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA.
- Preserved the nonstandard API contrast-space default for Mauchly; design-specific denominators and one-term ANOVA naming; raw versus standardized effects; risk/odds orientation and case-control limits; time-dependent competing-risk AUC/control definitions; and regression/ANOVA model assumptions and sums-of-squares types.
- Portuguese now contains 50/168 entries in exact English ID order. Next: translate concepts 51–60.

## 2026-12-20 — Step 250: Brazilian Portuguese translation batch 6

- Translated concepts 51–60 into Brazilian Portuguese: repeated/mixed-design ANOVA, estimated marginal means, GLMs, logistic, Poisson, quasi-Poisson, Gamma and negative-binomial regression, ordinal regression, and linear mixed-effects models.
- Preserved subject-level dependence and sphericity; reference-grid weights and latent ordinal scale; family/link compatibility; event coding and offsets; quasi-likelihood versus full likelihood; Gamma's inverse-link default; theta estimation and Poisson limit; proportional-odds and factor-order requirements; and REML/ML and singular-fit interpretation.
- Portuguese now contains 60/168 entries in exact English ID order. Next: translate concepts 61–70.

## 2026-12-20 — Step 251: Brazilian Portuguese translation batch 7

- Translated concepts 61–70 into Brazilian Portuguese: generalized linear mixed models, cumulative-link mixed models, GEE, weighted GLM, multinomial logistic regression, beta regression, Tobit, quantile regression, robust M/MM regression and nonlinear least squares.
- Preserved conditional versus marginal estimands; proportional-odds and threshold structure; working-correlation versus random-effects distinctions; simple weighted-design HC0 correction and unsupported survey structures; reference-category coding; strict (0,1) beta response; censoring versus truncation; quantile-specific coefficients; leverage limitations; and nonlinear identifiability/initialization constraints.
- Portuguese now contains 70/168 entries in exact English ID order. Next: translate concepts 71–80.

## 2026-12-20 — Step 252: Brazilian Portuguese translation batch 8

- Translated concepts 71–80 into Brazilian Portuguese: glmnet penalized regression, log-linear contingency models, Bradley–Terry paired comparisons, custom maximum likelihood, free1way semiparametric shifts, projection pursuit, Tukey resistant line, median polish, weighted log-rank tests and Cox regression.
- Preserved family/penalty/fold choices and implementation defaults; hierarchical margins and structural versus sampling zeros; relative abilities and reference constraints; numerical Hessian limitations; free1way permutation exactness; projection non-uniqueness; robust line scope; median decomposition; G-rho weighting; and Cox proportional-hazards, robust-variance and competing-risk interpretations.
- Portuguese now contains 80/168 entries in exact English ID order. Next: translate concepts 81–90.

## 2026-12-20 — Step 253: Brazilian Portuguese translation batch 9

- Translated concepts 81–90 into Brazilian Portuguese: time-dependent Cox models, Cox frailty/mixed effects, competing-risk cumulative incidence and Fine–Gray, Gray's test, parametric survival regression, RMST, proportional-hazards diagnostics, meta-analysis effect-size calculation, fixed/random-effects meta-analysis, and meta-regression/subgroups.
- Preserved start/stop risk-set boundaries and no-look-ahead requirements; conditional versus marginal frailty effects; Aalen–Johansen/Fine–Gray estimands and censoring weights; Gray versus log-rank; AFT time ratios and censoring types; RMST horizon; Schoenfeld diagnostics; study-level yi/vi transformations and corrections; tau-squared/prediction interpretation; and ecological-fallacy limitations.
- Portuguese now contains 90/168 entries in exact English ID order. Next: translate concepts 91–100.

## 2026-12-20 — Step 254: Brazilian Portuguese translation batch 10

- Translated concepts 91–100 into Brazilian Portuguese: three-level/multilevel meta-analysis, multivariate meta-analysis, network meta-analysis, sparse binary meta-analysis, publication-bias diagnostics, influence/sensitivity analysis, heterogeneity, robust variance estimation, Bland–Altman agreement, and categorical agreement.
- Preserved effect nesting versus sampling covariance; connected-network/transitivity/consistency assumptions; common-effect MH/Peto versus raw-count GLMM; funnel asymmetry versus publication-bias causation; leave-one-out defaults; tau²/I²/prediction distinctions; cluster-robust degrees of freedom; repeated-measure agreement variants; and kappa/Kendall-W estimands and category ordering.
- Portuguese now contains 100/168 entries in exact English ID order. Next: translate concepts 101–110.

## 2026-12-20 — Step 255: Brazilian Portuguese translation batch 11

- Translated concepts 101–110 into Brazilian Portuguese: intraclass correlation, internal consistency, method-comparison regression, ROC/AUC, matching, propensity weighting, causal mediation, interaction probing, PCA and Mahalanobis distance.
- Preserved ICC model/target/single-average distinctions; alpha/omega factor-model dependence; Deming error-variance orientation and paired-data requirements; ROC class/direction and partial-AUC conventions; ATT/ATC/ATE targets; mediation identification assumptions; moderator-row alignment and t/z reference behavior; covariance-versus-correlation PCA; and squared-distance/covariance validity limits.
- Portuguese now contains 110/168 entries in exact English ID order. Next: translate concepts 111–120.

## 2026-12-20 — Step 256: Brazilian Portuguese translation batch 12

- Translated concepts 111–120 into Brazilian Portuguese: cluster analysis, multidimensional scaling, maximum-likelihood factor analysis, LDA, naive Bayes, canonical correlation, correspondence analysis/MCA, MANOVA, Shewhart charts and CUSUM/EWMA charts.
- Preserved linkage/algorithm and one-dimensional ckmeans constraints; classical/non-metric/Sammon stress distinctions; common-factor versus PCA assumptions; LDA priors and covariance rank; naive Bayes conditional independence and missing-level behavior; canonical set-rank limits; MCA inertia variants; MANOVA Type I term ordering; control-limit versus specification-limit distinction; and CUSUM/EWMA state continuation/OC beta caveats.
- Portuguese now contains 120/168 entries in exact English ID order. Next: translate concepts 121–130.

## 2026-12-20 — Step 257: Brazilian Portuguese translation batch 13

- Translated concepts 121–130 into Brazilian Portuguese: Hotelling T² control charts, binomial/Poisson overdispersion, Pareto charts, process capability, known-SD z tests, trial-planning overview, classical power calculations, local/kernel smoothing, smoothing/interpolation splines and time-series forecasting.
- Preserved phase-I/phase-II reference limits and covariance requirements; one-sided overdispersion and zero-variance cases; frequency versus severity in Pareto; process stability versus specification limits; known population SD versus estimated SD; distinct trial-planning units and margins; pwr effect-size scales; local-smoother defaults; interpolation versus denoising; and rolling-origin validation, seasonality and external-regressor constraints.
- Portuguese now contains 130/168 entries in exact English ID order. Next: translate concepts 131–140.

## 2026-12-20 — Step 258: Brazilian Portuguese translation batch 14

- Translated concepts 131–140 into Brazilian Portuguese: ACF/PACF/cross-correlation and Box tests, autoregressive models, classical/STL/MSTL decomposition, missing-value interpolation, time-series outlier cleaning, Williams/Shirley–Williams dose-control tests, unit-root/stationarity tests, cointegration, spectral analysis and nonlinear-dependence tests.
- Preserved lag orientation and Box-test degrees of freedom; AR versus ARIMA and stationarity; decomposition cycle requirements; deterministic interpolation limitations; robust seasonal outlier screening and risk of erasing real events; parametric versus rank-based dose procedures; opposite unit-root/stationarity nulls; Phillips–Ouliaris p-value bounds; spectral reference-band meaning; and randomized White-test reproducibility.
- Portuguese now contains 140/168 entries in exact English ID order. Next: translate concepts 141–150.

## 2026-12-20 — Step 259: Brazilian Portuguese translation batch 15

- Translated concepts 141–150 into Brazilian Portuguese: binary-sequence runs test, independent-group rank all-pairs post-hoc methods, blocked Friedman all-pairs comparisons, pairwise Wilcoxon tests, multiclass ROC, mean/proportion estimation precision, survival/event-rate planning, paired-binary planning and phase-II/group-sequential designs.
- Preserved conditional-on-counts randomness null and normal approximation; method-specific rank statistics/tie handling and complete-block requirements; paired versus independent Wilcoxon and final-comparison method label; Hand–Till pairwise AUC versus one-versus-rest; precision versus power and distinct finite-population corrections; participants versus events; discordant-pair exact-search limits; and interim information fractions/stopping-boundary assumptions.
- Portuguese now contains 150/168 entries in exact English ID order. Next: translate concepts 151–160.

## 2026-12-20 — Step 260: Brazilian Portuguese translation batch 16

- Translated concepts 151–160 into Brazilian Portuguese: intermittent-demand forecasting, forecast evaluation, comparative binary meta-analysis, two-group continuous meta-analysis, correlation meta-analysis, comparative incidence-rate meta-analysis, single-proportion meta-analysis, structural/state-space time series, single-group mean meta-analysis and single-group incidence-rate meta-analysis.
- Preserved Croston/SBA/SBJ corrections and terminal-demand convention; rolling-origin evaluation and horizon-dependent Diebold–Mariano variance; effect-measure-specific zero-study handling; raw/SMD/ROM distinctions; Fisher-z versus direct-correlation variance; person-time denominators; inverse-variance versus GLMM single-proportion methods; filtered versus smoothed versus forecast states; and group-only rather than comparative estimands for the final two concepts.
- Portuguese now contains 160/168 entries in exact English ID order. Next: translate concepts 161–168, then run full locale parity validation and add pt-BR to the validator.

## 2026-12-20 — Step 261: complete Brazilian Portuguese translation

- Translated concepts 161–168 into Brazilian Portuguese: single-proportion logistic-GLMM meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression, running-median smoothers, rank-based many-to-one comparisons, Friedman blocked many-to-one comparisons and pairwise t tests.
- Preserved GLMM logit-scale heterogeneity; Sobel versus Monte Carlo uncertainty and causal limits; conditional ACME and moderator conventions; monotonicity constraints; runmed missing-value action; control ordering and simultaneous rank procedures; complete-block requirements; and paired alignment/pooled-variance restrictions.
- Brazilian Portuguese now contains all 168/168 entries in exact English ID order. Translation is complete; validator integration and cross-locale checks remain.
- Next: add pt-BR to the repeatable validator and run the complete eight-locale structural/cross-file validation.

## 2026-12-20 — Step 262: Brazilian Portuguese parity validation

- Added pt-BR to the repeatable validator and updated the README to mark all seven companion locales complete.
- Ran an in-session cross-file validation against the branch contents: 168 concepts, 923 export-audit entries, and 168 entries each in English, Japanese, Simplified Chinese, Korean, Spanish, German, French and Brazilian Portuguese.
- Checked unique concept/English IDs, exact locale ID order and count, locale metadata, all required non-empty text/arrays, related-ID resolution and concept export names against the API audit. Result: **0 errors**.
- This reproduces the structural/cross-file checks in the repository validator, but is not a local node docs/beginner-guides/validate.mjs execution. The committed validator now includes all seven companion locales for a repository-side run.
- Next: perform a terminology and translation-quality pass across French and Brazilian Portuguese, then review final branch status and outstanding validation limitations.

## 2026-12-20 — Step 263: French/Portuguese terminology review

- Reviewed the completed French and Brazilian Portuguese locale files for duplicate sentences within required explanatory arrays and likely untranslated English prose. No exact duplicate sentences were found; the small Portuguese heuristic hits were false positives caused by ordinary Portuguese function words and retained code identifiers.
- Added TRANSLATION_GLOSSARY.md with preferred equivalents for core statistical terminology in French and Brazilian Portuguese, including estimands, survival, meta-analysis, regression and uncertainty terms. Linked it from the data-format README.
- Confirmed the README locale list formatting is clean after correcting a literal newline escape introduced during the previous update.
- This is a consistency pass, not a native-speaker editorial certification. A native-language review remains valuable for idiom and regional terminology.
- Next: inspect branch diff/status and confirm all commits are on work/beginner-guides-data only.

## 2026-12-20 — Step 264: final locale and branch-scope audit

- Extended PROGRESS.md with the eight-locale completion checkpoint and remaining quality gates.
- Re-ran the validator's full structural logic against branch contents, including exact allowed/required keys for concepts, nested data contracts, source references, review metadata and locale entries; controlled vocabularies; all 923 audit decisions and summary counts; all related IDs and exports; exact eight-locale ID order and non-empty text/arrays.
- Result: **0 errors** — 168 concepts; 923 exports (383 method, 394 support, 146 context-only); 168 entries in each of en, ja, zh-CN, ko, es, de, fr and pt-BR.
- Compared work/beginner-guides-data against main. Every changed path is under docs/beginner-guides/; no application source paths are changed by this work. All file updates were committed directly to the requested work branch.
- The validator's logic was executed in-session against fetched branch files; a local Node.js process was not available here, so node docs/beginner-guides/validate.mjs remains an environment-native confirmation step.
- Next: continue editorial review of the eight language datasets, prioritizing terminology drift, mistranslated statistical distinctions and awkward phrasing; do not mark statistical content as reviewed solely because structural checks pass.

## 2026-12-20 — Step 265: Portuguese title and terminology refinement

- Reviewed all 168 French and Brazilian Portuguese titles against the English concept order; none remained untranslated verbatim.
- Refined the Brazilian Portuguese title for the runs test to “Teste de sequências (runs) para uma sequência binária” to avoid an English-only title and make the method clearer; refined pairwise t-test wording to distinguish “por pares” from a paired-sample test.
- Replaced the ambiguous Portuguese “base temporal” wording in the Poisson rate caution with “tempo de exposição” and added the preferred runs-test terms to the multilingual glossary.
- Next: continue a targeted review of technical prose and then re-run the full structural checks after the final text edits.

## 2026-12-20 — Step 266: post-edit structural and scope recheck

- Re-ran exact-key and cross-file checks after the Portuguese title/terminology refinements. Result: **0 errors** across 168 concepts, 923 API exports and eight locales (168 entries each).
- Rechecked branch comparison against main: 21 changed files, all under docs/beginner-guides/. No application source files changed.
- The branch comparison reports divergence from main (1 commit behind and 1,226 commits ahead); this reflects the existing branch history and is not a merge or rebase. No other branch was modified by these updates.
- Remaining gates are explicit: run the committed validator under Node.js in a repository checkout and obtain native-speaker editorial review. The in-session structural checks do not certify statistical correctness or idiomatic translation.
- Next: continue the final editorial pass, preserve the draft review status until substantive statistical review is complete, and avoid merging/rebasing without instruction.

## 2026-12-20 — Step 267: Brazilian Portuguese state-space terminology

- Standardized state-space terminology across the Portuguese locale to “modelo de espaço de estados” / “modelos de espaço de estados”, correcting title and prose grammar rather than retaining a literal compound calque.
- Added the state-space equivalent to the French/Portuguese terminology glossary.
- Next: continue targeted review of domain-specific terms and repeat structural checks after wording updates.

## 2026-12-20 — Step 268: remove redundant localized explanations

- Reviewed high-overlap sentences in French and Brazilian Portuguese across assumptions, interpretation and cautions.
- Removed repeated statements about the Brunner–Munzel default alternative, beta-regression link defaults, Gray-test group/strata behavior and the proportional-hazards diagnostic time transform. In Portuguese also consolidated repeated sample-size/NaN handling, quasi-family likelihood/AIC caveats and multivariate-meta-analysis covariance warnings.
- Kept distinct method-specific explanations where the shared vocabulary reflected different statistical points (for example, ADF versus KPSS null hypotheses and binomial versus Poisson overdispersion alternatives).
- Next: scan for remaining near-duplicates and rerun exact structural/cross-file validation.

## 2026-12-20 — Step 269: redundancy pass and validation

- Re-scanned French and Brazilian Portuguese required text arrays for near-duplicate sentences. Removed redundant repetitions in Brunner–Munzel interpretation/assumptions, beta-regression link defaults, Gray-test group/strata behavior, Cox PH diagnostic defaults, quasi-family likelihood caveats and multivariate meta-analysis covariance cautions.
- Remaining high-overlap pairs were retained because they state distinct facts (for example, Fisher versus Pearson, ADF versus KPSS, binomial versus Poisson overdispersion, and mediator versus outcome paths).
- Re-ran exact-key and cross-file validation after the edits: **0 errors** across 168 concepts, 923 exports and all eight locales (168 entries each).
- Next: continue the translation editorial pass, then verify final branch HEAD and report the current committed state without merging or rebasing.

## 2026-12-20 — Translation review manual

- Added `TRANSLATION_REVIEW_MANUAL.md` for independent review of all seven translations against English (168 concepts per locale).
- The manual defines per-concept/per-field coverage, statistical-semantic checks, locale and terminology checks, severity levels, evidence requirements, actionable replacement proposals, and an explicit review-only/no-edit rule.
- It requires separate locale reports and prevents a locale from being marked passed when any concept is unreviewed or blocked.
- No translation data was changed in this step.
