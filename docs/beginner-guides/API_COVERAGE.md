# Public API coverage audit

Status: **first-pass catalogue classification and concept mapping complete; statistical/content review remains open**

## Source of truth

The rStats.js repository's `spec/rstats-cs/catalog.json` contains **923 public-function contract entries** across 18 areas. The adjacent `spec/rstats-cs/README.md` states that the catalogue covers every public function and describes the scaffold/verification status of those contracts. This catalogue is a function inventory, not a list of 923 distinct statistical methods.

A snapshot of every catalogue entry (function ID, export name, area, contract path and source status) is preserved in `EXPORT_AUDIT.json`. All entries begin as `review_required`; this avoids silently treating an area label or function name as proof that an export is a standalone method.

## Area-level triage

| rStats.js area | Exports | Initial treatment for this project | Reason / examples |
|---|---:|---|---|
| hypothesis-tests | 287 | Mixed: method candidates plus model, effect-size, diagnostic, power, post-fit and helper exports | Contains t/rank/proportion/contingency tests, ANOVA, survival, meta-analysis, ROC, agreement, diagnostics, effect sizes and trial planning. Must classify export by export. |
| distributions | 127 | Mostly support/context only | Probability density, CDF, quantile, random generation, and distribution-specific helpers support inference; explain a distribution only when it is itself the research target. |
| descriptive | 72 | Mixed | Descriptive summaries, contingency tables, density/ECDF/histogram, control charts and median polish are user-facing; data reshaping, missingness and grouping helpers are support. |
| regression | 91 | Mixed: model families plus fitting/post-fit helpers | Candidate models include beta, Tobit, ordinal, multinomial, robust, nonlinear, quantile, penalized, GEE, negative-binomial, log-linear and paired-comparison models. Summary/predict/interval helpers attach to those concepts. |
| mixed | 23 | Mixed: model families plus post-fit helpers | Linear/generalized/ordinal mixed models and Cox mixed-effects models are candidates; summaries, predictions, confidence intervals, simulation and bootstrap helpers attach to their models. |
| multivariate | 30 | Mixed | PCA, MANOVA, LDA, canonical correlation, correspondence analysis, clustering and ordination are candidates; distance/covariance/rotation/prediction helpers may be contextual. |
| timeseries | 102 | Mixed | ARIMA/ETS/forecasting, decomposition, spectral analysis, state-space/Kalman methods, unit-root tests and diagnostics are candidates; kernels, transformations and calendar helpers need review. |
| smoothing | 25 | Mixed | LOESS, smoothing splines, kernel smoothing, running robust smoothers, isotonic regression and projection pursuit are candidates; spline-basis/interpolation helpers may be contextual. |
| causal | 13 | Mixed | Matching, weighting, mediation and conditional-effect procedures are candidates; balance and weight diagnostics support design assessment. |
| emmeans | 12 | Mostly post-model inferential concepts and supporting operations | Estimated marginal means, trends, contrasts and joint tests deserve explanations; reference-grid and scale-conversion operations support them. |
| numerics | 19 | Mostly support/context only | General optimizers, derivatives, interpolation and integration are computational building blocks; model-specific likelihood estimation is covered with its model when appropriate. |
| linalg | 42 | Support/context only | Matrix decompositions and operations underpin multivariate and regression methods but are not standalone beginner analysis choices. |
| special | 25 | Support/context only | Special mathematical functions. |
| plot | 29 | Support/context only | Plot-data builders render results from methods; they are not statistical procedures themselves. |
| io | 13 | Support/context only | Data import and labelled-column conversion. |
| format | 6 | Excluded | Result formatting and printing. |
| locales | 6 | Excluded | Translations for result formatting, not the new method explanations. |
| generalized-linear-models | 1 | Method candidate | The core `glm` fit is a model family whose explanations must be split by response type/link where interpretation differs. |

## Important implications

- The guide chapters are worked examples, not a complete API inventory. The 923-entry catalogue is the reconciliation checklist.
- A single export can serve several concepts or overloads; several exports can belong to one concept. The mapping must be many-to-many where necessary.
- A model's `Summary`, `Predict`, `Confint`, `Anova`, diagnostics and plot-data functions are usually attached to the model concept, not given duplicate standalone explanations.
- Some exports in the broad `hypothesis-tests` area are not tests in the narrow sense (for example model fits, confidence intervals, meta-analysis and trial design calculators). Area names must not dictate the final classification.
- No API behavior is inferred from the catalogue scaffold alone. For every method concept, consult the relevant public contract, TSDoc/API reference and guide/paper where required. The rStats-CS README warns that many of its 923 contracts are scaffolds and that semantic fields can be pending.

## Completion rule

Do not mark the inventory complete until all 923 source entries have one of:
- `method`: mapped to one or more stable concept IDs;
- `support`: a reusable implementation/support operation, with its parent concept if relevant;
- `context_only`: referenced in explanations but not a selectable method;
- `excluded`: deliberately out of scope with a written reason.

No `review_required` entry may remain at the end of Stage 1.


## First-pass function-level triage (2026-12-20)

All 923 catalogue entries now have a preliminary disposition and every method candidate is mapped to one or more stable concept IDs recorded in `INVENTORY.md`:

| Disposition | Count | Meaning at this stage |
|---|---:|---|
| method | 383 | Public exports mapped to 167 unique semantic method concepts. This count is exports, not distinct methods. |
| support | 394 | Data, model-post-fit, diagnostics, plotting, import, formatting, matrix, basis-construction or other support operations. |
| context_only | 146 | Distribution and numerical primitives or auxiliary calculations referenced only when they help explain a method. |
| review_required | 0 | No export is left unclassified in this first pass. |
| excluded | 0 | No export is finally excluded from the catalogue; support/context-only are explicit dispositions rather than silent omissions. |

The audit is complete as a **first-pass classification**, not as final statistical approval. Several broad concepts still need splitting or merging after their estimands and data contracts are checked. The `EXPORT_AUDIT.json` records a rationale for each entry. A function can support multiple concepts, and multiple exports can map to one concept.


## Granularity updates from the pilot review

The first pilot review exposed two important one-export/multiple-concept cases:

- `tTest` serves one-sample, paired and independent-sample t procedures; these are distinct designs and have separate concept IDs.
- `chisqTest` and `gTest` can be used for both goodness-of-fit and contingency-table independence questions; the export audit maps them to both concepts.

The current audit maps 383 method exports to 167 unique semantic method concepts (plus one support-helper concept, `meta.robust`). The grouping has since been refined against public API contracts to separate materially different estimands and data contracts. Remaining review must confirm overload-specific mappings, method assumptions and English explanations.


## English authoring progress

The English dataset currently has 17 concept records: the initial pilot plus descriptive summaries/displays, frequency
tables, exploratory outlier flags, and quantitative/partial/ordinal association. The export audit's concept count has
increased to 91 after splitting outlier tests and ordinal/partial association from broader concepts. The data files are
still English-only; translation must wait until the English concept inventory and statistical review are complete.


The English dataset has grown to 26 concept records. The group-comparison batch now distinguishes independent rank tests, Brunner–Munzel relative effects, paired signed ranks, independent k-group ranks, complete-block rank tests, independent and blocked trend tests, variance/scale tests, and Grubbs' single-outlier test. Several initial area/name-based mappings were corrected after reading the actual public contracts.


The English dataset currently contains 33 concepts. The latest batch separates normality testing from general distribution-equality testing, and independent proportions from paired/repeated categorical outcomes and ordered trends; it also covers exact one-sample binomial tests and Poisson rates.


The English dataset currently contains 42 concepts. Multiplicity is now separated into all-pairs, many-to-one and generic p-value adjustment; equivalence is separated into mean, rank-based and proportion estimands, with an additional sphericity-assumption test.


The English dataset currently contains 49 concepts. The latest batch adds mean/ANOVA/categorical standardized effect sizes, risk/odds/proportion measures, fixed 2x2 diagnostic accuracy and time-dependent diagnostic accuracy. The API audit now treats conventional Cohen effect-size lookups as power-planning support, not observed effect estimates.


The English dataset now has 64 unique concept records. The core model batch includes linear/ANOVA/repeated-measures models, estimated marginal means, GLM response families, negative-binomial, ordinal, mixed-effects, GEE and weighted GLM. The weighted GLM description was narrowed after checking the exact `svyglm` contract; it must not be presented as a general complex-survey estimator.


The English dataset now has 78 unique concepts. The latest batch adds multinomial, beta, Tobit, quantile, robust, nonlinear, penalized, log-linear, Bradley–Terry, custom maximum-likelihood, free1way, projection-pursuit, Tukey resistant-line and median-polish methods. Three earlier area-based classifications were corrected using the actual guide chapter and public contracts.


The English dataset now has 87 unique concepts. Survival coverage distinguishes nonparametric curves, log-rank tests, standard/time-dependent Cox models, frailty models, competing-risk cumulative incidence/Fine–Gray/Gray, parametric AFT models, RMST and proportional-hazards diagnostics.


The English dataset now has 97 unique concepts. Meta-analysis is separated into effect-size calculation, pooling, moderator analysis, multilevel/multivariate/network models, rare-event methods, publication-bias diagnostics, influence, heterogeneity and robust variance.


The English dataset now has 102 unique concepts. Agreement and diagnostic coverage distinguishes absolute agreement, inter-rater reliability, internal consistency, errors-in-variables method comparison and ROC/AUC discrimination.


The English dataset now has 106 unique concepts. Causal coverage includes nearest-neighbour matching, balancing/propensity weights and mediation. Simple-slopes and Johnson–Neyman methods are classified separately as interaction-probing tools, not causal estimators.


The English dataset now has 116 unique concepts. Multivariate coverage includes PCA, Mahalanobis distance, clustering, MDS, factor analysis, LDA, naive Bayes, canonical correlation, correspondence analysis and MANOVA.


The English dataset now has 122 unique concepts. Process-control coverage distinguishes Shewhart, CUSUM/EWMA, multivariate Hotelling T-squared charts, count overdispersion, Pareto prioritization and process capability.


## Current coverage snapshot (2026-12-20)

- All **923** public API catalogue entries have a preliminary disposition: **383 method exports**, **394 support exports** and **146 context-only exports**. No `review_required` or `excluded` entries remain in this first-pass audit.
- The 383 method exports map to **167 unique semantic method concept IDs**. Every mapped ID has a record in `data/concepts.json` and a matching English entry in `data/locales/en.json`.
- The files contain **168 concept records and 168 English entries**. The 167 method concept IDs are supplemented by one support-helper concept, `meta.robust` for `robustRma`.
- Review status is **8 draft, 0 needs_statistical_review, 160 reviewed**. This is not final statistical approval: the concept groupings, method-specific data contracts, implementation limits and English explanations still require systematic review.
- Translation remains deferred until the English coverage and statistical content have been reviewed and stabilized.

- A fresh schema-equivalent structural and cross-reference check after the variance/scale, ICC/internal-consistency, time-series, post-hoc, multiclass ROC, study-planning, meta-analysis and state-space refinements reported **0 errors** across 168 concept records, 168 English entries and 923 export records. It checked the concept/locale schemas, unique IDs, English/concept parity, one-to-one inventory rows, valid export names, method-to-concept references, related IDs, data-contract vocabularies, required English sections, audit counts and review states. The checked-in Node.js validator was corrected to match the top-level array format; the equivalent rules were run against fetched branch contents in-session, but the Node.js command itself has not yet been run in a repository runtime.


After Step 63, `association.correlation` is included in the reviewed count (114 reviewed, 54 draft); the 168-concept inventory and API disposition counts are unchanged.


After Step 64, `test.grubbs-outlier` is included in the reviewed count (115 reviewed, 53 draft); concept and API coverage counts are unchanged.


After Step 65, `test.proportion.one` is included in the reviewed count (116 reviewed, 52 draft); concept and API coverage counts are unchanged.


After Step 66, `test.proportion.paired` is included in the reviewed count (117 reviewed, 51 draft); concept and API coverage counts are unchanged.


After Step 67, `test.proportion.independent` is included in the reviewed count (118 reviewed, 50 draft); concept and API coverage counts are unchanged.


After Step 68, `test.proportion.trend` is included in the reviewed count (119 reviewed, 49 draft); concept and API coverage counts are unchanged.


After Step 69, `test.poisson.rate` is included in the reviewed count (120 reviewed, 48 draft); concept and API coverage counts are unchanged.


After Step 70, `test.distribution-equality` is included in the reviewed count (121 reviewed, 47 draft); concept and API coverage counts are unchanged.


After Step 71, `test.normality-distribution` is included in the reviewed count (122 reviewed, 46 draft); concept and API coverage counts are unchanged.


After Step 72, `association.partial-correlation` is included in the reviewed count (123 reviewed, 45 draft); concept and API coverage counts are unchanged.


After Step 73, `association.ordinal` is included in the reviewed count (124 reviewed, 44 draft); concept and API coverage counts are unchanged.


After Step 74, `test.sphericity` is included in the reviewed count (125 reviewed, 43 draft); concept and API coverage counts are unchanged.


After Step 75, `effect.standardized.mean` is included in the reviewed count (126 reviewed, 42 draft); concept and API coverage counts are unchanged.


After Step 76, `effect.standardized.proportion` is included in the reviewed count (127 reviewed, 41 draft); concept and API coverage counts are unchanged.


After Step 77, `effect.standardized.anova` is included in the reviewed count (128 reviewed, 40 draft); concept and API coverage counts are unchanged.


After Step 78, `effect.odds-risk-rate` is included in the reviewed count (129 reviewed, 39 draft); concept and API coverage counts are unchanged.


After Step 79, `diagnostic.test-accuracy` is included in the reviewed count (130 reviewed, 38 draft); concept and API coverage counts are unchanged.


After Step 80, `diagnostic.roc` is included in the reviewed count (131 reviewed, 37 draft); concept and API coverage counts are unchanged.


After Step 81, `test.equivalence.mean` is included in the reviewed count (132 reviewed, 36 draft); concept and API coverage counts are unchanged.


After Step 82, `test.equivalence.rank` is included in the reviewed count (133 reviewed, 35 draft); concept and API coverage counts are unchanged.


After Step 83, `test.equivalence.proportion` is included in the reviewed count (134 reviewed, 34 draft); concept and API coverage counts are unchanged.


After Step 84, `test.equivalence` is included in the reviewed count (135 reviewed, 33 draft); concept and API coverage counts are unchanged.


After Step 85, `effect.standardized` is included in the reviewed count (136 reviewed, 32 draft); concept and API coverage counts are unchanged.


After Step 86, `diagnostic.time-dependent` is included in the reviewed count (137 reviewed, 31 draft); concept and API coverage counts are unchanged.


After Step 87, `test.sequence-randomness` is included in the reviewed count (138 reviewed, 30 draft); concept and API coverage counts are unchanged.


After Step 88, `test.dose-control.trend` is included in the reviewed count (139 reviewed, 29 draft); concept and API coverage counts are unchanged.


After Step 89, `multivariate.distance` is included in the reviewed count (140 reviewed, 28 draft); concept and API coverage counts are unchanged.


After Step 90, `multivariate.pca` is included in the reviewed count (141 reviewed, 27 draft); concept and API coverage counts are unchanged.


After Step 91, `multivariate.cluster` is included in the reviewed count (142 reviewed, 26 draft); concept and API coverage counts are unchanged.


After Step 92, `multivariate.mds` is included in the reviewed count (143 reviewed, 25 draft); concept and API coverage counts are unchanged.


After Step 93, `multivariate.lda` is included in the reviewed count (144 reviewed, 24 draft); concept and API coverage counts are unchanged.


After Step 94, `multivariate.bayes-classifier` is included in the reviewed count (145 reviewed, 23 draft); concept and API coverage counts are unchanged.


After Step 95, `multivariate.factor-analysis` is included in the reviewed count (146 reviewed, 22 draft); concept and API coverage counts are unchanged.


After Step 96, `multivariate.canonical` is included in the reviewed count (147 reviewed, 21 draft); concept and API coverage counts are unchanged.


After Step 97, `multivariate.correspondence` is included in the reviewed count (148 reviewed, 20 draft); concept and API coverage counts are unchanged.


After Step 98, `multivariate.manova` is included in the reviewed count (149 reviewed, 19 draft); concept and API coverage counts are unchanged.


After Step 99, `model.mixed.ordinal` is included in the reviewed count (150 reviewed, 18 draft); concept and API coverage counts are unchanged.


After Step 100, `model.penalized` is included in the reviewed count (151 reviewed, 17 draft); concept and API coverage counts are unchanged.


After Step 101, `model.loglinear` is included in the reviewed count (152 reviewed, 16 draft); concept and API coverage counts are unchanged.


After Step 102, `meta.effect-size` is included in the reviewed count (153 reviewed, 15 draft); concept and API coverage counts are unchanged.


After Step 103, `meta.sparse` is included in the reviewed count (154 reviewed, 14 draft); concept and API coverage counts are unchanged.


After Step 104, `meta.network` is included in the reviewed count (155 reviewed, 13 draft); concept and API coverage counts are unchanged.


After Step 105, `model.interaction-probing` is included in the reviewed count (156 reviewed, 12 draft); concept and API coverage counts are unchanged.


After Step 106, `control.shewhart` is included in the reviewed count (157 reviewed, 11 draft); concept and API coverage counts are unchanged.


After Step 107, `control.cusum-ewma` is included in the reviewed count (158 reviewed, 10 draft); concept and API coverage counts are unchanged.


After Step 108, `control.multivariate` is included in the reviewed count (159 reviewed, 9 draft); concept and API coverage counts are unchanged.


After Step 109, `control.count-overdispersion` is included in the reviewed count (160 reviewed, 8 draft); concept and API coverage counts are unchanged.
