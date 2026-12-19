# Public API coverage audit

Status: **catalogue reconciliation started; individual export decisions pending**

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

The 923-entry `EXPORT_AUDIT.json` now has a first-pass disposition for every entry:

| Disposition | Count | Meaning at this stage |
|---|---:|---|
| method | 107 | A user-facing method/model candidate; most still need a semantic concept ID and detailed review. |
| support | 146 | Clear data, plotting, import, formatting, matrix, special-function or other support operations. |
| context_only | 146 | Distribution and general numerical primitives that support methods but are not normally chosen as an analysis procedure. |
| review_required | 524 | Not yet decided; must not be treated as covered. |
| excluded | 0 | No deliberate exclusion has been finalized yet. |

Only the pilot's 13 mapped exports currently have concept IDs. The other 94 preliminary method candidates still need mapping. This is intentionally conservative: the broad hypothesis-test area contains many fitted models, post-fit methods, power calculators, diagnostics and helpers, and names alone are insufficient to decide their role. All first-pass decisions are subject to revision after reading the relevant function description/contract.
