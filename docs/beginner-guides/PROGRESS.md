# Beginner guides data — work log

## 2026-12-20 — Step 1: establish isolated work branch

- Target: `chatgpt/beginner-guides-data`.
- Work branch: `work/beginner-guides-data`, created from the target branch.
- No commits or file changes were made to the target branch.

## 2026-12-20 — Step 2: verify source baseline

- Read `docs/beginner-guides/PLAN.md` on the target branch.
- Read the current `rStats.js` `README.md`, `docs/guide/README.md`, `docs/r-functions.md` and `ROADMAP.md`.
- The guide index lists 16 chapters (01–16). The README's prose summary says 15 chapters, but its numbered index and test references establish 16; the inventory will use the explicit 16-chapter index.
- The README function inventory spans the main entry point and the `/mixed`, `/regression`, `/multivariate`, `/timeseries`, `/smoothing`, `/causal`, `/plot`, `/emmeans`, `/io`, `/format` and `/locales` entry points. It is broader than the guide chapters and broader than the Studio prototype.
- The rStats.js README states that the software is MIT licensed, but its sample datasets have separate licenses and provenance. Any examples or data used in the beginner explanations must therefore be original or separately cleared.
- Next: extract and classify user-facing procedures from the complete function inventory, cross-reference the 16 guide chapters, and document support-function exclusions rather than treating every export as an analysis.

## 2026-12-20 — Step 3: reconcile the existing API audit and dataset

- Preserved the existing `INVENTORY.md`, `API_COVERAGE.md`, `EXPORT_AUDIT.json`, schema, validator and data files; the preliminary work was already present on the target branch.
- Independently fetched and parsed the current data files: 923 public API entries, 383 preliminary method exports, 394 support exports, 146 context-only exports, 134 concept records and 134 English entries.
- Confirmed 133 unique concepts are referenced by method exports; the 134th concept, `meta.robust`, documents the support helper `robustRma`.
- Rechecked unique concept/English/audit IDs, exact concept-to-English ID parity, export names, method-to-concept mappings, related IDs, data-contract vocabularies, source references and review states. Result: 0 structural/cross-reference errors.
- Found stale first-pass counts (423 methods / 354 support) in earlier sections of `API_COVERAGE.md`; reconciled them with the current audit (383 / 394 / 146) and updated the validation note.
- All 134 concepts remain `draft`. This is only structural validation, not statistical approval. Next: conduct content review by high-risk method families and fix substantive data-contract/interpretation issues before considering translation.

## 2026-12-20 — Step 4: split two materially different method families

- Reviewed the public contracts for `varTest`, `bartlettTest`, `leveneTest`, `flignerTest`, `ansariTest` and `moodTest`. Separated the two-sample scale tests (`test.scale.two-sample`) from variance-homogeneity tests (`test.variance`); Ansari–Bradley/Mood are not generic multi-group variance tests.
- Reviewed the ICC, Cronbach-alpha and omega contracts. Split intraclass correlation (`agreement.reliability`) from internal consistency (`agreement.internal-consistency`), because the observational matrices, estimands and missing-data behavior differ.
- Updated the English source, structured data, export-to-concept mapping and coverage inventory together. All entries remain draft pending further review.

- Post-change structural/cross-reference check: **136 concepts**, **136 English entries**, **923 export records**, **134 unique method concept IDs**; zero duplicate IDs, missing English entries, broken related references, unknown export names or unmapped method exports. All 136 concepts remain draft.

## 2026-12-20 — Step 5: separate time-series diagnostics by null and data structure

- Reviewed Analysis guide chapter 10 and the public contracts for ACF/Box tests, ADF, KPSS, Phillips–Ouliaris, periodograms, runs, Teraesvirta, White and Jarque–Bera.
- Narrowed `timeseries.autocorrelation` to ACF/PACF/CCF and Box-Pierce/Ljung–Box tests.
- Added separate concepts for unit-root/stationarity tests, cointegration, spectral analysis, nonlinear-dependence tests and the two-valued runs test. Moved `jarqueBeraTest` into the general normality concept because it is a distributional test rather than an autocorrelation test.
- Updated English explanations, data contracts, export mappings and the inventory. Distinct null hypotheses and data layouts are now explicit; all new records remain draft.

- Post-change structural/cross-reference check: **141 concepts**, **141 English entries**, **923 export records**, **139 unique method concept IDs**; no duplicate IDs, missing translations, broken related references, unknown exports or unmapped method exports. All 141 records remain draft; this is not statistical approval.

## 2026-12-20 — Step 6: separate all-pairs post-hoc procedures by estimand and design

- Reviewed the public contracts for Games–Howell, Tukey, Conover, DSCF, Friedman–Conover, Friedman–Nemenyi and pairwise Wilcoxon procedures.
- Narrowed `test.posthoc.all-pairs` to parametric comparisons of independent group means.
- Added separate concepts for independent-group rank comparisons, blocked all-pairs comparisons after Friedman, and the pairwise Wilcoxon function whose paired option changes the design.
- Updated English text, data contracts, export mappings and the inventory. All records remain draft pending full option-by-option review.

- Post-change structural/cross-reference check: **144 concepts**, **144 English entries**, **923 export records**, **142 unique method concept IDs**. Initial check caught three missing inventory rows for the new post-hoc concepts; those rows were added before continuing.

## 2026-12-20 — Step 7: separate multiclass from binary ROC analysis

- Reviewed the public contracts for `roc`, `rocTest`, `smoothRoc` and `multiclassRoc`.
- Removed `multiclassRoc` from the binary case/control ROC concept and added `diagnostic.roc.multiclass` for the Hand–Till pairwise multiclass AUC.
- Recorded the distinct response type, score-matrix form, class ordering and pairwise construction in the data contract and English explanation.
- Updated the export mapping and inventory. Both concepts remain draft pending full review of direction and score-matrix edge cases.

- Post-change structural/cross-reference check: **145 concepts**, **145 English entries**, **923 export records**, **143 unique method concept IDs**; no duplicate IDs, missing English entries, broken related references, unknown exports, missing inventory rows or unmapped method exports.

## 2026-12-20 — Step 8: add design-specific study-planning records

- Reviewed Analysis guide chapter 15 and public contracts for mean/proportion precision, non-inferiority, survival, paired-binary, group-sequential, Simon two-stage and randomized selection calculations.
- Retained `power.trial` as a concise overview and added focused records for mean precision, proportion precision, survival/event-rate planning, paired-binary planning and phase-II/group-sequential designs.
- The new records distinguish the output units (participants, arm size, pairs, events, precision) and the assumptions that differ across designs.
- Updated English explanations, structured metadata, export mappings and the inventory. All records remain draft pending method-by-method option review.

- Post-change structural/cross-reference check: **150 concepts**, **150 English entries**, **923 export records**, **148 unique method concept IDs**; no duplicate IDs, missing translations, broken related references, unknown exports, missing inventory rows or unmapped method exports. All records remain draft.

## 2026-12-20 — Step 9: separate forecasting from forecast evaluation and intermittent demand

- Reviewed public contracts for `croston`, `accuracy`, `dmTest` and `tsCV`.
- Narrowed `timeseries.forecast` to model fitting and forecasting; added separate concepts for intermittent-demand forecasting and forecast evaluation.
- The new evaluation data contract distinguishes held-out accuracy, rolling-origin cross-validation and paired forecast-error comparison, including dependence across horizons.
- Updated English explanations, export mappings and inventory. All records remain draft pending review of each model class and interval method.

- Post-change structural/cross-reference check: **152 concepts**, **152 English entries**, **923 export records**, **150 unique method concept IDs**; no duplicate IDs, missing translations, broken related references, unknown exports, missing inventory rows or unmapped method exports. All remain draft.

## 2026-12-20 — Step 10: make meta-analysis data contracts outcome-specific

- Reviewed public contracts for `metabin`, `metacont`, `metacor`, `metainc`, `metamean`, `metaprop` and `metarate`.
- Retained `meta.random_effects` as the general study-effect pooling overview and added focused concepts for comparative binary outcomes, continuous outcomes, correlations, incidence rates and single proportions.
- The new records distinguish event counts, continuous summaries, correlation coefficients, person-time and single-arm proportions; these inputs are not interchangeable.
- Updated English explanations, export mappings and inventory. All records remain draft pending verification of every effect measure and variance formula.

- Post-change structural/cross-reference check: **157 concepts**, **157 English entries**, **923 export records**, **155 unique method concept IDs**; no duplicate IDs, missing English entries, broken related references, unknown exports, missing inventory rows or unmapped method exports.

## 2026-12-20 — Step 11: separate decomposition from latent state-space modelling

- Reviewed Analysis guide chapter 10 and the public contracts for `decompose`, `stl`, `mstl`, `structTS`, `kalmanRun`, `kalmanSmooth`, `kalmanForecast` and `tsSmooth`.
- Narrowed `timeseries.decomposition` to classical, STL and MSTL component decomposition; added `timeseries.state-space` for latent-state modelling and Kalman filtering, smoothing and forecasting.
- Moved `mstl` from the broad forecast family to decomposition. The English text now distinguishes filtered states (past/current data only), smoothed states (full series) and forecasts.
- Updated the export mapping and inventory. All records remain draft pending option-by-option review.

- Post-change structural/cross-reference check: **158 concepts**, **158 English entries**, **923 export records**, **156 unique method concept IDs**; no duplicate IDs, missing English entries, broken related references, unknown exports, missing inventory rows or unmapped method exports.

## 2026-12-20 — Step 12: remove stale and over-generalized data-contract statements

- A targeted cross-family audit found a stale Ansari–Bradley reference left in `test.variance` after the scale-test split; removed it so the variance concept now covers only F, Bartlett, Levene and Fligner–Killeen.
- Removed generic power-calculation requirements from the mean/proportion precision concepts: confidence-interval precision is not a hypothesis-test power target.
- Removed generic prediction-interval caveats from Croston and forecast-evaluation contracts; these functions do not all produce prediction intervals.
- Rechecked the affected English text and data contracts. This is a content correction, not a change in API coverage.

## 2026-12-20 — Step 13: audit high-risk inference distinctions

- Verified the public `tTest` contract: Welch is the default for two independent samples; `varEqual=true` requests pooled Student inference. Added this explicitly to the English assumptions and data contract.
- Clarified the survival distinction: Cox regression with other causes censored estimates a cause-specific hazard, while Aalen–Johansen cumulative incidence and Fine–Gray regression address different competing-risk targets.
- Rechecked the existing paired-t, ANOVA sums-of-squares, proportional-odds, censoring, heterogeneity, equivalence and sample-size/power explanations. These already state the key distinctions; method-specific option review remains open.

## 2026-12-20 — Step 14: separate comparative and single-group meta-analysis estimands

- Split `metacont` (two-arm continuous effects) from `metamean` (single-group means), and `metainc` (comparative incidence rates) from `metarate` (single-group incidence rates).
- This corrects a data-contract ambiguity: single-group summaries do not estimate treatment-control contrasts, and incidence rates use person-time rather than participant denominators.
- Updated English explanations, API mappings and inventory. All records remain draft pending method-specific variance and transformation review.

- Post-change structural/cross-reference check: **160 concepts**, **160 English entries**, **923 export records**, **158 unique method concept IDs**; no duplicate IDs, missing English entries, broken related references, unknown exports, missing inventory rows or unmapped method exports.

## 2026-12-20 — Step 15: separate sparse comparative outcomes from single-proportion GLMM

- Reviewed the public contracts for `rma.mh`, `rma.peto`, `rma.glmm` and `metapropGlmm`.
- Removed the single-group `metapropGlmm` wrapper from the sparse comparative-outcome concept and added `meta.sparse.single-proportion` for its random-intercept logistic model.
- Clarified that Mantel–Haenszel supports both binary effect measures and incidence-rate measures with person-time; these are different estimands and denominators.
- Updated English text, export mapping and inventory. All records remain draft.

- Post-change structural/cross-reference check: **161 concepts**, **161 English entries**, **923 export records**, **159 unique method concept IDs**; no duplicate IDs, missing English entries, broken related references, unknown exports, missing inventory rows or unmapped method exports.

## 2026-12-20 — Step 16: clarify one-sided and two-sided inference

- Reviewed the public contracts for `tTest`, `binomTest`, `propTest` and `zTest`.
- Added that one-sided t and z alternatives produce one-sided intervals and that the direction must be prespecified.
- Documented the exact binomial test's probability-ordered two-sided p-value (not simply twice the smaller tail), and the restriction that multi-group `propTest` is two-sided.
- Updated the relevant English explanations and data contracts. Remaining review is limited to overload/edge-case details.

## 2026-12-20 — Step 17: align the repeatable validator with the actual dataset/schema

- The exact validator review exposed a bug in `validate.mjs`: it checked `conceptsFile.schemaVersion` even though `concepts.json` is a top-level array and schemaVersion belongs to each concept record. Removed the impossible top-level check; per-record checks remain.
- The same review found seven predictor fields using `multivariate`, which is valid for an outcome but not in the predictor enum. Changed those matrix-valued predictors to the schema's supported `matrix` type.
- Clarified the top-level array structure in the data README. Next: rerun the validator-equivalent checks against the full current data and inspect any remaining schema errors.

- Repeated the checked-in validator's structural and cross-file rules against the fetched branch contents after the fixes: **0 errors** across 161 concept records, 161 English entries and 923 export audit entries. This was an in-session execution of the same checks; the Node.js script itself has not yet been run in a repository runtime.

## 2026-12-20 — Step 18: English prose lint

- Ran a text lint over all 161 English entries for placeholders, incomplete prose and empty required sections. No placeholders or empty sections were found.
- The lint found three unnecessary implementation-centric phrases in user-facing text. Removed the Grubbs implementation aside and rewrote the Gamma-link and Deming error-ratio statements without vague "in this implementation" wording.
- This was a prose-only refinement; concept coverage and IDs are unchanged.

## 2026-12-20 — Step 19: deduplicate survival and time-dependent diagnostic explanations

- A near-duplicate review of the survival family found repeated case/control definitions in time-dependent ROC, repeated competing-event cautions, duplicate cause-specific Cox alternatives and duplicate crr source references.
- Consolidated the repeated material without dropping the distinctions between cumulative incidence, Fine–Gray subdistribution hazards, cause-specific hazards and time-dependent ROC control definitions.
- No concept or API coverage changed.

## 2026-12-20 — Step 20: reconcile coverage report snapshot

- A final count scan found two stale 133-concept references in the narrative sections of `API_COVERAGE.md`; corrected both to 159 unique method concepts and updated the wording from first-pass grouping to the current refined state.
- The current snapshot remains 923 API entries, 383 method exports, 394 support exports, 146 context-only exports, 161 concept/English records and 159 unique method concept IDs.

## 2026-12-20 — Step 21: reconcile inventory row IDs with canonical concept IDs

- Compared the actual inventory table rows (not just ID mentions anywhere in the file) with all concept records.
- Found three obsolete candidate rows: `method.comparison`, `smoothing.robust` and `causal.interaction`. Their coverage had already been consolidated into canonical records for method comparison, robust/resistant smoothing and interaction probing.
- Removed the stale rows. The inventory table now has one row per current concept ID, with no missing or extra rows.

## 2026-12-20 — Step 22: review ANOVA, repeated-measures and estimated-marginal-means prose

- Cross-checked the ANOVA and repeated-measures explanations against guide chapter 1 and the public contracts for `aov`, `anova`, `Anova`, `onewayTest` and `aovEz`.
- Confirmed the distinct Type I/II/III sums-of-squares behavior, Welch default for the one-way helper, one Error() term for `aov`, and `aovEz` defaults (Type III, Greenhouse–Geisser and generalized eta squared).
- Removed redundant wording about equal reference-grid weights in the estimated-marginal-means explanation; the default and alternatives are now stated once.
- No concept or API coverage changed; method-by-method review remains open.

## 2026-12-20 — Step 23: reconcile source references after the variance/scale split

- A later source-reference audit found that `test.variance` still cited the Ansari–Bradley and Mood contracts after their exports had moved to `test.scale.two-sample`.
- Removed those two stale references; the variance concept now cites only the F, Bartlett, Levene and Fligner–Killeen procedures. The scale concept retains the Ansari–Bradley and Mood references.
- No API mapping or concept count changed.

## 2026-12-20 — Step 24: reconcile source references with refined concept boundaries

- Checked source references for the concepts split in earlier steps.
- Removed stale references to Dunn from parametric mean post-hoc comparisons; to accuracy/tsCV from forecast-model fitting; to StructTS from decomposition; and to metamean/metarate from the two-group continuous/comparative-rate records.
- Replaced duplicate guide-only sparse-meta references with the specific Mantel–Haenszel, Peto and binomial-normal API contracts.
- No concept IDs or API mappings changed.

## 2026-12-20 — Step 25: distinguish conditional mixed-model and marginal GEE effects

- A regression-family review found potentially ambiguous wording that described linear mixed-model fixed effects as "population-level conditional" effects.
- Reworded the interpretation to distinguish the common conditional mean structure plus group-specific random deviations from GEE population-average effects.
- Added the distinction to the data contract and review note; no API coverage changed.

## 2026-12-20 — Step 26: separate mediation estimands and helper procedures

- Reviewed the public contracts for `mediate`, `mediationMonteCarlo`, `sobelTest` and `moderatedMediation`.
- Restricted `causal.mediation` to the potential-outcomes ACME/ADE procedure `mediate`.
- Added separate concepts for the a×b product-of-coefficients helpers (Sobel/Monte Carlo) and moderated mediation (conditional ACME/ADE and index).
- Updated English explanations, export mappings and inventory. The strong causal-identification assumptions remain explicit; all records remain draft.

- Post-change structural/cross-reference check: **163 concepts**, **163 English entries**, **163 inventory rows**, **923 export records**, **161 unique method concept IDs**; no duplicate IDs, missing English entries, broken related references, unknown exports, missing inventory rows or unmapped method exports.

## 2026-12-20 — Step 27: verify mediation helper formulas and defaults

- Read the public API contracts for `sobelTest` and `moderatedMediation` rather than relying on generic mediation descriptions.
- Added the Sobel product standard-error formula and required coefficient inputs.
- Added moderated-mediation defaults for low/high moderator values and treatment coding, the index sign convention ACME(high) − ACME(low), and method-specific Monte Carlo/mediate options.
- Added the corresponding source references and refined the English explanations. All remain draft pending independent statistical review.

## 2026-12-20 — Step 28: distinguish causal design tools from effect estimators

- The matching and weighting descriptions could be read as if the functions themselves estimated the treatment effect.
- Clarified that `match` constructs matched pairs and `weightit` estimates balancing weights; both require a subsequent outcome analysis to estimate the effect.
- Reframed their guiding questions around design quality and covariate balance rather than a causal outcome estimand.

## 2026-12-20 — Step 29: separate spline, isotonic and running-median objectives

- Reviewed the public contracts for `interpSpline`, `smoothSpline`, `isoreg`, `runmed` and `tukeySmooth`.
- Narrowed the spline concept to smoothing/interpolation splines; added separate concepts for non-decreasing isotonic regression and robust running-median smoothers.
- Documented the key differences: roughness penalty vs exact interpolation, imposed monotonicity, and sequence-order/span/end-rule behavior.
- Updated English explanations, export mappings and inventory. All remain draft pending option-by-option review.

- Follow-up to Step 29: added the exact `runmed` default missing-value action (`+Big_alternate`) and distinguished it from `na.omit` (which does not fill missing positions) and `fail`.

## 2026-12-20 — Step 30: split many-to-one post-hoc tests by estimand and design

- Reviewed the public contracts for Dunnett, glht-Dunnett, Steel manyOneU, Kruskal–Wallis Conover/Dunn and Friedman Nemenyi many-to-one methods.
- Narrowed `test.posthoc.many-to-one` to parametric independent-group mean comparisons; added separate concepts for independent-group rank comparisons and blocked Friedman comparisons.
- Recorded control-order conventions, pooled-variance assumptions, single-step adjustment requirements and the complete-block statistic.
- Updated English explanations, export mappings and inventory. All remain draft pending option-by-option review.

- Post-change structural/cross-reference check: **167 concepts**, **167 English entries**, **167 inventory rows**, **923 export records**, **165 unique method concept IDs**; no duplicate IDs, missing translations, broken related references, unknown exports, missing inventory rows or unmapped method exports.

## 2026-12-20 — Step 31: record the distinct Dunnett p-value conventions

- The public contracts show that `dunnettTest` uses a capped doubled one-sided maximum-tail probability for its two-sided p-value, whereas `glhtDunnett` uses the maximum absolute t statistic.
- Added this distinction to the data contract and English caution so users do not assume the two wrappers return numerically identical p-values.

## 2026-12-20 — Step 32: separate paired pairwise t tests from independent all-pairs comparisons

- Reviewed the public `pairwiseTTest` contract and found it supports `paired=true`, with groups matched by position and no pooled SD.
- Removed `pairwiseTTest` from the independent-group all-pairs concept and added `test.posthoc.pairwise-t`, documenting both modes, Holm default adjustment, two-sided default alternative and p-value matrix layout.
- Updated English text, export mapping, source references and inventory. This prevents a paired design from being described as independent groups.

- Post-change structural/cross-reference check: **168 concepts**, **168 English entries**, **168 inventory rows**, **923 export records**, **165 unique method concept IDs**; no duplicate IDs, missing translations, broken related references, unknown exports, missing inventory rows or unmapped method exports.

## 2026-12-20 — Step 33: clarify pairwise Wilcoxon exact/permutation behavior

- Read the full public `pairwiseWilcoxTest` contract after separating its paired/unpaired design.
- Added the exact-p threshold, conditional permutation behavior with ties/zeros, Pratt handling for signed ranks, continuity-correction/Edgeworth scope and the meaning of the result's `method` field.
- This closes several interpretation gaps in the pairwise rank-test explanation; no concept count changed.

- Final audit-count correction after the many-to-one and paired pairwise-t splits: the actual method-to-concept mapping now covers **166 unique method concept IDs** (not 165). Updated `EXPORT_AUDIT.json` and `API_COVERAGE.md` to match the recomputed set.

## 2026-12-20 — Step 34: initial equivalence-family scope review (corrected in Step 40)

- The initial review incorrectly generalized from `tost` and `binomDiffEquivalenceTest` to the entire family. The later full contract review found that `tTOST`, `tsumTOST`, `logTOST`, `bootTTOST` and `wilcoxTOST` also expose a minimal-effect (MET) hypothesis mode.
- The parent concept now distinguishes EQU (larger one-sided p-value) from MET (smaller one-sided p-value), and identifies `tost` and `binomDiffEquivalenceTest` as equivalence-only.

## 2026-12-20 — Step 35: complete time-series source provenance and lag conventions

- Added the public contracts for PACF, CCF, Phillips–Perron, OCSB, cumulative periodogram, AR spectrum and spectrum dispatch to their respective concept records.
- Made the CCF lag pairing `x[t + k]` with `y[t]` explicit.
- Added key stationarity defaults (PP Z(alpha)/short lag; OCSB fixed lag/maxlag 0 and seasonal frequency > 1) and clarified that the cumulative-periodogram KS band is a white-noise reference, not a spectral confidence interval.
- No concept count or API mapping changed.

## 2026-12-20 — Step 36: refine PCA scaling and MANOVA rank requirements

- The multivariate-analysis review found that the English PCA explanation omitted the implementation's covariance divisor and default covariance-based scaling; added both explicitly.
- Consolidated duplicate MANOVA rank requirements while retaining the missing-row omission and infinite-response rejection rules.
- No concept count or export mapping changed.

## 2026-12-20 — Step 37: keep binary and time-dependent ROC descriptions within scope

- Removed a repeated cumulative/dynamic case/control definition from the time-dependent ROC data contract.
- Removed the multiclass AUC explanation from the binary ROC entry; the separate multiclass concept is the authoritative explanation for Hand–Till averaging.
- Avoided repeating the competing-risk control-definition caveat in both the "when to use" and assumptions sections.

## 2026-12-20 — Step 38: verify the dedicated work-branch lineage

- Confirmed that `work/beginner-guides-data` has merge base `dd2c6c29f9db346df6c9a833fb03aca7ce29f4d0`, the recorded initial commit of the intended `chatgpt/beginner-guides-data` work.
- The dedicated work branch is 404 commits ahead of that base and 0 behind; it is also 0 behind `main`. No changes were made directly to `main`.
- The original `chatgpt/beginner-guides-data` branch name is no longer listed on GitHub; all current changes remain on the dedicated `work/beginner-guides-data` branch.

## 2026-12-20 — Step 39: verify every source-reference path against rStats.js

- Compared all **267 unique source-reference paths** used by the 168 concepts against the recursive file tree of rStats.js `main`.
- All 267 paths exist; the Git tree response was complete (not truncated). No broken source-reference paths were found.

## 2026-12-20 — Step 40: correct equivalence versus minimal-effect coverage

- Re-read the complete contracts for `tTOST`, `tost`, `tsumTOST`, `logTOST`, `bootTTOST`, `wilcoxTOST` and `binomDiffEquivalenceTest`.
- Corrected Step 34's overgeneralization: selected mean/rank procedures support `hypothesis="MET"`, while `tost` and `binomDiffEquivalenceTest` are equivalence-only.
- Documented the difference in p-value combination (EQU uses the larger one-sided p-value; MET uses the smaller), log-ratio restrictions, and bootstrap source provenance.

- Follow-up to Step 40: updated the mean and rank child concepts' design summaries and English titles/summaries so their MET capability is visible outside the parent record.

## 2026-12-20 — Step 41: verify robust and quantile regression defaults

- Checked the public `rlm` and `rq` contracts.
- Added the default MAD scale estimate and robust M starting fit for MM regression, and the default `tau=0.5` for quantile regression.
- No concept count or API mapping changed.

## 2026-12-20 — Step 42: refine intermittent-demand measurement and decomposition sources

- The Croston contract accepts non-negative numeric demand sizes, not only integer event counts; changed its outcome measurement from `count` to `quantitative_continuous` and clarified that integer counts are common but not required.
- Removed a state-space/Kalman guide reference from the decomposition concept and added the specific MSTL contract. The guide reference remains on the state-space concept where it belongs.

## 2026-12-20 — Step 43: document forecasting dispatch and defaults

- Reviewed the public `forecast` and `autoArima` contracts.
- Added the forecast horizon defaults (10 non-seasonal; twice the seasonal period), default 80%/95% prediction levels, raw-series dispatch for very short/seasonal series, and the default stepwise AICc ARIMA search with differencing selection.
- Clarified that `forecast()` on a raw series does not always fit ARIMA.

- Follow-up to Step 43: recorded the exact raw-series dispatch thresholds for `forecast()`: meanf for at most three observations; STL-plus-ETS for frequency at least 13 and more than two periods; ETS for other seasonal raw series.

## 2026-12-20 — Step 44: verify forecast evaluation defaults and DM-test behavior

- Checked the public contracts for `accuracy`, `dmTest` and `tsCV`.
- Added the one-step `tsCV` default and row-by-origin error layout; documented the Harvey–Leybourne–Newbold correction, loss differential and t(n−1) reference for Diebold–Mariano.
- Added the h>1 non-positive variance fallback and h=1 zero-variance error behavior.

## 2026-12-20 — Step 45: verify time-series interpolation threshold and source section

- The public `naInterp` contract specifies linear interpolation for frequency 1 or at most two full periods, and robust MSTL-based seasonal adjustment only when more than two periods are observed. Added this threshold to the data contract and English explanation.
- Checked the referenced missing-values guide and found no "Time-series missing values" section; removed that mismatched source reference rather than leaving an inaccurate section pointer.

## 2026-12-20 — Step 46: document Croston defaults and final-observation convention

- Reviewed the full `croston` contract and semantics.
- Added defaults (type Croston, alpha 0.1, h 10), the SBA/SBJ correction factors, shared smoothing parameter, interval origin, minimum non-zero count and the implementation's final-nonzero-observation convention.

## 2026-12-20 — Step 47: document autocorrelation test and lag defaults

- Reviewed the public contracts for `Box.test`, ACF, CCF and PACF.
- Added Box–Pierce/lag=1/fitdf=0 defaults and the lag−fitdf degrees of freedom; documented the default maximum-lag rules for ACF/PACF and CCF.
- Added the degenerate lag behavior (zero or at least n gives NaN).

## 2026-12-20 — Step 48: document ADF and KPSS nulls and defaults

- Reviewed the public ADF and KPSS contracts in addition to PP and OCSB.
- Added ADF's stationary alternative, default lag formula, intercept/trend regression and p-value table bounds.
- Added KPSS's level-stationarity null, short-lag default formula, long-lag alternative and p-value bounds; clarified the opposite null hypotheses of ADF/PP versus KPSS.

## 2026-12-20 — Step 49: document Phillips–Ouliaris defaults and p-value bounds

- Reviewed the public `poTest` contract.
- Added the default intercept, short/long lag truncation rules and the tabulated p-value range [0.01, 0.15].
- Reinforced that cointegration is a long-run relationship, not causality.

## 2026-12-20 — Step 50: full structural, prose and source-path revalidation

- Re-ran the schema-equivalent and cross-file checks after the latest time-series refinements: **168 concepts**, **168 English entries**, **168 inventory rows**, **923 audit entries** (383 method, 394 support, 146 context-only), **166 unique method concept IDs**; **0 errors**.
- Re-ran English text lint: no duplicate statements, placeholders or empty required sections.
- Rechecked all **270 unique source-reference paths** against the complete rStats.js `main` Git tree; **270/270 exist**, with no missing paths.
- The checked-in Node.js validator remains corrected for the top-level concepts array; this validation was performed against the fetched branch contents in-session, not by running Node in a repository runtime.

## 2026-12-20 — Step 51: distinguish KS reference CDF from a second sample in the data contract

- The one-sample KS form takes a specified reference CDF, while the two-sample form takes a second quantitative sample. The previous predictor field conflated these two inputs.
- Split them into separate optional predictor roles with appropriate measurement types; the English explanation already distinguished the two forms.

## 2026-12-20 — Step 52: avoid overclaiming Pareto tie order

- Checked the public `paretoChart` contract: it specifies descending frequency order but does not define a tie-break rule or zero-frequency display.
- Replaced the open review note with that evidence boundary and added a caution not to interpret tied categories as a meaningful ranking.

## 2026-12-20 — Step 53: audit rationale completeness and support-helper links

- Checked all **923 export dispositions**: every entry has a non-empty rationale, all decisions are one of `method`, `support` or `context_only`, and all 383 method exports have at least one concept ID.
- The 56 support helpers with concept IDs are intentionally attached to their parent analysis concepts (e.g. weighting, control charts, ANOVA, ROC and regression diagnostics); the remaining support/context-only exports are not treated as standalone method concepts.
- No audit classification changes were needed.

## 2026-12-20 — Step 54: correct internal-consistency export mapping

- The audit-count review found that `cronbachAlpha` and `omega` were mapped to the broader `agreement.reliability` concept instead of their dedicated `agreement.internal-consistency` concept.
- Corrected both export mappings and recomputed the unique method concept count: **167 method concepts + one support-helper concept** (`meta.robust`) = 168 total concept records.
- Updated the coverage report; no concept or English record was added or removed.

## 2026-12-20 — Step 55: verify internal-consistency function defaults and missing-data rules

- Reviewed the complete public contracts for `cronbachAlpha` and `omega`.
- Added alpha's constant-item deletion/warning and minimum respondent/item requirements.
- Added omega's defaults (three group factors, minres, oblimin, equal, flip=true) and the alternative covariance-matrix input constraints.

## 2026-12-20 — Step 56: document ICC model defaults and form interpretation

- Reviewed the full public contracts for the irr-style `icc` and psych-style `ICC`.
- Added their distinct defaults and missing-data paths, and clarified ICC1/2/3 versus average-rating ICC1k/2k/3k.
- Documented the psych ICC2k interval convention so it is not assumed identical to the irr-style average-agreement interval.

## 2026-12-20 — Step 57: verify categorical agreement defaults

- Reviewed the full public contracts for `kappa2`, `kappamFleiss` and `kendallW`.
- Added Cohen's kappa's unweighted default and text-sorted category ordering (including the 10-before-2 edge case), Fleiss exact/Conger behavior, and Kendall W's disabled-by-default tie correction.

## 2026-12-20 — Step 58: document method-comparison regression defaults

- Reviewed the full public `mcreg` contract.
- Added Passing–Bablok as the default method, analytical CI default (jackknife for weighted Deming), Deming errorRatio=1 convention, bootstrap defaults and missing-pair behavior.

## 2026-12-20 — Step 59: verify Bland–Altman variant defaults and interval behavior

- Reviewed the public contracts for ordinary, repeated-measures and regression-based Bland–Altman procedures.
- Added the ordinary defaults (x−y, 1.96 SD, 95%, package CI), exact noncentral-t alternative, repeated-measures trueValue/method defaults and the absence/presence of limit intervals by method.
- Added the regression variant's minimum complete-pair count and no-CI limitation.

## 2026-12-20 — Step 60: complete agreement/reliability review batch

- Marked the five agreement concepts `agreement.bland-altman`, `agreement.categorical`, `agreement.internal-consistency`, `agreement.method-comparison` and `agreement.reliability` as reviewed after checking their full public API contracts and revising the English explanations.
- Coverage report now shows **5 reviewed** concepts; all remaining concepts stay draft pending their own review.

## 2026-12-20 — Step 61: verify decomposition, spectral and nonlinearity defaults

- Reviewed the public contracts for classical decomposition, STL, periodograms, Teraesvirta and White tests.
- Added the minimum-cycle requirements for decompose/STL, the default symmetric moving-average filter, specPgram's raw-periodogram/detrending defaults and spans precedence.
- Added Teraesvirta and White defaults, including the randomized hidden-unit count, retained principal components and seed behavior.

## 2026-12-20 — Step 62: complete time-series diagnostic and decomposition review batch

- Marked nine time-series concepts as reviewed after checking the public contracts for their constituent methods: autocorrelation, stationarity, cointegration, missing-value interpolation, forecast evaluation, intermittent demand, decomposition, spectral analysis and nonlinearity tests.
- Coverage report now shows **14 reviewed** concepts; the broader forecasting and state-space parent concepts remain draft because their full method sets still need review.

## 2026-12-20 — Step 63: complete causal-inference concept review batch

- Reviewed all five causal concepts against their public API contracts: matching, weighting, potential-outcomes mediation, product-of-coefficients mediation and moderated mediation.
- Added the matching/weighting defaults and estimand restrictions, mediate's treatment/simulation/interval defaults, and mediationMonteCarlo's 20,000-draw default.
- Removed duplicated or misplaced explanations so helper behavior stays in its own concept record.
- Marked the five concepts reviewed; cumulative total is **19 reviewed**.

## 2026-12-20 — Step 64: complete smoothing concept review batch

- Reviewed spline smoothing/interpolation, isotonic regression and robust running-median concepts against all five relevant public function contracts.
- Verified exact interpolation versus penalized smoothing, monotonicity constraints, span/end-rule defaults and runmed's unusual default missing-value action.
- Marked all three concepts reviewed; cumulative total is **22 reviewed**.

## 2026-12-20 — Step 65: complete mixed-model and regression review batch

- Reviewed linear mixed models, generalized mixed models, GEE, robust regression and quantile regression against their public API contracts.
- Verified REML and Laplace defaults, population-average versus subject-specific estimands, GEE's robust covariance, Huber/MAD defaults and tau=0.5.
- Marked five concepts reviewed; cumulative total is **27 reviewed**.

## 2026-12-20 — Step 66: review core linear-model, ANOVA and marginal-means concepts

- Reviewed the public contracts for `lm`, `aov`, `anova`, `Anova`, `onewayTest`, `aovEz` and `emmeans`.
- Clarified factor reference/contrast behavior and weighted least-squares limits; distinguished sequential Type I, marginal Type II and contrast-dependent Type III tests; documented the same-data requirement for model comparisons.
- Recorded repeated-measures factor ordering, duplicate-cell averaging, incomplete-subject removal and Type III/GG/generalized-eta defaults; added the relevant reference-grid, weighting, covariate-reduction, ordinal-scale and mixed-model df defaults for estimated marginal means.
- Marked `model.linear.regression`, `model.anova`, `model.repeated-anova` and `model.emmeans` reviewed. Cumulative reviewed concepts: **31**; remaining drafts: **137**.

## 2026-12-20 — Step 67: review generalized linear-model families

- Reviewed the public contracts for `glm` and `glmNb` across the general framework, binomial/logistic, Poisson, quasi-Poisson, Gamma and negative-binomial concepts.
- Recorded the Gaussian/identity GLM default, family-specific link defaults, finite/non-negative weight and offset rules, missing-row behavior, binomial factor event coding, quasi-likelihood AIC limitation and negative-binomial theta-estimation distinctions.
- Corrected the `glm` export mapping to include the negative-binomial concept: the general GLM can use a negative-binomial family, while `glmNb` estimates theta by maximum likelihood by default.
- Marked six concepts reviewed. Cumulative reviewed concepts: **37**; remaining drafts: **131**.

## 2026-12-20 — Step 68: review ordinal, multinomial, beta, Tobit and weighted GLM models

- Reviewed the public contracts for `clm`, `polr`, `multinom`, `betareg`, `tobit` and `svyglm`.
- Added the distinct ordinal-model level requirements and link defaults; clarified multinomial reference coding, penalty/offset behavior, beta-regression estimator and precision defaults, and Tobit's supported censoring distributions beyond the classical Gaussian default.
- Reconfirmed that `svyglm` is a simple positive-weight `ids = ~1` design, not a general complex-survey model, and documented its HC0 × n/(n−1) covariance and t(n−p) tests.
- Marked five concepts reviewed. Cumulative reviewed concepts: **42**; remaining drafts: **126**.

## 2026-12-20 — Step 69: review nonlinear, likelihood, comparison and robust descriptive models

- Reviewed the public contracts for `nls`, `btm`, `mle`, `free1way`, `ppr`, `line` and `medpolish`.
- Added nonlinear-regression start/algorithm/weight requirements; Bradley–Terry reference and PQL details; MLE optimizer/Hessian behavior; free1way permutation defaults; projection-pursuit smoother/refitting defaults; resistant-line iteration/missing-pair behavior; and median-polish convergence/missing-cell defaults.
- Kept `model.penalized` in draft: its public contract does not state alpha/standardize defaults, and the `penaltyFactor: Infinity` documentation conflicts with validation. Added an explicit warning rather than guessing or silently approving it.
- Marked seven concepts reviewed. Cumulative reviewed concepts: **49**; remaining drafts: **119**.

## 2026-12-20 — Step 70: review core meta-analysis models and correct network mapping

- Reviewed the public contracts for `rma`, `metareg`, `metaSubgroup`, `rmaMv` and `vcalc`.
- Added REML and z/95% defaults, zero-sampling-variance restrictions, parent-method inheritance and subgroup Q.b/Q.w behavior, multilevel input/covariance requirements, and the distinction between sampling-error and true-effect covariance.
- Corrected the export mapping for `decompDesign`: its Q decomposition is a network meta-analysis procedure, not a general multivariate meta-analysis method. Added the corresponding source reference to `meta.network`.
- Kept `meta.effect-size` in draft because the `escalc` public contract's prose measure list conflicts with its accepted-values list; recorded the default continuity-correction behavior without guessing the unresolved catalogue.
- Marked four concepts reviewed. Cumulative reviewed concepts: **53**; remaining drafts: **115**.

## 2026-12-20 — Step 71: review publication-bias, influence and heterogeneity diagnostics

- Reviewed the public contracts for `metabias`, `trimfill`, `metainf`, `metacum`, `baujat`, `heterogeneityIntervals`, `genqInterval` and `robustRma`.
- Added minimum-study requirements and the continuous-outcome-only Egger default; documented trim-and-fill's L0/REML behavior, common-effect defaults for influence analyses, cumulative study-order handling, Baujat's coordinate-only output, heterogeneity interval targets and CR1/CR2 cluster-robust inference.
- Rechecked network and sparse-event contracts but kept both concepts in draft because their public metadata contain unresolved defaults (netmeta tau-squared and Mantel–Haenszel/Peto continuity correction). Their known method distinctions and warnings were added without guessing.
- Marked four concepts reviewed. Cumulative reviewed concepts: **57**; remaining drafts: **111**.

## 2026-12-20 — Step 72: review meta-analysis wrappers for common study designs

- Reviewed the public contracts for `metabin`, `metacont`, `metacor`, `metainc` and `metaprop`.
- Clarified the binary RR/MH default and measure-specific zero-event inclusion; continuous MD/SMD/ROM behavior and no-weight cases; Fisher-z versus direct-correlation variance/sample-size requirements; incidence-rate MH versus inverse-variance pooling and zero-count correction; and single-proportion PLOGIT/inverse-variance defaults versus the separate GLMM function.
- Marked five concepts reviewed. Cumulative reviewed concepts: **62**; remaining drafts: **106**.

## 2026-12-20 — Step 73: review single-group mean, rate and proportion meta-analysis

- Reviewed the public contracts for `metamean`, `metarate` and `metapropGlmm`.
- Added raw/log mean scales and zero-SD exclusion; single-rate transformations, zero-count correction scope and the missing time-denominator validation; and the single-proportion random-intercept logistic GLMM, quadrature default, common-effect comparator and heterogeneity tests.
- Marked three concepts reviewed. Cumulative reviewed concepts: **65**; remaining drafts: **103**.

## 2026-12-20 — Step 74: review one-sample, independent and paired t tests

- Reviewed the public `tTest` vector and formula overloads.
- Clarified the `y ~ g`, `y ~ 1` and `Pair(a, b) ~ 1` formula forms; x-minus-y direction; first group level convention; Welch versus pooled-variance behavior; and paired missing-row handling.
- Marked three concepts reviewed. Cumulative reviewed concepts: **68**; remaining drafts: **100**.

## 2026-12-20 — Step 75: review independent, paired and multi-group rank tests

- Reviewed the public contracts for `wilcoxTest`, `brunnerMunzelTest` and `kruskalTest`.
- Added Wilcoxon automatic exactness, conditional handling of ties/zeros and Pratt convention; Brunner–Munzel relative-effect direction and degenerate-variance behavior; and Kruskal–Wallis input forms, chi-square reference and formula missingness.
- Marked four concepts reviewed. Cumulative reviewed concepts: **72**; remaining drafts: **96**.

## 2026-12-20 — Step 76: review blocked and ordered rank tests

- Reviewed the public contracts for `friedmanTest`, `quadeTest`, `jonckheereTest` and `pageTest`.
- Distinguished Friedman chi-square and Quade F references; documented the complete unreplicated-block requirement and matrix/formula missingness differences; recorded Jonckheere variant-specific ordering, exactness and p-value behavior; and clarified Page's treatment/block ordering and complete-cell requirement.
- Marked three concepts reviewed. Cumulative reviewed concepts: **75**; remaining drafts: **93**.

## 2026-12-20 — Step 77: review variance and two-sample scale tests

- Reviewed the public contracts for `varTest`, `bartlettTest`, `leveneTest`, `flignerTest`, `ansariTest` and `moodTest`.
- Clarified the normal-population F/Bartlett assumptions, Levene median/mean centres, Fligner–Killeen rank statistic, Ansari–Bradley exactness and location-zero scale interval, and Mood's tie/minimum-sample behavior.
- Marked two concepts reviewed. Cumulative reviewed concepts: **77**; remaining drafts: **91**.

## 2026-12-20 — Step 78: review z tests and dose-versus-control trend procedures

- Reviewed the public contract for `zTest`: known positive finite population SDs, minimum three usable observations per sample, NaN omission, defaults and one-sided open intervals.
- Rechecked `williamsTest` and `shirleyWilliamsTest`; added the Williams common-variance/isotonic/critical-value requirements and Shirley–Williams ordering/permutation details, but kept the combined concept in draft because its public documentation conflicts on the method default.
- Marked one concept reviewed. Cumulative reviewed concepts: **78**; remaining drafts: **90**.

## 2026-12-20 — Step 79: review p-value adjustment and parametric post-hoc comparisons

- Reviewed the public contracts for `pAdjust`, Tukey/Tukey–Kramer, Games–Howell, Scheffé, Tamhane T2, `dunnettTest` and `glhtDunnett`.
- Clarified the distinction between p-value adjustment and simultaneous post-hoc procedures; recorded Holm and family-size defaults, variance/reference-distribution differences among all-pairs procedures, and control ordering plus distinct two-sided p-value constructions for the Dunnett implementations.
- Marked three concepts reviewed. Cumulative reviewed concepts: **81**; remaining drafts: **87**.

## 2026-12-20 — Step 80: review rank-based post-hoc comparison procedures

- Reviewed the public contracts for DSCF, Conover, Dunn, Nemenyi, Friedman post-hoc Conover/Nemenyi and `pairwiseWilcoxTest`.
- Recorded each procedure's statistic and reference distribution, Conover single-step versus adjusted-t behavior, Dunn's Holm default, Nemenyi tie-correction distinction, complete-block requirements, and pairwise Wilcoxon adjustment/exactness/Pratt behavior.
- Marked three concepts reviewed. Cumulative reviewed concepts: **84**; remaining drafts: **84**.

## 2026-12-20 — Step 81: review rank-based many-to-one and pairwise t procedures

- Reviewed the public contracts for Steel, Conover and Dunn many-to-one tests, Friedman Nemenyi many-to-one comparisons, and `pairwiseTTest`.
- Clarified method-specific control ordering, rank statistics and tie handling, single-step simultaneous normal/multivariate-t references, complete-block requirements, and pairwise t pooled-SD versus matched-position behavior.
- Marked three concepts reviewed. Cumulative reviewed concepts: **87**; remaining drafts: **81**.

## 2026-12-20 — Step 82: review standalone p-value adjustment

- Reviewed the direct `pAdjust` concept separately from the umbrella multiple-comparison workflow.
- Recorded the supported adjustment methods, Holm default, `fdr` alias, NaN preservation, family-size `n` semantics and Hommel's integer/maximum-size restriction; reiterated that adjustment does not create contrast estimates or simultaneous intervals.
- Marked one concept reviewed. Cumulative reviewed concepts: **88**; remaining drafts: **80**.

## 2026-12-20 — Step 83: review contingency-table and goodness-of-fit tests

- Reviewed the public contracts for `chisqTest`, `fisherTest`, `boschlooTest` and `gTest`.
- Distinguished Pearson's margin-based chi-square test, Fisher's fixed-margin exact test, Boschloo's unconditional 2×2 test and the likelihood-ratio G test; recorded Yates/simulation behavior, expected-count warnings, odds-ratio interval defaults and goodness-of-fit probability defaults.
- Marked two concepts reviewed. Cumulative reviewed concepts: **90**; remaining drafts: **78**.

## 2026-12-20 — Step 84: review Kaplan–Meier, log-rank, Cox and PH diagnostics

- Reviewed the public contracts for `survfit`, `survdiff`, `coxph` and `coxZph`.
- Added survival/event coding and counting-process risk-set rules, KM/Nelson–Aalen defaults, rho-weighted log-rank behavior, Efron/timefix defaults, robust-variance activation and the distinction between robust and model-based Cox inference; clarified the retained-row and covariance limitations of coxZph.
- Marked four concepts reviewed. Cumulative reviewed concepts: **94**; remaining drafts: **74**.

## 2026-12-20 — Step 85: review time-dependent, frailty and competing-risk survival methods

- Reviewed the public contracts for `tmerge`, `survSplit`, `coxme`, `cuminc` and `crr`.
- Added time-dependent interval construction and tie rules, coxme's Gaussian random effects/sparse approximation/exact time handling, Aalen–Johansen and Gray behavior, and Fine–Gray cause/censor coding, censoring weights, cengroup and convergence details.
- Marked four concepts reviewed. Cumulative reviewed concepts: **98**; remaining drafts: **70**.

## 2026-12-20 — Step 86: review parametric survival regression and RMST

- Reviewed the public contracts for `survreg` and `rmst2`.
- Added censoring/distribution defaults, t-family degrees of freedom, interval-data requirements, positive weights and strata/scale restrictions; clarified RMST/RMTL estimands, default common follow-up horizon, explicit tau bounds and arm/status data handling.
- Marked two concepts reviewed. Cumulative reviewed concepts: **100**; remaining drafts: **68**.

## 2026-12-20 — Step 87: review mean-test and precision-based study planning

- Reviewed the public contracts for `powerTTest`, `twoSampleMeanEquality`, `epiSssimpleestc` and `epiSssimpleestb`.
- Clarified the t-test power solve-one-unknown rule and design types, the distinct normal-approximation mean-equality formula and allocation convention, and the different finite-population corrections for mean versus proportion precision; documented imperfect-test sensitivity/specificity and rounding defaults.
- Marked three concepts reviewed. Cumulative reviewed concepts: **103**; remaining drafts: **65**.

## 2026-12-20 — Step 88: review paired-binary sample-size and power calculations

- Reviewed the public contracts for `mcnemarSampleSize`, `powerPaired2x2` and `ssizePaired2x2`.
- Distinguished Connor's unrounded approximation from exact McNemar power; recorded discordant-pair inputs and constraints, exact-test defaults, non-monotone discrete power and the first-n search/maximum-pair behavior.
- Marked one concept reviewed. Cumulative reviewed concepts: **104**; remaining drafts: **64**.

## 2026-12-20 — Step 89: review phase-II and group-sequential designs

- Reviewed the public contracts for `gsdesignNormal`, `gsdesignBinomial`, `gsdesignSurvival`, `ph2simon`, `ph2single` and `selectionDesign`.
- Added information-fraction/event-count rules, O'Brien–Fleming efficacy default and optional futility boundary, binomial allocation/CPS defaults, Simon exact enumeration and search limits, and randomized tie handling/non-monotone search in selection designs.
- Marked one concept reviewed. Cumulative reviewed concepts: **105**; remaining drafts: **63**.

## 2026-12-20 — Step 90: review survival and Cox trial-planning calculations

- Reviewed all 15 public contracts covering Cox equality/equivalence/NIS, required event counts, Freedman CT, Schoenfeld/Latouche Cox power/sample size, Cox interaction, stratified log-rank, and exponential two-arm survival equality/equivalence/NIS.
- Distinguished participant totals, per-arm sizes and required events; documented pilot-data estimates, first-time censor handling in powerCT, one-sided stratified alpha, accrual constraints, integer versus unrounded outputs and null-side warnings.
- Marked one concept reviewed. Cumulative reviewed concepts: **106**; remaining drafts: **62**.

## 2026-12-20 — Step 91: review classical power and sample-size methods

- Reviewed the public contracts for powerAnovaTest, powerPropTest, the pwr t/normal/proportion/ANOVA/chi-square/GLM/correlation family, wpCorrelation, wpRmanova and powerFree1wayTest.
- Clarified effect-size scales and their planning-benchmark labels, per-group/pair sample-size conventions, unequal allocation, partial-correlation constraints, repeated-measures effect type (actual between-effect default), and exact Fisher-information calculation for free1way.
- Kept the pwr2pTest solve-one-unknown detail explicitly open because its public contract does not state the complete rule; did not infer unsupported combinations. Marked the concept reviewed with this limitation recorded.
- Marked one concept reviewed. Cumulative reviewed concepts: **107**; remaining drafts: **61**.

## 2026-12-20 — Step 92: review mean/proportion equivalence and non-inferiority trial formulas

- Reviewed the public contracts for `twoSampleMeanEquivalence`, `twoSampleMeanNis`, `twoSampleProportionEquality`, `twoSampleProportionEquivalence` and `twoSampleProportionNis`.
- Added the group-1 output convention, the distinction between assumed true differences and margins, proportion variance/effect-size separation, and the null-side warning behavior. These calculations are now documented in the umbrella trial-planning concept.
- The umbrella `power.trial` concept remains draft because its remaining exports still need a complete audit. The reviewed-concept count is unchanged: **107 reviewed**; **61 drafts** remain.

## 2026-12-20 — Step 93: review epiR two-group equivalence, NIS and superiority families

- Reviewed the public contracts for `epiSsequb`, `epiSsequc`, `epiSsninfb`, `epiSsninfc`, `epiSssupb` and `epiSssupc`.
- Added the mean/proportion split, equality-versus-equivalence margin convention, NIS/superiority roles, solve-n-or-power behavior, treatment/control allocation and rounding defaults. Flagged shared `type`/`sidedTest` fields that are ignored or oddly defaulted in some procedures.
- The umbrella `power.trial` concept remains draft pending a complete audit of its remaining exports. Reviewed count remains **107**; draft count remains **61**.

## 2026-12-20 — Step 94: complete the clinical-trial planning export crosswalk

- Cross-checked all **37** exports in `power.trial` against the reviewed dedicated concepts and the detailed equivalence/equality/NIS/superiority sections added in Steps 92–93.
- Confirmed that all exports are covered: 26 by reviewed sub-concepts and the remaining 11 by the umbrella's documented epiR/TrialSize sections. Recorded the distinct output units and warned against transferring rounding/allocation conventions between functions.
- Marked `power.trial` reviewed. Cumulative reviewed concepts: **108**; remaining drafts: **60**.

## 2026-12-20 — Step 95: review descriptive summaries, distribution displays and frequency tables

- Reviewed the public contracts for the location/spread, distribution-shape, distribution-visual, frequency-table and boxplot-statistics function families.
- Added exact missing-value and empty-input behavior, sample-variance/quantile/MAD/CV defaults, geometric/weighted mean edge cases, mode ties, skewness/kurtosis estimators, histogram bin rules, ECDF requirements, density FFT/bandwidth/weight limitations, table/tabulate/xtabs distinctions and boxplot infinity handling.
- Marked five concepts reviewed. Cumulative reviewed concepts: **113**; remaining drafts: **55**.


## 2026-12-20 — Step 63: complete correlation coefficient and test review

- Reviewed the public contracts for `cor` and `corTest`, including vector and matrix forms, Pearson/Spearman/Kendall methods, alternative hypotheses, exact/asymptotic rank-test behavior, confidence intervals and missing-value policies.
- Clarified that `corTest` tests a zero population correlation and that its Pearson interval is not a rank-correlation interval. Documented the matrix form of `cor` and the non-positive-semidefinite risk of pairwise-complete correlation matrices.
- Marked `association.correlation` reviewed. Counts are now **114 reviewed, 54 draft**; concept/API coverage remains unchanged.


## 2026-12-20 — Step 64: complete Grubbs single-outlier review

- Checked the public `grubbsTest` contract, the implemented type-10 statistic and p-value, its regression tests, and the published `outliers::grubbs.test` reference manual.
- Clarified automatic endpoint selection, `opposite`, the one-sided default and `twoSided` adjustment, the G/U statistics, normal-population assumption, and the n=2 boundary (accepted by the function but yielding undefined statistics and p = NaN).
- Strengthened cautions about non-normal data, data deletion and repeated unadjusted testing. Marked `test.grubbs-outlier` reviewed; counts are now **115 reviewed, 53 draft**.


## 2026-12-20 — Step 65: complete one-sample proportion-test review

- Reviewed the public contracts and implementations of `binomTest` and one-group `propTest`.
- Distinguished exact probability-ordered binomial inference with Clopper–Pearson intervals from the chi-square approximation with Yates correction and continuity-corrected Wilson intervals. Recorded their different null-probability domains and the expected-count warning.
- Marked `test.proportion.one` reviewed; counts are now **116 reviewed, 52 draft**.


## 2026-12-20 — Step 66: complete paired categorical-outcome review

- Reviewed the public contracts and implementations of `mcnemarTest`, `cochranQTest` and `stuartMaxwellTest`.
- Corrected the family explanation to distinguish binary McNemar, multi-category Bowker symmetry, Cochran Q for repeated binary complete blocks, and Stuart–Maxwell marginal homogeneity. Documented the different null hypotheses, correction scope, missing-block handling, degrees of freedom and singular-table limitation.
- Added the three method-specific API contracts as provenance references. Marked `test.proportion.paired` reviewed; counts are now **117 reviewed, 51 draft**.


## 2026-12-20 — Step 67: complete independent-proportion review

- Reviewed the public contracts and implementations of `propTest` and `pairwisePropTest` for independent groups.
- Clarified equality versus specified-proportion nulls, omnibus degrees of freedom, directional-alternative restrictions, continuity-correction scope, expected-count warnings, and Holm-adjusted pairwise follow-up.
- Added the pairwise API contract as a provenance reference. Marked `test.proportion.independent` reviewed; counts are now **118 reviewed, 50 draft**.


## 2026-12-20 — Step 68: complete proportion-trend review

- Reviewed the public `propTrendTest` contract and implementation, including the weighted regression on numeric group scores, one-degree-of-freedom chi-square reference, default/equally spaced scores, missing-score behavior and degenerate all-zero/all-one cases.
- Corrected the interpretation: the returned statistic is unsigned and the function provides neither a signed slope nor an alternative field, so its p-value does not identify increasing versus decreasing direction.
- Marked `test.proportion.trend` reviewed; counts are now **119 reviewed, 49 draft**.


## 2026-12-20 — Step 69: complete exact Poisson-rate review

- Reviewed the public `poissonTest` contract and implementation and the Analysis guide's count/overdispersion discussion.
- Verified the one-sample exact Poisson test and Garwood interval, the two-sample conditional-binomial construction and transformed Clopper–Pearson interval, exposure/rate-ratio conventions, probability-ordered two-sided p-value, one-sided intervals and zero-count boundary.
- Strengthened the cautions for overdispersion, clustering, heterogeneity and time-varying rates. Marked `test.poisson.rate` reviewed; counts are now **120 reviewed, 48 draft**.


## 2026-12-20 — Step 70: complete Kolmogorov–Smirnov distribution-test review

- Reviewed the public `ksTest` contract and implementation for one-sample CDF and two-sample empirical-CDF forms.
- Clarified D+/D− direction, the continuous fully specified one-sample null, the estimated-parameter caveat, and the different tie behavior of one- and two-sample tests. Verified exactness thresholds, tie-aware two-sample exact calculation, asymptotic warning and one-sample exact-work limit.
- Marked `test.distribution-equality` reviewed; counts are now **121 reviewed, 47 draft**.


## 2026-12-20 — Step 71: complete normality-test family review

- Reviewed the Shapiro–Wilk, Anderson–Darling, Cramér–von Mises, Lilliefors, Shapiro–Francia, Pearson chi-square, one-sample KS and Jarque–Bera contracts and implementations.
- Verified method-specific sample-size and missing-value rules, fitted-parameter calibration, Pearson's degrees-of-freedom adjustment, Cramér–von Mises' lower p-value warning and Jarque–Bera's moment convention/asymptotic chi-square reference.
- Clarified that ordinary one-sample KS is not valid with a normal CDF fitted from the same sample (use Lilliefors or another appropriate procedure). Marked `test.normality-distribution` reviewed; counts are now **122 reviewed, 46 draft**.


## 2026-12-20 — Step 72: complete partial-correlation review

- Reviewed the public `partialR` contract and implementation. Confirmed the selected pair is linearly adjusted for every other matrix column, with 0-based indices and a complete finite matrix requirement.
- Clarified the residual-correlation interpretation, two-column Pearson special case, coefficient-only output and singularity/zero-variance cautions. Marked `association.partial-correlation` reviewed; counts are now **123 reviewed, 45 draft**.


## 2026-12-20 — Step 73: complete ordinal-association review

- Reviewed the contracts and implementations of `polychor`, `polyserial` and `goodmanKruskalGamma`.
- Distinguished latent bivariate-normal polychoric/polyserial correlations from rank-based gamma. Clarified two-step versus joint-ML estimates, `stdErr` model-fit output, missing/category handling, correlation-bound warnings, tie exclusion and gamma's Wald interval/no-p-value behavior.
- Added all three method-specific contracts as provenance references. Marked `association.ordinal` reviewed; counts are now **124 reviewed, 44 draft**.


## 2026-12-20 — Step 74: complete Mauchly sphericity-test review

- Reviewed the public `mauchlyTest` contract and `src/models/mauchly.ts` against the R stats reference manual.
- Corrected a consequential default distinction: `X: "~0"` is the API default, but the conventional repeated-measures contrast test uses `X: "~1"` to remove the intercept. Documented M/X/ idata spaces, group residualization, whole-row missingness, residual-df constraints, the asymptotic chi-square approximation and the absence of GG/HF epsilon outputs.
- Clarified that sphericity is weaker than compound symmetry and is automatic for the usual two-level contrast. Marked `test.sphericity` reviewed; counts are now **125 reviewed, 43 draft**.


## 2026-12-20 — Step 75: complete Cohen's d and Hedges' g review

- Reviewed the `cohensD` and `hedgesG` contracts and the shared `standardizedDifference` implementation.
- Specified the one-sample, pooled independent, unpooled independent and paired denominators; the appropriate degrees of freedom for Hedges' J correction; complete-pair/missing-value handling; and noncentral-t confidence intervals with one-sided open bounds.
- Clarified that `cohensD({adjust: true})` returns the Hedges-corrected effect, while `hedgesG` always applies it. Marked `effect.standardized.mean` reviewed; counts are now **126 reviewed, 42 draft**.


## 2026-12-20 — Step 76: complete proportion and categorical effect-size review

- Reviewed the contracts and implementations of `esH`, `esW1` and `esW2`.
- Verified the arcsine-square-root difference, goodness-of-fit discrepancy and independence-table discrepancy formulas. Clarified that probability entries are range-checked but normalization is not checked, and recorded the zero-null-probability and zero-margin cases.
- Marked `effect.standardized.proportion` reviewed; counts are now **127 reviewed, 41 draft**.


## 2026-12-20 — Step 77: complete ANOVA effect-size review

- Reviewed `etaSquared`, `omegaSquared` and `epsilonSquared` contracts, the shared implementation, and R comparison tests for ordinary and repeated-measures ANOVA.
- Clarified partial/non-partial formulas, generalized eta squared, repeated-measures error strata, noncentral-F intervals and dependence on the supplied sums-of-squares table.
- Recorded the one-term ordinary-table exception: the returned value is non-partial and columns use `Omega2`/`Epsilon2` rather than partial names; this override does not apply to Error() strata or aovEz. Marked `effect.standardized.anova` reviewed; counts are now **128 reviewed, 40 draft**.


## 2026-12-20 — Step 78: complete risk/odds measure review

- Reviewed `binomCI`, `binomDiffCI`, `binomRatioCI` and `oddsRatio` contracts and implementations.
- Verified risk difference/risk ratio/odds ratio estimands, interval defaults and alternatives, one-sided bounds, odds-ratio table orientation and its three p-values, expected-count warning and zero-cell conventions.
- Added the case-control sampling distinction: absolute risks and risk ratios are not identified by outcome-based case-control sampling alone, while the odds ratio is estimable. Marked `effect.odds-risk-rate` reviewed; counts are now **129 reviewed, 39 draft**.


## 2026-12-20 — Step 79: complete diagnostic-accuracy review

- Reviewed the `diagnosticTests` contract and implementation, including the TP/FP/FN/TN table orientation and every reported metric.
- Clarified the conditioning direction of sensitivity/specificity versus PPV/NPV, target-prevalence recalculation, the case-control sampling limitation, and the scope of the interval-method option.
- Documented that LR/diagnostic-OR intervals remain log/Woolf approximations even when proportion intervals use the exact method, and recorded zero-cell, Youden and NND boundary behavior. Marked `diagnostic.test-accuracy` reviewed; counts are now **130 reviewed, 38 draft**.


## 2026-12-20 — Step 80: complete binary ROC review

- Reviewed the `roc`, `auc`, `ciAuc`, `rocTest` and `smoothRoc` contracts and implementations.
- Clarified class-level ordering and automatic direction, half-credit ties in AUC, partial-AUC specificity/sensitivity axes (not FPR by default), McClish correction and below-diagonal boundary.
- Distinguished DeLong/bootstrap AUC comparisons from Venkatraman's whole-curve permutation test and fixed-coordinate comparisons; documented paired/unpaired design and smoothing caveats. Marked `diagnostic.roc` reviewed; counts are now **131 reviewed, 37 draft**.


## 2026-12-20 — Step 81: complete mean-equivalence review

- Reviewed `tost`, `tTOST`, `tsumTOST`, `logTOST` and `bootTTOST` contracts and implementations.
- Verified the two null hypotheses, maximum one-sided p-value, 1−2α dual interval, design-specific Welch/pooled/paired estimands, summary-statistic requirements, standardized-effect conventions, geometric-mean ratio bounds, EQU/MET distinction and bootstrap resampling.
- Clarified which functions support one-sample/paired designs and that `tost` is two-sample and equivalence-only. Marked `test.equivalence.mean` reviewed; counts are now **132 reviewed, 36 draft**.


## 2026-12-20 — Step 82: complete rank-based equivalence review

- Reviewed `wilcoxTOST` and its underlying signed-rank/rank-sum implementation.
- Clarified the rank-sum location-shift versus signed-rank symmetry-centre estimands, Hodges–Lehmann/pseudomedian estimates, normal approximation and tie handling, zero-difference difference between test and effect size, and rank-biserial/concordance/WMW-odds outputs.
- Documented the absolute root-search tolerance and the distinct EQU/MET conclusions. Marked `test.equivalence.rank` reviewed; counts are now **133 reviewed, 35 draft**.


## 2026-12-20 — Step 83: complete two-proportion equivalence review

- Reviewed `binomDiffEquivalenceTest` contract and implementation.
- Verified the absolute risk-difference bounds, both boundary nulls, maximum one-sided p-value, strict rejection rule, 1−2α dual interval and Miettinen–Nurminen/Farrington–Manning/Wald variance definitions.
- Documented the Wald zero-variance boundary and that the procedure is for independent groups (not paired or one-sided non-inferiority). Marked `test.equivalence.proportion` reviewed; counts are now **134 reviewed, 34 draft**.


## 2026-12-20 — Step 84: complete equivalence-framework overview

- Reviewed the umbrella equivalence concept against the three specialized concept reviews and all seven function contracts.
- Added a function/design selection guide and clarified the scale of the equivalence margin, EQU/MET decision rules and 1−2α interval duality.
- Corrected the boundary between minimal-effect testing and non-inferiority: MET is not a non-inferiority procedure, and no dedicated non-inferiority function is included in this family. Marked `test.equivalence` reviewed; counts are now **135 reviewed, 33 draft**.


## 2026-12-20 — Step 85: complete standardized-effect overview

- Reviewed the umbrella effect-size guide against the specialized mean, ANOVA and categorical effect-size records.
- Added a design-to-measure selection map, clarified denominator and ANOVA estimand reporting, and identified which APIs provide uncertainty intervals versus point estimates only.
- Marked `effect.standardized` reviewed; counts are now **136 reviewed, 32 draft**.


## 2026-12-20 — Step 86: complete time-dependent ROC review

- Reviewed `timeROC`, `timeROCCompare`, `timeROCConfint`, `timeROCAucCurve`, `timeROCAucDiff`, `survivalROC` and `seSpPPVNPV` contracts and implementations.
- Clarified cumulative/dynamic cases and controls, the two competing-risk control definitions, IPCW assumptions and iid restrictions, same-subject/time comparison rules, simultaneous multiplier bands, output scale differences, KM/NNE single-time ROC and time-dependent predictive values.
- Marked `diagnostic.time-dependent` reviewed; counts are now **137 reviewed, 31 draft**.


## 2026-12-20 — Step 87: complete runs-test review

- Reviewed the `runsTest` contract, implementation and R comparison tests.
- Verified the conditional-on-counts expectation and variance, z statistic, absence of continuity correction, alternative-tail directions, two-category/missing-value rules and the two-observation zero-variance boundary.
- Clarified that fewer runs indicate clustering and more runs indicate alternation. Marked `test.sequence-randomness` reviewed; counts are now **138 reviewed, 30 draft**.


## 2026-12-20 — Step 88: complete Williams/Shirley–Williams review

- Reviewed both dose-versus-control contracts and the shared implementation in `src/htest/williams.ts`.
- Resolved the Shirley–Williams method-default ambiguity from runtime behavior: the default two-sided alternative changes the nominal look-up default to boot/permutation with a warning; boot also forces two-sided if requested otherwise.
- Clarified the parametric common-variance Williams assumptions, isotonic means, critical-value limits, Shirley–Williams re-ranking and result conventions, and explicit control/dose ordering. Marked `test.dose-control.trend` reviewed; counts are now **139 reviewed, 29 draft**.


## 2026-12-20 — Step 89: complete Mahalanobis-distance review

- Reviewed the `mahalanobis` contract, implementation and multivariate guide.
- Clarified squared-distance output, row/vector conventions, centring and inverse-covariance options, caller-supplied positive-definite covariance, and the distinction between known population parameters and same-sample estimated parameters for chi-square calibration.
- Documented that robust estimation and outlier cutoffs are not performed by this function. Marked `multivariate.distance` reviewed; counts are now **140 reviewed, 28 draft**.


## 2026-12-20 — Step 90: complete PCA and rotation review

- Reviewed `princomp`, `varimax` and `promax` contracts and implementation.
- Verified divisor-n covariance, correlation scaling, sample/variable and constant-column constraints, covmat/no-scores behavior, loading sign convention, score calculation, Kaiser normalization and promax power.
- Clarified orthogonal versus oblique rotation and the distinction between PCA (total variance) and common-factor analysis (latent shared variance). Marked `multivariate.pca` reviewed; counts are now **141 reviewed, 27 draft**.


## 2026-12-20 — Step 91: complete clustering-method review

- Reviewed `hclust`, `kmeans`, `ckmeans` and `silhouette` contracts and implementations.
- Verified the eight linkage methods/default and Ward variants, centroid/median inversions, k-means initialization/objective/algorithm limits, deterministic one-dimensional ckmeans/BIC selection and the silhouette formula/degenerate cases.
- Clarified that ckmeans is not multivariate k-means and that silhouette is internal validation, not proof of real clusters. Marked `multivariate.cluster` reviewed; counts are now **142 reviewed, 26 draft**.


## 2026-12-20 — Step 92: complete multidimensional-scaling review

- Reviewed `cmdscale`, `isoMDS` and `sammon` contracts and implementations.
- Verified classical double-centering/eigenvalue behavior, Cailliez correction and GOF ratios; non-metric monotone disparities/Stress-1; and Sammon inverse-dissimilarity weighting, positive-distance constraints and convergence checks.
- Clarified arbitrary map orientation, method-specific stress scales and the distinction between ordination and clustering. Marked `multivariate.mds` reviewed; counts are now **143 reviewed, 25 draft**.


## 2026-12-20 — Step 93: complete linear discriminant analysis review

- Reviewed `lda` and `ldaPredict` contracts and implementation.
- Verified pooled within-class covariance, common-covariance/multivariate-normal model, rank and class-count limits, prior normalization, missing-data handling, leave-one-out CV return type and plug-in prediction behavior.
- Clarified that CV output is not a fitted model and that priors affect posterior probabilities. Marked `multivariate.lda` reviewed; counts are now **144 reviewed, 24 draft**.


## 2026-12-20 — Step 94: complete naive Bayes review

- Reviewed `naiveBayes` and `naiveBayesPredict` contracts and implementation.
- Verified class-frequency priors, conditional-independence model, Gaussian/categorical likelihoods, Laplace smoothing, unseen-level handling, posterior outputs and numeric-predictor SD requirements.
- Identified and recorded an API description/runtime discrepancy: `naAction` is described as defaulting to `omit`, but when omitted the implementation skips missing values per predictor; row-wise omission occurs only when `naAction` is explicitly supplied. The guide documents runtime behavior pending upstream reconciliation. Marked `multivariate.bayes-classifier` reviewed; counts are now **145 reviewed, 23 draft**.


## 2026-12-20 — Step 95: complete maximum-likelihood factor-analysis review

- Reviewed the `factanal` contract, implementation and R comparison tests.
- Verified the common-factor/uniqueness model, p≥3 and factor-count degrees-of-freedom formula, uniqueness bounds and L-BFGS-B optimization, likelihood-ratio chi-square fit test, covariance-matrix/nObs restrictions, rotations and regression/Bartlett score formulas.
- Clarified that scores require raw observations and that covariance-only fits need nObs for a test p-value. Marked `multivariate.factor-analysis` reviewed; counts are now **146 reviewed, 22 draft**.


## 2026-12-20 — Step 96: complete canonical-correlation review

- Reviewed the `cancor` contract and implementation.
- Verified paired-row and finite-value requirements, centering/no-centering semantics, pivoted-QR rank tolerance, SVD ordering and number of canonical roots, original-unit coefficient normalization and deterministic sign conventions.
- Clarified that rank-reduced columns are omitted from coefficient matrices and that the function returns no inferential tests or confidence intervals. Marked `multivariate.canonical` reviewed; counts are now **147 reviewed, 21 draft**.


## 2026-12-20 — Step 97: complete correspondence-analysis review

- Reviewed `ca` and `mjca` contracts and implementations.
- Verified simple CA's standardized residual/SVD geometry, chi-square inertia, profile distances and supplementary projections; verified MCA complete-case handling, global category indexing, adjusted/indicator/Burt variants, JCA rejection and lambda-specific outputs.
- Clarified that the MCA variants use different inertia definitions and should not be compared directly. Marked `multivariate.correspondence` reviewed; counts are now **148 reviewed, 20 draft**.


## 2026-12-20 — Step 98: complete MANOVA review

- Reviewed `manova` and `manovaSummary` contracts and implementation.
- Verified the multivariate cbind response, sequential Type I term SSPs and formula-order dependence, residual full-rank constraint, four multivariate statistics and approximate F tests, optional intercept row and Roy upper-bound approximation.
- Clarified that the tests are joint across responses and are not separate univariate ANOVAs. Marked `multivariate.manova` reviewed; counts are now **149 reviewed, 19 draft**.


## 2026-12-20 — Step 99: complete cumulative-link mixed-model review

- Reviewed `clmm`, `clmmSummary`, `clmmVcov`, `clmmPredict` and `clmmAnova` contracts and implementations, plus the threshold parameterizations.
- Verified the cumulative-link/proportional-odds equation and coefficient direction, factor order, links/threshold structures, crossed/nested random effects, Laplace/quadrature restrictions, Wald/Hessian outputs, population versus conditional prediction and nested likelihood-ratio comparisons.
- Clarified that default predictions set random effects to zero rather than integrate over them, and documented Hessian/variance-boundary diagnostics. Marked `model.mixed.ordinal` reviewed; counts are now **150 reviewed, 18 draft**.


## 2026-12-20 — Step 100: complete penalized-regression review

- Reviewed `glmnet`, `cvGlmnet`, `glmnetCoef` and `glmnetPredict` contracts and implementation.
- Resolved previously open defaults from runtime: alpha = 1, standardize = true and intercept = true. Confirmed Infinity penalty factors exclude predictors and supplied lambda values are sorted descending, contrary to stale contract details.
- Verified family-specific response constraints, lambda-path defaults/stopping, grouped multinomial penalty, CV fold requirements/measures/lambdaMin/lambda1se and prediction types. Marked `model.penalized` reviewed; counts are now **151 reviewed, 17 draft**.


## 2026-12-20 — Step 101: complete log-linear model review

- Reviewed `loglin`, `loglm`, `loglmAnova` and `loglmResiduals` contracts and implementation.
- Verified maximal-margin hierarchy, conditional-independence interpretation, IPF stopping rule, sampling/structural-zero distinction, df adjustment difference between loglin and loglm, G²/Pearson outputs, nested/saturated likelihood-ratio tests and residual definitions.
- Documented the relatively loose default eps = 0.1 and iteration limits. Marked `model.loglinear` reviewed; counts are now **152 reviewed, 16 draft**.


## 2026-12-20 — Step 102: complete meta-analysis effect-size review

- Reviewed `escalc` contract, implementation and meta-analysis guide.
- Verified all 13 runtime measures and variance formulas, direction conventions, Hedges-g correction, Fisher-z conditions, continuity-correction behavior, and the fact that `drop00` produces NaN rows rather than removing them.
- Recorded contract/runtime mismatches: the measure constraint lists only six of 13 supported measures, and add/to are implemented for all count measures despite narrower contract wording. Marked `meta.effect-size` reviewed; counts are now **153 reviewed, 15 draft**.


## 2026-12-20 — Step 103: complete sparse meta-analysis review

- Reviewed `rmaMh`, `rmaPeto` and `rmaGlmm` contracts and implementations.
- Clarified common-effect MH/Peto versus GLMM random effects; UM.FS/UM.RS/CM.EL/CM.AL and ML/EE; quadrature restrictions; raw-count likelihood versus auxiliary continuity-corrected yi/vi; and model-specific uninformative-study handling.
- Recorded contract/runtime mismatches: add default metadata (1 vs runtime 0.5) and btt index constraint (zero-based vs runtime one-based). Marked `meta.sparse` reviewed; counts are now **154 reviewed, 14 draft**.


## 2026-12-20 — Step 104: complete network meta-analysis review

- Reviewed `netmeta`, `netcomb`, `discomb` and `decompDesign` contracts and implementation.
- Resolved the open tau² default: omitted tau² is estimated by generalized DerSimonian–Laird when df.Q > 0, otherwise it remains zero; explicit tau² is fixed.
- Verified connectedness, multi-arm covariance/consistency, contrast orientation, confidence levels/prediction-df limit, Q decomposition and additive component model restrictions. Marked `meta.network` reviewed; counts are now **155 reviewed, 13 draft**.


## 2026-12-20 — Step 105: complete interaction-probing review

- Reviewed `simSlopes` and `johnsonNeyman` contracts and implementation.
- Verified conditional-slope/variance formulas, model-row indexing, HC3 covariance, default mean±SD values and observed moderator range.
- Resolved reference-distribution detail: simple slopes use t for lm/Gaussian glm and z for binomial glm; Johnson–Neyman uses t for both. Documented no-root and `allSig` semantics and the requirement to pass the original data in original row order. Marked `model.interaction-probing` reviewed; counts are now **156 reviewed, 12 draft**.


## 2026-12-20 — Step 106: complete Shewhart-chart review

- Reviewed `qcc` and `medianChart` contracts and implementations.
- Verified nine qcc chart types, subgroup/sample-size constraints, sigma estimators, probability versus sigma limits, g-chart skew warning, seven-point run rule and missing-statistic behavior.
- Clarified that `medianChart` is a separate ReactiveStat JIS procedure (not an R qcc function), with equal subgroup sizes 2–10 and A4/D3/D4 limits. Marked `control.shewhart` reviewed; counts are now **157 reviewed, 11 draft**.


## 2026-12-20 — Step 107: complete CUSUM/EWMA review

- Reviewed `cusum`, `ewma`, `ewmaSmooth` and `ocCurves` contracts and implementations.
- Verified CUSUM reference value/recursions/head start, EWMA time-varying variance and limits, continuation on newdata, stable sorting for ewmaSmooth, and OC beta calculations/support restrictions.
- Clarified that ocCurves returns one-point beta rather than ARL and that discrete OC grids can make derived ARL values meaningless. Marked `control.cusum-ewma` reviewed; counts are now **158 reviewed, 10 draft**.


## 2026-12-20 — Step 108: complete multivariate-control-chart review

- Reviewed `mqcc` contract and implementation.
- Verified T2 subgrouped and T2.single individual data layouts, pooled within-group/sample covariance, Hotelling statistics, exact F/Beta phase I limits and F phase II prediction limits, default confidence level, covariance-rank requirement and newdata indexing.
- Clarified that a T² signal is joint and does not identify a responsible variable. Marked `control.multivariate` reviewed; counts are now **159 reviewed, 9 draft**.


## 2026-12-20 — Step 109: complete count-overdispersion review

- Reviewed `qccOverdispersionTest` contract and implementation.
- Verified sample variance denominator, binomial/Poisson theoretical variance, upper-tail chi-square test and degenerate zero-variance cases.
- Recorded contract/runtime mismatches: missing values propagate to NaN rather than being removed; binomial x must be counts rather than proportions; and omitted type is selected from whether size is supplied. Marked `control.count-overdispersion` reviewed; counts are now **160 reviewed, 8 draft**.


## 2026-12-20 — Step 110: complete Pareto-chart review

- Reviewed the `paretoChart` public contract and runtime implementation in `src/descriptive/qccTools.ts`.
- Resolved the contract/runtime discrepancy: null/NaN frequencies are retained at the end (not rejected), excluded from totals/cumulative sums, and produce NaN percentages; equal frequencies retain input order; zero-frequency categories remain visible.
- Recorded that negative values are not rejected by the implementation but are not meaningful category counts, and all-zero totals yield undefined percentages. Marked `quality.pareto` reviewed; counts are now **161 reviewed, 7 draft**.


## 2026-12-20 — Step 111: complete process-capability review

- Reviewed `processCapability` and its Xbar/Xbar.one chart dependency in `src/descriptive/qccTools.ts`.
- Verified Cp, Cp_l, Cp_u, Cp_k and Cpm formulas; chart-derived sigma/`nsigmas` defaults; target and confidence-level defaults; Chou, Bissell and Boyles confidence limits; one-sided outputs; and expected (normal-model) versus observed nonconformance fractions.
- Clarified that the function does not assess process stability, that control limits differ from specification limits, and that expected fractions below 1e−4 are reported as zero. Marked `quality.process-capability` reviewed; counts are now **162 reviewed, 6 draft**.


## 2026-12-20 — Step 112: complete multiclass ROC review

- Reviewed `multiclassRoc` against its public contract and `src/htest/multiclassRoc.ts`.
- Corrected a substantive scope error: two selected classes are sufficient; three or more is common but not required. Verified Hand–Till pairwise averaging, score-column orientation, class/column order, direction defaults, warning behavior and distinct missing-score handling.
- Clarified that class scores need not be calibrated probabilities and that multiclass AUC is not a threshold-specific sensitivity, specificity or one-versus-rest average. Marked `diagnostic.roc.multiclass` reviewed; counts are now **163 reviewed, 5 draft**.


## 2026-12-20 — Step 113: complete autoregressive AR review

- Reviewed `ar` and its estimator branches in `src/timeseries/statsTs.ts`.
- Verified Yule–Walker/Burg/OLS/MLE options, AIC and order defaults, order-zero behavior, missing/constant-series restrictions, and the distinction between mean removal and differencing.
- Found and recorded a public-contract mismatch: `varMethod` is used by Burg, not Yule–Walker. Clarified that AR is not ARIMA and that AIC selection does not replace stationarity, residual or forecast checks. Marked `timeseries.autoregressive` reviewed; counts are now **164 reviewed, 4 draft**.


## 2026-12-20 — Step 114: complete local and kernel smoothing review

- Reviewed LOESS, LOWESS, Nadaraya–Watson kernel smoothing and Friedman's super smoother against their public contracts and runtime implementations.
- Verified each method's fitting objective, tuning defaults, boundary/local-neighborhood behavior, missing-value rules, multi-predictor normalization, kernel grid and supsmu tied-x/cross-validation limitation.
- Clarified that the curves are exploratory descriptions, not automatic causal effects or valid inferential intervals. Marked `smoothing.loess-kernel` reviewed; counts are now **165 reviewed, 3 draft**.


## 2026-12-20 — Step 115: complete time-series forecasting review

- Reviewed the 21 forecasting exports across dispatch, baseline methods, exponential smoothing, ARIMA, automatic ARIMA, STL-based methods, Theta and time-trend regression.
- Verified raw-series dispatch and defaults, model-specific horizon/interval behavior, ETS component selection, autoArima differencing/search, Box–Cox and external-regressor requirements, STL missing-value interpolation, and sample-size/seasonal-frequency limits.
- Clarified that interval construction is method-specific and conditional on the fitted model; strengthened time-ordered validation and residual-diagnostic guidance. Marked `timeseries.forecast` reviewed; counts are now **166 reviewed, 2 draft**.


## 2026-12-20 — Step 116: complete time-series outlier-cleaning review

- Reviewed `tsoutliers` and `tsclean` against `forecastUtils.ts`, including robust MSTL seasonal-strength selection, super-smoother residuals, 3×IQR fences and iterative replacement.
- Clarified zero-based flag indices, interpolation order, the default handling of remaining missing values, and the difference between detection output and a cleaned series.
- Strengthened the warning that statistical flags are candidates, not proof of bad data. Marked `timeseries.outlier-cleaning` reviewed; counts are now **167 reviewed, 1 draft**.


## 2026-12-20 — Step 117: complete structural time-series and Kalman review

- Reviewed `structTS`, `kalmanRun`, `kalmanSmooth`, `kalmanForecast` and `tsSmooth` against their public contracts and implementations.
- Verified local-level/trend/BSM structures, frequency-dependent defaults, maximum-likelihood variance components, initialization and missing-value restrictions, and the distinct filtered/smoothed/forecast state calculations.
- Clarified that coefficients are variances, that `kalmanForecast` returns variances rather than intervals, and that `tsSmooth` is retrospective. All **168 / 168 concepts** now have a reviewed English entry.


## 2026-12-20 — Step 118: freeze English source and begin Japanese translation

- Confirmed all 168 concept records have `review.status = reviewed` and exactly 168 English entries with matching IDs.
- Ran a structural/cross-reference validation pass: 923 export-audit entries, no duplicate IDs, no broken related IDs, no unknown exports, and no missing required English fields (0 errors).
- Froze English as the source locale and began Japanese translation with the first five concepts. Added a Japanese terminology guide; locale parity remains intentionally incomplete until all 168 entries are translated.


## 2026-12-20 — Step 119: Japanese translation batch 2

- Added Japanese translations for one-sample t-test, chi-square goodness-of-fit, location/spread summaries, distribution shape and distribution plots.
- Extended the terminology guide for estimator names and distribution-plot terminology. Japanese coverage is now **10 / 168**; parity is still in progress.


## 2026-12-20 — Step 120: Japanese translation batch 3

- Added Japanese translations for frequency/proportion tables, exploratory outlier flags, Pearson/Spearman/Kendall correlation, partial correlation, and ordinal association (polychoric, polyserial and Goodman–Kruskal gamma).
- Extended the terminology guide for association and ordinal-variable methods. Japanese coverage is now **15 / 168**.


## 2026-12-20 — Step 121: Japanese translation batch 4

- Added Japanese translations for independent Wilcoxon rank-sum, Brunner–Munzel, paired Wilcoxon signed-rank, Kruskal–Wallis, and Friedman/Quade blocked-rank methods.
- Extended the terminology guide for rank tests, relative effects, mid-ranks and multiplicity. Japanese coverage is now **20 / 168**.


## 2026-12-20 — Step 122: Japanese translation batch 5

- Added Japanese translations for Jonckheere–Terpstra and Page ordered-trend tests, variance homogeneity tests, two-sample scale tests, and Grubbs' single-outlier test.
- Extended the terminology guide for ordered alternatives, block designs, variance homogeneity and scale. Japanese coverage is now **25 / 168**.


## 2026-12-20 — Step 123: Japanese translation batch 6

- Added Japanese translations for normality tests, Kolmogorov–Smirnov distribution tests, one-sample and independent proportions, and paired categorical outcomes.
- Extended the glossary for distributional tests, proportion inference and paired categorical methods. Japanese coverage is now **30 / 168**.


## 2026-12-20 — Step 124: Japanese translation batch 7

- Added Japanese translations for ordered proportion trends, exact Poisson rates, multiplicity control, all-pairs mean comparisons and Dunnett many-to-one comparisons.
- Extended the glossary for event rates, exposure, FWER/FDR and simultaneous comparisons. Japanese coverage is now **35 / 168**.


## 2026-12-20 — Step 125: Japanese translation batch 8

- Added Japanese translations for p-value adjustment, general equivalence/MET, mean TOST, rank-based equivalence and two-proportion equivalence.
- Extended the glossary for equivalence margins, TOST/MET, non-inferiority, risk differences and rank-based effects. Japanese coverage is now **40 / 168**.


## 2026-12-20 — Step 126: Japanese translation batch 9

- Added Japanese translations for Mauchly's sphericity test and standardized effect sizes for general, mean, ANOVA and categorical-proportion settings.
- Extended the glossary for repeated-measures assumptions and effect-size notation. Japanese coverage is now **45 / 168**.


## 2026-12-20 — Step 127: Japanese translation batch 10

- Added Japanese translations for risk/odds measures, diagnostic accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA.
- Extended the glossary for diagnostic measures, regression and ANOVA terminology. Japanese coverage is now **50 / 168**.


## 2026-12-20 — Step 128: Japanese translation batch 11

- Added Japanese translations for repeated-measures/mixed-design ANOVA, estimated marginal means, generalized linear models, logistic regression and Poisson regression.
- Extended the glossary for repeated-measures designs, model contrasts, GLM links, offsets and overdispersion. Japanese coverage is now **55 / 168**.


## 2026-12-20 — Step 129: Japanese translation batch 12

- Added Japanese translations for quasi-Poisson, Gamma, negative-binomial, ordinal regression and linear mixed-effects models.
- Extended the glossary for count dispersion, ordinal links and mixed-effects terminology. Japanese coverage is now **60 / 168**.


## 2026-12-20 — Step 130: Japanese translation batch 13

- Added Japanese translations for generalized linear mixed models, cumulative-link mixed models, GEE, weighted GLM with sandwich standard errors, and multinomial logistic regression.
- Extended the glossary for conditional/marginal effects, GEE and mixed-model terminology. Japanese coverage is now **65 / 168**.


## 2026-12-20 — Step 131: Japanese translation batch 14

- Added Japanese translations for beta, Tobit, quantile, robust M/MM and nonlinear least-squares regression.
- Extended the glossary for bounded proportions, censoring, quantiles, robust estimation and nonlinear fitting. Japanese coverage is now **70 / 168**.


## 2026-12-20 — Step 132: Japanese translation batch 15

- Added Japanese translations for penalized regression, log-linear contingency-table models, Bradley–Terry paired comparisons, custom maximum likelihood and the free1way semiparametric shift model.
- Extended the glossary for regularization, structural/sampling zeros, paired-comparison ability, likelihood and semiparametric shifts. Japanese coverage is now **75 / 168**.


## 2026-12-20 — Step 133: Japanese translation batch 16

- Added Japanese translations for projection pursuit regression, Tukey's resistant line, median polish, log-rank tests and Cox proportional-hazards regression.
- Extended the glossary for robust descriptive methods and survival-analysis estimands. Japanese coverage is now **80 / 168**.


## 2026-12-20 — Step 134: Japanese translation batch 17

- Added Japanese translations for time-dependent Cox models, frailty models, competing-risk cumulative incidence/Fine–Gray regression, Gray's test and parametric survival regression.
- Extended the glossary for time-varying effects, frailty, competing risks, cumulative incidence and AFT models. Japanese coverage is now **85 / 168**.


## 2026-12-20 — Step 135: Japanese translation batch 18

- Added Japanese translations for RMST, proportional-hazards diagnostics, meta-analysis effect sizes, fixed/random-effects meta-analysis and meta-regression/subgroups.
- Extended the glossary for survival estimands, heterogeneity, prediction intervals and study-level moderators. Japanese coverage is now **90 / 168**.


## 2026-12-20 — Step 136: Japanese translation batch 19

- Added Japanese translations for multilevel and multivariate meta-analysis, network meta-analysis, sparse-event meta-analysis, and funnel/small-study-effect diagnostics.
- Extended the glossary for network assumptions, dependent effects, sparse events and publication-bias diagnostics. Japanese coverage is now **95 / 168**.


## 2026-12-20 — Step 137: Japanese translation batch 20

- Added Japanese translations for meta-analysis influence and heterogeneity, robust variance estimation, Bland–Altman agreement and categorical-rater agreement.
- Extended the glossary for influence diagnostics, agreement limits and reliability coefficients. Japanese coverage is now **100 / 168**.


## 2026-12-20 — Step 138: Japanese translation batch 21

- Added Japanese translations for ICC reliability, scale internal consistency, method-comparison regression, ROC/AUC and nearest-neighbour matching.
- Extended the glossary for reliability, measurement comparison, diagnostic discrimination and causal matching estimands. Japanese coverage is now **105 / 168**.


## 2026-12-20 — Step 139: Japanese translation batch 22

- Added Japanese translations for propensity-score weighting, causal mediation, interaction probing, PCA and Mahalanobis distance.
- Extended the glossary for causal estimands, interaction interpretation and multivariate methods. Japanese coverage is now **110 / 168**.


## 2026-12-20 — Step 140: Japanese translation batch 23

- Added Japanese translations for cluster analysis, multidimensional scaling, maximum-likelihood factor analysis, LDA and naive Bayes classification.
- Extended the glossary for clustering, ordination, latent factors and classification. Japanese coverage is now **115 / 168**.


## 2026-12-20 — Step 141: Japanese translation batch 24

- Added Japanese translations for canonical correlation, correspondence/MCA, MANOVA, Shewhart charts and CUSUM/EWMA charts.
- Extended the glossary for multivariate association, process monitoring and sequential shift detection. Japanese coverage is now **120 / 168**.


## 2026-12-20 — Step 142: Japanese translation batch 25

- Added Japanese translations for Hotelling T² charts, binomial/Poisson overdispersion testing, Pareto charts, process capability indices and z tests with known population SDs.
- Extended the glossary for multivariate SPC, process capability and known-SD inference. Japanese coverage is now **125 / 168**.


## 2026-12-20 — Step 143: Japanese translation batch 26

- Added Japanese translations for clinical/trial planning, classical power calculations, local/kernel smoothing, spline smoothing/interpolation and time-series forecasting.
- Extended the glossary for study planning, smoothing and forecasting. Japanese coverage is now **130 / 168**.


## 2026-12-20 — Step 144: Japanese translation batch 27

- Added Japanese translations for autocorrelation/cross-correlation diagnostics, autoregressive models, classical/STL decomposition, missing-value interpolation and time-series outlier cleaning.
- Extended the glossary for dependence diagnostics, decomposition components and preprocessing. Japanese coverage is now **135 / 168**.


## 2026-12-20 — Step 145: Japanese translation batch 28

- Added Japanese translations for Williams/Shirley–Williams dose-control tests, unit-root/stationarity tests, cointegration, spectral analysis and nonlinear time-series diagnostics.
- Extended the glossary for ordered dose tests and frequency-domain/time-series concepts. Japanese coverage is now **140 / 168**.


## 2026-12-20 — Step 146: Japanese translation batch 29

- Added Japanese translations for the runs test, independent-group and blocked all-pairs rank post-hoc methods, pairwise Wilcoxon tests and multiclass ROC analysis.
- Extended the glossary for sequence runs, rank post-hoc procedures and Hand–Till multiclass discrimination. Japanese coverage is now **145 / 168**.


## 2026-12-20 — Step 147: Japanese translation batch 30

- Added Japanese translations for mean/proportion estimation precision, survival/event planning, paired-binary planning and Phase II/group-sequential designs.
- Extended the glossary for precision margins, finite-population corrections and sequential-trial boundaries. Japanese coverage is now **150 / 168**.


## 2026-12-20 — Step 148: Japanese translation batch 31

- Added Japanese translations for intermittent-demand forecasting, forecast evaluation, binary-outcome meta-analysis, continuous-outcome meta-analysis and correlation meta-analysis.
- Extended the glossary for intermittent demand, forecast accuracy and pooled effect measures. Japanese coverage is now **155 / 168**.


## 2026-12-20 — Step 149: Japanese translation batch 32

- Added Japanese translations for comparative incidence-rate meta-analysis, single-proportion meta-analysis, structural/Kalman state-space models, single-mean meta-analysis and single-group incidence-rate meta-analysis.
- Extended the glossary for rate denominators, state-space inference and single-group synthesis. Japanese coverage is now **160 / 168**.


## 2026-12-20 — Step 150: Japanese translation batch 33

- Added Japanese translations for single-proportion logistic GLMM meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression and running-median smoothers.
- Extended the glossary for GLMM pooling, mediation variants and shape-constrained/robust smoothing. Japanese coverage is now **165 / 168**.


## 2026-12-20 — Step 151: Japanese translation batch 34

- Added Japanese translations for independent-group rank-based many-to-one, blocked Friedman–Nemenyi many-to-one, and pairwise t-test procedures.
- Extended the glossary for control comparisons and paired/pooled-variance t tests. Japanese coverage is now **168 / 168**.


## 2026-12-20 — Step 152: Japanese locale validation

- Confirmed 168 unique concept IDs in concepts.json, en.json and ja.json; Japanese IDs have no omissions or extras.
- Confirmed every Japanese entry has the required fields and non-empty string arrays for use cases, assumptions, interpretation, cautions and alternatives; entry key sets match English.
- Consolidated the terminology table, removing 15 repeated English headwords while preserving the first established translation.
- Structural validation passed. Statistical/editorial review remains an ongoing quality task before wider localization rollout.


## 2026-12-20 — Step 153: Simplified Chinese translation batch 1

- Created the zh-CN locale and translated the first 10 concepts: independent/paired t tests, contingency-table independence, Kaplan–Meier, trial planning, one-sample t, goodness-of-fit, descriptive location/spread, distribution shape and distribution plots.
- Preserved group-order direction, test assumptions, survival censoring, sample-size units and implementation-specific defaults. Simplified Chinese coverage is now **10 / 168**.


## 2026-12-20 — Step 154: Simplified Chinese translation batch 2

- Added Chinese explanations for frequency/proportion tables, exploratory outliers, Pearson/Spearman/Kendall correlation, partial and ordinal association, Wilcoxon/Brunner–Munzel rank tests, and Friedman/Quade blocked designs.
- Preserved denominator definitions, pairwise deletion, latent-normal assumptions, relative-effect direction and block dependence. Simplified Chinese coverage is now **20 / 168**.


## 2026-12-20 — Step 155: Simplified Chinese translation batch 3

- Added Chinese translations for ordered rank trends, blocked Page trend, variance/scale tests, Grubbs and normality diagnostics, KS distribution testing, and one-/multi-group/paired proportion methods.
- Preserved stochastic-order hypotheses, variance-model distinctions, normality-test calibrations, exact/approximate behavior and paired categorical dependence. Simplified Chinese coverage is now **30 / 168**.


## 2026-12-20 — Step 155: Simplified Chinese translation batch 4

- Added Chinese explanations for proportion trends, exact Poisson rates, multiple-comparison procedures, all-pairs and many-to-one mean comparisons, p-value adjustment, and mean/rank/proportion equivalence methods.
- Preserved rate denominators, comparison-family definitions, shared-control dependence, equivalence margins and TOST logic. Simplified Chinese coverage is now **40 / 168**.


## 2026-12-20 — Step 156: Simplified Chinese translation batch 5

- Added Chinese explanations for Mauchly sphericity, standardized effects (mean, ANOVA and categorical), risk/odds measures, diagnostic accuracy, time-dependent ROC, linear regression and ANOVA.
- Preserved contrast-space definitions, effect-size denominators, case-control prevalence limits, censoring/control definitions and sums-of-squares distinctions. Simplified Chinese coverage is now **50 / 168**.


## 2026-12-20 — Step 157: Simplified Chinese translation batch 6

- Added Chinese guidance for repeated-measures ANOVA, estimated marginal means, GLM, logistic/Poisson/quasi-Poisson/Gamma/negative-binomial models, ordinal regression and linear mixed models.
- Preserved repeated-subject structure, reference-grid estimands, family/link choices, dispersion and theta behavior, ordinal level order and REML/ML distinctions. Simplified Chinese coverage is now **60 / 168**.


## 2026-12-20 — Step 158: Simplified Chinese translation batch 7

- Added Chinese guidance for generalized and ordinal mixed models, GEE, weighted GLM, multinomial and beta regression, Tobit, quantile, robust and nonlinear regression.
- Preserved conditional versus marginal estimands, random-effect approximation limits, weighting design scope, response-scale assumptions and optimizer/convergence caveats. Simplified Chinese coverage is now **70 / 168**.


## 2026-12-20 — Step 159: Simplified Chinese translation batch 8

- Added Chinese guidance for glmnet penalization, log-linear contingency models, Bradley–Terry comparisons, custom MLE, free1way, projection pursuit, Tukey resistant lines, median polish, log-rank tests and Cox regression.
- Preserved penalty/CV choices, structural versus sampling zeros, ability identification, likelihood curvature, rank-test special cases, robust descriptive scope and survival estimands. Simplified Chinese coverage is now **80 / 168**.


## 2026-12-20 — Step 160: Simplified Chinese translation batch 9

- Added Chinese guidance for time-dependent and frailty Cox models, competing risks/Fine–Gray, Gray testing, parametric survival and RMST, proportional-hazards diagnostics, effect-size meta-analysis, common/random effects and meta-regression.
- Preserved cause-specific versus subdistribution estimands, time-varying effects, RMST horizon, PH diagnostics and prediction-interval distinctions. Simplified Chinese coverage is now **90 / 168**.


## 2026-12-20 — Step 161: Simplified Chinese translation batch 10

- Added Chinese guidance for multilevel/multivariate/network and sparse-event meta-analysis, publication-bias diagnostics, influence and heterogeneity, robust variance estimation, Bland–Altman and categorical agreement.
- Preserved study/effect nesting, network transitivity/consistency, rare-event zero-cell caveats, prediction intervals, robust-cluster requirements and agreement-versus-correlation distinctions. Simplified Chinese coverage is now **100 / 168**.


## 2026-12-20 — Step 162: Simplified Chinese translation batch 11

- Added Chinese guidance for ICC, internal consistency, method-comparison regression, ROC, propensity matching/weighting, causal mediation, interaction probing, PCA and Mahalanobis distance.
- Preserved reliability model distinctions, agreement versus association, causal identification assumptions, matching/weighting target populations and multivariate distance caveats. Simplified Chinese coverage is now **110 / 168**.


## 2026-12-20 — Step 163: Simplified Chinese translation batch 12

- Added Chinese guidance for clustering, MDS, factor analysis, LDA, Naive Bayes, canonical correlation, correspondence/MCA, MANOVA, Shewhart and CUSUM/EWMA charts.
- Preserved exploratory versus inferential scope, latent-model assumptions, rank/scale distinctions, MANOVA term ordering and chart-specific control-limit/run-rule behavior. Simplified Chinese coverage is now **120 / 168**.


## 2026-12-20 — Step 164: Simplified Chinese translation batch 13

- Added Chinese guidance for Hotelling T² charts, count overdispersion, Pareto charts, process capability, known-SD z tests, trial planning, classical power, local/kernel smoothing, splines and forecasting.
- Preserved Phase-I/II limits, overdispersion model selection, capability stability/normality, z-versus-t requirements, trial output units, smoother defaults and temporal validation. Simplified Chinese coverage is now **130 / 168**.

## 2026-12-20 — Korean translation completion and locale status

- Completed Korean explanations for all 168 concepts. The final batch covers rank-based many-to-one comparisons, blocked Friedman–Nemenyi comparisons and pairwise t tests.
- A cross-locale structural pass confirms 168 entries with identical IDs and field keys in en, ja, zh-CN and ko; all required text fields are non-empty.
- Current locale coverage: English 168/168; Japanese 168/168; Simplified Chinese 168/168; Korean 168/168. Spanish, German, French and Brazilian Portuguese have not yet been created.
- Next localization target: Spanish (es), followed by German (de), French (fr) and Brazilian Portuguese (pt-BR). Statistical/editorial review remains distinct from structural parity validation.

## 2026-12-20 — Spanish localization started

- Created data/locales/es.json and translated concepts 1–5. Spanish structural parity with the English source is checked for each batch.
- Spanish progress: 5/168 concepts. Next batch: concepts 6–10 (one-sample t test, chi-square goodness of fit, location/spread, distribution shape and distribution plots).
- Locale totals currently: en 168/168, ja 168/168, zh-CN 168/168, ko 168/168, es 5/168; de, fr and pt-BR pending.

## 2026-12-20 — Spanish localization batch 2

- Spanish locale now contains 10/168 concepts. Concepts 6–10 cover one-sample t tests, chi-square goodness of fit, location/spread summaries, distribution shape and distribution plots.
- Next batch: concepts 11–15 (frequency summaries, outlier summaries, correlation, partial correlation and ordinal association).

## 2026-12-20 — Spanish localization batch 3

- Spanish locale now contains 15/168 concepts. Concepts 11–15 cover frequency/proportion tables, outlier flags, correlation, partial correlation and ordinal association.
- Next batch: concepts 16–20 (independent rank-sum tests, Brunner–Munzel, paired rank tests, k-sample rank tests and blocked rank tests).

## 2026-12-20 — Spanish localization batch 4

- Spanish locale now contains 20/168 concepts. Concepts 16–20 cover independent rank-sum, Brunner–Munzel, paired signed-rank, Kruskal–Wallis and Friedman/Quade procedures.
- Next batch: concepts 21–25 (ordered rank trends, blocked rank trends, variance homogeneity, two-sample scale comparison and Grubbs' test).

## 2026-12-20 — Spanish localization batch 5

- Spanish locale now contains 25/168 concepts. Concepts 21–25 cover ordered rank trends, Page's blocked trend, variance homogeneity, two-sample scale comparison and Grubbs' test.
- Next batch: concepts 26–30 (normality, equality of distributions, one-sample proportion inference, independent two-proportion comparison and paired-proportion inference).

## 2026-12-20 — Spanish localization batch 6

- Spanish locale now contains 30/168 concepts. Concepts 26–30 cover normality, KS distribution comparison, one-sample and independent proportions, and paired categorical outcomes.
- Next batch: concepts 31–35 (ordered proportion trends, Poisson rates, multiplicity adjustment, all-pairs post-hoc and many-to-one post-hoc procedures).

## 2026-12-20 — Spanish localization batch 7

- Spanish locale now contains 35/168 concepts. Concepts 31–35 cover ordered proportion trends, Poisson rates, multiplicity adjustment, all-pairs post-hoc comparisons and Dunnett many-to-one comparisons.
- Next batch: concepts 36–40 (multiplicity-adjustment methods, equivalence testing, mean equivalence, rank-based equivalence and proportion equivalence).

## 2026-12-20 — Spanish localization batch 8

- Spanish locale now contains 40/168 concepts. Concepts 36–40 cover p-value multiplicity adjustment, equivalence/MET overview, mean TOST, rank-based TOST and two-proportion equivalence.
- Next batch: concepts 41–45 (sphericity, standardized effect sizes, standardized mean differences, ANOVA effect sizes and proportion effect sizes).

## 2026-12-20 — Spanish localization batch 9

- Spanish locale now contains 45/168 concepts. Concepts 41–45 cover Mauchly sphericity testing/corrections, standardized effect sizes, standardized mean differences, ANOVA effect sizes and proportion effect sizes.
- Next batch: concepts 46–50 (odds/risk/rate measures, diagnostic test accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA).

## 2026-12-20 — Spanish localization batch 10

- Spanish locale now contains 50/168 concepts. Concepts 46–50 cover risk/odds/rate measures, diagnostic accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA.
- Next batch: concepts 51–55 (repeated-measures ANOVA, estimated marginal means/contrasts, generalized linear models, logistic regression and Poisson regression).

## 2026-12-20 — Spanish localization batch 11

- Spanish locale now contains 55/168 concepts. Concepts 51–55 cover repeated-measures/mixed ANOVA, estimated marginal means/contrasts, GLMs, logistic regression and Poisson regression.
- Next batch: concepts 56–60 (quasi-Poisson, Gamma regression, negative-binomial regression, ordinal regression and linear mixed models).

## 2026-12-20 — Spanish localization batch 12

- Spanish locale now contains 60/168 concepts. Concepts 56–60 cover quasi-Poisson, Gamma, negative-binomial, ordinal cumulative-link and linear mixed-effects regression.
- Next batch: concepts 61–65 (generalized mixed models, ordinal mixed models, GEE, weighted GLMs and multinomial regression).

## 2026-12-20 — Spanish localization batch 13

- Spanish locale now contains 65/168 concepts. Concepts 61–65 cover generalized linear mixed models, cumulative-link mixed models, GEE, weighted GLMs and multinomial regression.
- Next batch: concepts 66–70 (beta regression, Tobit/censored regression, quantile regression, robust regression and nonlinear regression).

## 2026-12-20 — Spanish localization batch 14

- Spanish locale now contains 70/168 concepts. Concepts 66–70 cover beta, Tobit, quantile, robust M/MM and nonlinear least-squares regression.
- Next batch: concepts 71–75 (penalized regression, log-linear models, paired-comparison models, maximum-likelihood estimation and free one-way design).

## 2026-12-20 — Spanish localization batch 15

- Spanish locale now contains 75/168 concepts. Concepts 71–75 cover glmnet penalized regression, log-linear contingency-table models, Bradley–Terry comparisons, custom maximum likelihood and free1way.
- Next batch: concepts 76–80 (projection pursuit, resistant-line regression, median polish, log-rank survival comparison and Cox proportional-hazards regression).

## 2026-12-20 — Spanish localization batch 16

- Spanish locale now contains 80/168 concepts. Concepts 76–80 cover projection-pursuit regression, Tukey's resistant line, median polish, log-rank tests and Cox regression.
- Next batch: concepts 81–85 (time-dependent Cox/ROC, frailty models, competing-risks regression, Gray's test and parametric survival models).

## 2026-12-20 — Spanish localization batch 17

- Spanish locale now contains 85/168 concepts. Concepts 81–85 cover time-dependent Cox models, frailty models, competing-risk incidence/Fine–Gray, Gray's test and parametric survival regression.
- Next batch: concepts 86–90 (restricted mean survival time, proportional-hazards diagnostics, effect-size meta-analysis, random-effects meta-analysis and meta-regression/moderator analysis).

## 2026-12-20 — Spanish localization batch 18

- Spanish locale now contains 90/168 concepts. Concepts 86–90 cover RMST, Cox PH diagnostics, effect-size calculation for meta-analysis, fixed/random-effects meta-analysis and meta-regression/subgroups.
- Next batch: concepts 91–95 (multilevel, multivariate and network meta-analysis, sparse binary meta-analysis and publication-bias assessment).

## 2026-12-20 — Spanish localization batch 19

- Spanish locale now contains 95/168 concepts. Concepts 91–95 cover multilevel, multivariate and network meta-analysis, sparse binary meta-analysis and funnel/publication-bias diagnostics.
- Next batch: concepts 96–100 (influence diagnostics, heterogeneity, robust meta-analysis, Bland–Altman agreement and categorical agreement).

## 2026-12-20 — Spanish localization batch 20

- Spanish locale now contains 100/168 concepts. Concepts 96–100 cover influence diagnostics, heterogeneity, robust meta-analysis, Bland–Altman and categorical agreement.
- Next batch: concepts 101–105 (reliability/ICC, internal consistency, method-comparison agreement, ROC analysis and propensity-score matching).

## 2026-12-20 — Spanish localization batch 21

- Spanish locale now contains 105/168 concepts. Concepts 101–105 cover ICC/reliability, internal consistency, method-comparison regression, ROC/AUC and nearest-neighbour matching.
- Next batch: concepts 106–110 (propensity-score weighting, mediation, interaction probing, PCA and multivariate distance).

## 2026-12-20 — Spanish localization batch 22

- Spanish locale now contains 110/168 concepts. Concepts 106–110 cover propensity-score weighting, causal mediation, interaction probing, PCA and Mahalanobis distance.
- Next batch: concepts 111–115 (clustering, multidimensional scaling, factor analysis, linear discriminant analysis and Bayesian classification).

## 2026-12-20 — Spanish localization batch 23

- Spanish locale now contains 115/168 concepts. Concepts 111–115 cover clustering, MDS, factor analysis, LDA and Naive Bayes.
- Next batch: concepts 116–120 (canonical correlation, correspondence analysis, MANOVA, Shewhart control charts and CUSUM/EWMA charts).

## 2026-12-20 — Spanish localization batch 24

- Spanish locale now contains 120/168 concepts. Concepts 116–120 cover canonical correlation, correspondence analysis, MANOVA, Shewhart and CUSUM/EWMA charts.
- Next batch: concepts 121–125 (multivariate control charts, count overdispersion, Pareto analysis, process capability and z tests).

## 2026-12-20 — Spanish localization batch 25

- Spanish locale now contains 125/168 concepts. Concepts 121–125 cover Hotelling T² charts, count overdispersion, Pareto, process capability and known-SD z tests.
- Next batch: concepts 126–130 (classical power/sample-size planning, classical power tests, LOESS/kernel smoothing, spline/isotonic smoothing and time-series forecasting).

## 2026-12-20 — Spanish localization batch 26

- Spanish locale now contains 130/168 concepts. Concepts 126–130 cover trial planning, classical power/sample size, LOESS/kernel smoothing, splines and time-series forecasting.
- Next batch: concepts 131–135 (autocorrelation, autoregressive models, time-series decomposition, missing-data methods and time-series outlier cleaning).

## 2026-12-20 — Spanish localization batch 27

- Spanish locale now contains 135/168 concepts. Concepts 131–135 cover autocorrelation, ARIMA, decomposition, missing data and time-series outlier cleaning.
- Next batch: concepts 136–140 (dose-control trend tests, stationarity, cointegration, spectral analysis and nonlinearity diagnostics).

## 2026-12-20 — Spanish localization batch 28

- Spanish locale now contains 140/168 concepts. Concepts 136–140 cover dose-control trends, stationarity, cointegration, spectral analysis and nonlinearity tests.
- Next batch: concepts 141–145 (sequence randomness, all-pairs rank post hoc, blocked all-pairs rank post hoc, pairwise Wilcoxon and multiclass ROC).

## 2026-12-20 — Spanish localization batch 29

- Spanish locale now contains 145/168 concepts. Concepts 141–145 cover runs randomness, rank post hoc comparisons, pairwise Wilcoxon and multiclass ROC.
- Next batch: concepts 146–150 (mean/proportion precision planning, survival planning, paired-binary planning and phase-II/group-sequential planning).

## 2026-12-20 — Spanish localization batch 30

- Spanish locale now contains 150/168 concepts. Concepts 146–150 cover mean/proportion precision, survival/event-rate planning, paired-binary planning and phase-II/sequential designs.
- Next batch: concepts 151–155 (intermittent-demand forecasting, forecast evaluation, binary-outcome meta-analysis, continuous-outcome meta-analysis and correlation meta-analysis).

## 2026-12-20 — Spanish localization batch 31

- Spanish locale now contains 155/168 concepts. Concepts 151–155 cover intermittent-demand forecasting, forecast evaluation, binary, continuous and correlation meta-analysis.
- Next batch: concepts 156–160 (incidence-rate meta-analysis, proportion meta-analysis, state-space models, single-mean meta-analysis and single-incidence-rate meta-analysis).

## 2026-12-20 — Spanish localization batch 32

- Spanish locale now contains 160/168 concepts. Concepts 156–160 cover comparative incidence-rate, single-proportion, state-space, single-mean and single-incidence-rate meta-analysis.
- Next batch: concepts 161–165 (sparse single-proportion meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression and running-median smoothing).

## 2026-12-20 — Spanish localization batch 33

- Spanish locale now contains 165/168 concepts. Concepts 161–165 cover single-proportion GLMM meta-analysis, product-of-coefficients mediation, moderated mediation, isotonic regression and running-median smoothing.
- Next: translate the final concepts 166–168 (rank-based many-to-one post hoc, blocked many-to-one post hoc and pairwise t tests), then run complete structural and content checks.

## 2026-12-20 — Spanish locale completion reconciled

- Git history confirms concepts 166–168 were translated in commit `94c955f409aa2af8ca7391c19c5e75740bebc78f`; the locale now contains **168/168** entries in English ID order.
- The Spanish completion and validator updates were committed in `29f7f1b221473be24568d585e4036013cdfc5775`, followed by the current effect-size/ANOVA explanation refinement in `3381e8f77d0b76a7110522468d141018ce3c45c4`.
- This corrects the stale batch-33 note above; no Spanish entries were retranslated in this step.
- Current locale status: en, ja, zh-CN, ko and es are complete (168/168 each); de, fr and pt-BR remain to be translated.
- Next: begin German translation from the frozen English source, in small reviewable batches, preserving exact ID order and field parity.

## 2026-12-20 — German localization batch 1

- Created `data/locales/de.json` with concepts 1–5 (independent two-sample t test, paired t test, contingency-table association, Kaplan–Meier survival, and two-group mean power/sample-size planning).
- Preserved English concept IDs, field names, ordering, formulas, option names and method-specific distinctions.
- German progress: **5/168**. Next batch: concepts 6–10.

## 2026-12-20 — German localization batch 2

- German locale now contains **10/168** concepts. Concepts 6–10 cover one-sample t tests, chi-square goodness of fit, location/spread summaries, distribution shape and distribution plots.
- Checked the first 10 German entries against English: exact ID order and field-key parity, valid non-empty strings/arrays, and correct locale metadata; **0 structural issues**.
- Next batch: concepts 11–15 (frequency summaries, outlier summaries, correlation, partial correlation and ordinal association).

## 2026-12-20 — German localization batch 3

- German locale now contains **15/168** concepts. Concepts 11–15 cover frequency/proportion tables, exploratory outlier flags, correlation, partial correlation and ordinal association.
- Checked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English. A wording lint caught and corrected one split-word typo in the contingency-table alternative.
- Structural checks: **0 issues** after correction.
- Next batch: concepts 16–20 (independent rank-sum tests, Brunner–Munzel, paired rank tests, k-sample rank tests and blocked rank tests).

## 2026-12-20 — German localization batch 4

- German locale now contains **20/168** concepts. Concepts 16–20 cover the independent Wilcoxon rank-sum test, Brunner–Munzel test, paired Wilcoxon signed-rank test, Kruskal–Wallis test, and Friedman/Quade blocked tests.
- Preserved the distinctions among distribution equality, relative effects, symmetric paired differences, omnibus rank comparisons and complete-block designs.
- Rechecked exact ID order, field-key parity, required non-empty text/arrays and locale metadata against English: **0 issues**.
- Next batch: concepts 21–25 (ordered rank trends, blocked rank trends, variance homogeneity, two-sample scale comparison and Grubbs' test).

## 2026-12-20 — German localization batch 5

- German locale now contains **25/168** concepts. Concepts 21–25 cover Jonckheere–Terpstra ordered trends, Page's blocked trend test, variance homogeneity, two-sample scale comparisons and Grubbs' single-outlier test.
- Preserved the distinction between independent and blocked ordered designs, variance versus scale hypotheses, and the normal-population assumption and single-outlier scope of Grubbs' test.
- Rechecked exact ID order, field-key parity, non-empty required text/arrays and locale metadata against English: **0 issues**.
- Next batch: concepts 26–30 (normality, equality of distributions, one-sample proportion inference, independent two-proportion comparison and paired-proportion inference).

## 2026-12-20 — German localization batch 6

- German locale now contains **30/168** concepts. Concepts 26–30 cover normality tests, Kolmogorov–Smirnov distribution comparisons, one-sample proportion inference, independent proportion comparisons and paired categorical outcomes.
- Preserved the distinction between fitted-parameter normality tests and the ordinary KS test; exact versus approximate binomial inference; independent versus paired proportions; and symmetry versus marginal homogeneity.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/obvious split-word scan: **0 findings**.
- Next batch: concepts 31–35.

## 2026-12-20 — German localization batch 7

- German locale now contains **35/168** concepts. Concepts 31–35 cover trend tests for proportions, exact Poisson rate inference, multiple-comparison principles, all-pairs mean comparisons and treatment-versus-control comparisons.
- Preserved prespecified trend scores, exposure denominators and rate-ratio direction, family-wise error versus false-discovery-rate control, and the distinct pooled-variance/simultaneous-inference conventions of post-hoc procedures.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. A wording scan prompted a clearer German title for the many-to-one procedure; the scan was clean after correction.
- Next batch: concepts 36–40.

## 2026-12-20 — German localization batch 8

- German locale now contains **40/168** concepts. Concepts 36–40 cover p-value adjustment, general equivalence/MET concepts, mean TOST, rank-based TOST and equivalence testing for two independent proportions.
- Preserved family-wise error versus FDR, equivalence versus minimal-effect and non-inferiority hypotheses, dual 1−2α intervals, design-specific assumptions, and the distinct score/Wald methods for proportion differences.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**.
- Next batch: concepts 41–45.

## 2026-12-20 — German localization batch 9

- German locale now contains **45/168** concepts. Concepts 41–45 cover Mauchly's sphericity test and standardized effect sizes overall, for means, ANOVA terms, and proportions/categorical tables.
- Preserved the tested contrast-space/API-default distinction in Mauchly's test; the one-term ANOVA non-partial column convention; denominator and design differences for d/g; and the probability-normalization requirements for categorical w measures.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Refined the German terminology for treatment-versus-control post-hoc comparisons during the wording pass.
- Next batch: concepts 46–50.

## 2026-12-20 — German localization batch 10

- German locale now contains **50/168** concepts. Concepts 46–50 cover risk differences/ratios/odds ratios, diagnostic test accuracy, time-dependent diagnostic accuracy, linear regression and ANOVA.
- Preserved the distinction between risks and odds (including case-control limitations), sensitivity/specificity versus prevalence-dependent predictive values, time-dependent control definitions under competing risks, and ANOVA sums-of-squares/error-stratum conventions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 51–55.

## 2026-12-20 — German localization batch 11

- German locale now contains **55/168** concepts. Concepts 51–55 cover repeated-measures/mixed-design ANOVA, estimated marginal means and contrasts, generalized linear models, logistic regression and Poisson regression.
- Preserved subject-level dependence and sphericity, reference-grid/weight choices, GLM family-link compatibility and Gaussian default, binary event coding, and Poisson exposure offsets/overdispersion.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 56–60.

## 2026-12-20 — German localization batch 12

- German locale now contains **60/168** concepts. Concepts 56–60 cover quasi-Poisson, Gamma, negative-binomial, ordinal cumulative-link and linear mixed-effects models.
- Preserved quasi-likelihood versus full likelihood, Gamma's inverse-link default, theta estimation and Poisson-limit behavior, proportional-odds/category-order requirements, and random-effects/REML interpretation.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 61–65.

## 2026-12-20 — German localization batch 13

- German locale now contains **65/168** concepts. Concepts 61–65 cover generalized linear mixed models, cumulative-link mixed models, GEE, the supported weighted GLM and multinomial logistic regression.
- Preserved conditional versus population-average estimands, Laplace/adaptive quadrature restrictions, ordinal threshold and proportional-odds interpretation, weighted-design limitations and sandwich variance details, and nominal-category/reference-level conventions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 66–70.

## 2026-12-20 — German localization batch 14

- German locale now contains **70/168** concepts. Concepts 66–70 cover beta, Tobit, quantile, robust M/MM and nonlinear least-squares regression.
- Preserved beta response-boundary and precision-link requirements, Tobit censoring versus truncation, quantile versus mean estimands, robust-regression leverage limitations, and nonlinear optimizer/start-value/bounds behavior.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 71–75.

## 2026-12-20 — German localization batch 15

- German locale now contains **75/168** concepts. Concepts 71–75 cover penalized glmnet regression, log-linear contingency-table models, Bradley–Terry paired comparisons, custom maximum likelihood and the semiparametric free1way shift model.
- Preserved penalty/fold-selection and leakage considerations, structural versus sampling zeros, latent ability identifiability, optimizer/Hessian limitations, and the restricted exact-permutation conditions for free1way.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 76–80.
## 2026-12-20 — German localization batch 16

- German locale now contains **80/168** concepts. Concepts 76–80 cover projection-pursuit regression, Tukey's resistant line, median polish, weighted/log-rank survival tests and Cox proportional-hazards regression.
- Preserved the ridge-function/smoother defaults and implementation-specific R differences; median-based robustness and missing/infinite-value behavior; G-rho event-time weighting; and Cox hazard-ratio, robust-variance, competing-risk and prediction limitations.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 81–85.
## 2026-12-20 — German localization batch 17

- German locale now contains **85/168** concepts. Concepts 81–85 cover Cox models with time-dependent covariates/effects, Cox frailty/mixed-effects models, competing-risk cumulative incidence and Fine–Gray regression, Gray's test, and parametric survival regression.
- Preserved start/stop interval and tmerge tie/update rules; conditional random-effect interpretation and coxme approximation/convergence caveats; Aalen–Johansen versus Fine–Gray estimands and censoring-weight defaults; Gray-test weighting/strata behavior; and parametric distribution, censoring and AFT interpretation restrictions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 86–90.
## 2026-12-20 — German localization batch 18

- German locale now contains **90/168** concepts. Concepts 86–90 cover restricted mean survival time, proportional-hazards diagnostics, meta-analysis effect-size calculation, equal-/random-effects meta-analysis, and meta-regression/subgroup analysis.
- Preserved the common-support tau requirement and arm coding for RMST; Schoenfeld-residual diagnostics and robust-variance exclusions; study-level yi/vi scales, correction/drop00 behavior and ZCOR/SMD edge cases; tau-squared estimators and prediction-interval distinction; and ecological-fallacy, moderator alignment and subgroup heterogeneity details.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 91–95.
## 2026-12-20 — German localization batch 19

- German locale now contains **95/168** concepts. Concepts 91–95 cover three-/multilevel meta-analysis, multivariate meta-analysis, network meta-analysis, sparse/rare binary-event meta-analysis, and funnel plots/small-study effects.
- Preserved within-study sampling covariance versus true-effect covariance; network connectedness, transitivity, consistency, tau² and additive-component restrictions; Mantel–Haenszel/Peto versus GLMM estimands and runtime defaults; and the exploratory (not definitive) interpretation and sample-size limits of asymmetry diagnostics.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 96–100.
## 2026-12-20 — German localization batch 20

- German locale now contains **100/168** concepts. Concepts 96–100 cover influence/sensitivity diagnostics, meta-analysis heterogeneity, robust meta-analysis variance estimation, Bland–Altman method agreement, and categorical-rater agreement.
- Preserved leave-one-out/cumulative model defaults and study ordering; Q/tau²/I² and prediction-interval distinctions; CR1/CR2 cluster-count requirements; Bland–Altman difference direction, limits and repeated-measures variants; and chance-corrected kappa/Kendall W design, weighting and tie-handling details.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 101–105.
## 2026-12-20 — German localization batch 21

- German locale now contains **105/168** concepts. Concepts 101–105 cover intraclass correlation, internal consistency, measurement-method comparison regression, ROC/AUC diagnostics, and nearest-neighbour matching.
- Preserved ICC model/type and missing-data distinctions; alpha/omega factor-model defaults; Deming error-variance ratio and interval defaults; ROC level/direction, partial-AUC axis, DeLong/bootstrap and curve-comparison restrictions; and matching score/estimand, no-replacement and balance requirements.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 106–110.
## 2026-12-20 — German localization batch 22

- German locale now contains **110/168** concepts. Concepts 106–110 cover propensity-score/balancing weights, causal mediation, simple slopes/Johnson–Neyman analysis, principal components analysis, and Mahalanobis distance.
- Preserved ATE/ATT/ATC/ATO targets and method restrictions; mediation identification and supported-model/default limits; simple-slope reference distributions, retained-row alignment and Johnson–Neyman failure semantics; PCA covariance divisor, rotations and score availability; and squared-distance, covariance-validity and finite-sample calibration cautions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 111–115.
## 2026-12-20 — German localization batch 23

- German locale now contains **115/168** concepts. Concepts 111–115 cover cluster analysis, multidimensional scaling, maximum-likelihood factor analysis, linear discriminant analysis, and naive Bayes classification.
- Preserved distance/linkage and one-dimensional ckmeans limits; classical/non-metric/Sammon geometry and stress differences; factor-model likelihood, uniqueness and score availability; LDA covariance/prior/CV behavior; and naive Bayes conditional-independence, smoothing, missing-level and runtime naAction behavior.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 116–120.
## 2026-12-20 — German localization batch 24

- German locale now contains **120/168** concepts. Concepts 116–120 cover canonical correlation, correspondence/multiple correspondence analysis, MANOVA, Shewhart control charts, and CUSUM/EWMA charts.
- Preserved canonical-rank/sign conventions; CA/MCA inertia variants, supplementary-category behavior and subset indexing; MANOVA sequential Type-I tests and SSP-rank requirements; chart-type/subgroup and JIS medianChart distinctions; and CUSUM/EWMA defaults, OC-curve scope and run-length interpretation limits.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 121–125.
## 2026-12-20 — German localization batch 25

- German locale now contains **125/168** concepts. Concepts 121–125 cover Hotelling T² control charts, binomial/Poisson overdispersion tests, Pareto charts, process capability indices, and z tests with known population standard deviations.
- Preserved T2/T2.single and Phase-I/II reference distributions; overdispersion test direction and runtime type/missing-value behavior; Pareto null/tie/negative-count conventions; Cp/Cpk/Cpm and one-sided-limit definitions; and z-test known-SD, minimum sample-size and one-sided interval requirements.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 126–130.
## 2026-12-20 — German localization batch 26

- German locale now contains **130/168** concepts. Concepts 126–130 cover trial-planning overview, classical power/sample-size calculations, local/kernel smoothing, smoothing/interpolation splines, and time-series forecasting.
- Preserved trial-specific output units and allocation/rounding conventions; pwr effect-size scales and method-specific solve/reference behavior; LOESS/LOWESS/ksmooth/supsmu defaults and boundary/missing-data cautions; interpolation versus denoising; and forecast validation, horizon, model-selection, regressor and interval limitations.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 131–135.
## 2026-12-20 — German localization batch 27

- German locale now contains **135/168** concepts. Concepts 131–135 cover autocorrelation/cross-correlation, autoregressive models, classical/STL decomposition, missing time-series interpolation, and time-series outlier detection/replacement.
- Preserved lag conventions and Box-test degrees of freedom; AR stationarity/order/estimation restrictions; classical/STL/MSTL cycle and missing-data requirements; deterministic interpolation uncertainty limits; and outlier flagging thresholds, seasonal-strength criteria and raw-data retention cautions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 136–140.
## 2026-12-20 — German localization batch 28

- German locale now contains **140/168** concepts. Concepts 136–140 cover Williams/Shirley–Williams dose-control trends, unit-root/stationarity tests, cointegration, spectral analysis/periodograms, and tests for time-series nonlinearity.
- Preserved parametric versus rank-based dose procedures and runtime permutation default; opposite ADF/PP versus KPSS nulls and OCSB requirements; Phillips–Ouliaris series-count/p-value limits; periodogram detrending and KS reference-band interpretation; and Teraesvirta/White lag, randomization and seed behavior.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 141–145.
## 2026-12-20 — German localization batch 29

- German locale now contains **145/168** concepts. Concepts 141–145 cover the runs test, all-pairs rank comparisons for independent groups, blocked all-pairs post-hoc comparisons, pairwise Wilcoxon tests, and multiclass ROC analysis.
- Preserved runs-test conditional null and order requirement; DSCF/Dunn/Conover/Nemenyi reference and tie-correction differences; complete unreplicated block requirements and Conover/Nemenyi formulas; paired/exact Wilcoxon behavior and method-field caveats; and Hand–Till pairwise AUC, score-column direction and class omission rules.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 146–150.
## 2026-12-20 — German localization batch 30

- German locale now contains **150/168** concepts. Concepts 146–150 cover mean/proportion estimation precision, survival/event-rate trial planning, paired-binary planning, Phase-II/group-sequential designs, and related trial-planning conventions.
- Preserved absolute/relative error and finite-population formulas; participant versus event and group-specific output units; discordant-pair exact-power assumptions and search limits; and interim information fractions, O'Brien–Fleming defaults, tie handling and sequential-search caveats.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 151–155.
## 2026-12-20 — German localization batch 31

- German locale now contains **155/168** concepts. Concepts 151–155 cover intermittent-demand forecasting, time-series forecast evaluation, comparative binary-outcome meta-analysis, two-group continuous-outcome meta-analysis, and correlation meta-analysis.
- Preserved Croston/SBA/SBJ rate formulas and terminal-demand implementation difference; rolling-origin validation and Diebold–Mariano horizon correction; measure-specific zero-event inclusion and Peto limitations; MD/SMD/ROM scale and zero-SD handling; and Fisher-z/COR sample-size and boundary-correlation behavior.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next: translate concepts 156–160, then complete the final eight entries and perform a full-locale review.
## 2026-12-20 — German localization batch 32

- German locale now contains **160/168** concepts. Concepts 156–160 cover comparative incidence-rate meta-analysis, single-proportion meta-analysis, structural/Kalman state-space time-series models, single-group mean meta-analysis, and single-group incidence-rate meta-analysis.
- Preserved person-time denominators and Mantel–Haenszel versus study-level continuity increments; PLOGIT boundary correction and inverse-variance versus separate GLMM implementation; filtering/smoothing/forecasting distinctions and StructTS/Kalman input restrictions; raw versus log mean scales and zero-SD exclusions; and IR/IRLN-specific zero-count increments plus person-time validation caveats.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next: translate the final eight concepts 161–168, then perform a full-locale review and update completion status.
## 2026-12-20 — German localization complete

- Completed the German locale: **168/168** concepts, with all user-facing text translated and stable IDs/field structure preserved.
- Validated the complete German file against English: exact 168-entry ID order, field-key parity, metadata, non-empty strings and arrays; **0 structural issues** and no placeholder/empty-field scan findings.
- Added German to the dependency-free locale validator's companion list and updated the README to mark German complete. The validator itself was not executed in this remote-edit session; the full locale parity checks were performed directly against the fetched English and German JSON.
- Next: begin French localization (168 concepts), then Brazilian Portuguese. Keep each locale structurally aligned and add each completed locale to the validator and documentation.
## 2026-12-20 — French localization batch 1

- Initialized the French locale and translated concepts 1–5: independent two-sample t test, paired t test, contingency-table association, Kaplan–Meier survival/cumulative hazard, and two-group mean power/sample-size planning.
- Preserved Welch versus pooled Student assumptions and mean(x)−mean(y) direction; paired-difference interpretation and whole-pair missingness; Pearson/Fisher/Boschloo table and margin distinctions; censoring/risk-set and status-code behavior; and sample-size output units/defaults.
- Checked the first five entries against English for exact IDs, field keys and non-empty strings/arrays: **0 issues**.
- Next batch: concepts 6–10.
## 2026-12-20 — French localization batch 2

- French locale now contains **10/168** concepts. Concepts 6–10 cover one-sample t tests, chi-square goodness of fit, location/spread summaries, distribution shape, and distribution plots.
- Preserved reference-mean versus difference interpretation and one-sided intervals; goodness-of-fit versus independence and simulated-p-value defaults; geometric-mean domain and zero handling; excess-kurtosis and estimator conventions; and histogram/ECDF/density binning, missing-value and bandwidth behavior.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 11–15.
## 2026-12-20 — French localization batch 3

- French locale now contains **15/168** concepts. Concepts 11–15 cover frequency/proportion tables, exploratory outlier flags, correlation, partial correlation, and ordinal association.
- Preserved denominator and missing-category behavior; IQR flagging versus model influence; Pearson/Spearman/Kendall inference and pairwise-deletion limitations; partial-correlation complete-matrix and collinearity requirements; and polychoric/polyserial latent-normal versus Goodman–Kruskal gamma estimands.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 16–20.
## 2026-12-20 — French localization batch 4

- French locale now contains **20/168** concepts. Concepts 16–20 cover independent Wilcoxon rank-sum, Brunner–Munzel, paired Wilcoxon signed-rank, Kruskal–Wallis, and Friedman/Quade blocked tests.
- Preserved distributional versus location-shift interpretation; Brunner–Munzel relative-effect direction and CI limits; Pratt zero handling and Hodges–Lehmann output; omnibus chi-square and formula missing-row behavior; and complete-block requirements and treatment-rank interpretation.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 21–25.
## 2026-12-20 — French localization batch 5

- French locale now contains **25/168** concepts. Concepts 21–25 cover Jonckheere–Terpstra ordered trend, Page's blocked trend, variance-homogeneity tests, two-sample scale tests, and Grubbs' single-outlier test.
- Preserved ordered-factor and exact/normal fallback behavior; complete unreplicated Page blocks; F/Bartlett/Levene/Fligner–Killeen assumptions; Ansari–Bradley scale-ratio limitations and Mood tie handling; and Grubbs normality, endpoint selection and two-sided p-value semantics.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 26–30.
## 2026-12-20 — French localization batch 6

- French locale now contains **30/168** concepts. Concepts 26–30 cover normality tests, Kolmogorov–Smirnov distribution tests, one-sample proportion tests, independent proportion comparisons, and paired categorical-outcome tests.
- Preserved test-specific sample-size and calibration limits; KS parameter-estimation, tie and exact-computation behavior; binomial exact versus chi-square/Wilson inference; omnibus versus pairwise multiplicity and expected-count caveats; and McNemar/Bowker, Cochran Q and Stuart–Maxwell null-hypothesis distinctions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 31–35.
## 2026-12-20 — French localization batch 7

- French locale now contains **35/168** concepts. Concepts 31–35 cover trend tests for proportions, exact Poisson-rate tests, multiple-comparison adjustment, all-pairs mean comparisons, and Dunnett many-to-one comparisons.
- Preserved one-df trend interpretation and score defaults; Poisson exposure, exact conditional binomial and rate-ratio direction; family-wise versus FDR criteria and Hommel constraints; Tukey/Games–Howell/Tamhane/Scheffé reference distributions; and Dunnett shared-control ordering and simultaneous-p-value differences.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 36–40.
## 2026-12-20 — French localization batch 8

- French locale now contains **40/168** concepts. Concepts 36–40 cover generic p-value adjustment, equivalence/minimal-effect testing, mean TOST, rank-based TOST, and two-proportion equivalence.
- Preserved family size and dependence conditions for Holm/BH/BY; EQU versus MET hypotheses and dual intervals; design-specific t/log/bootstrap options and their bounds; rank-shift versus mean estimands and Pratt zero handling; and Miettinen–Nurminen/Farrington–Manning/Wald boundary behavior.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 41–45.
## 2026-12-20 — French localization batch 9

- French locale now contains **45/168** concepts. Concepts 41–45 cover Mauchly's sphericity test, standardized effect sizes, Cohen's d/Hedges' g, ANOVA eta/omega/epsilon squared, and categorical proportion/table effect sizes.
- Preserved contrast-space `X: "~1"` requirement and Mauchly's limits; design-specific denominators and partial/generalized ANOVA distinctions; pooled versus paired standardized-mean denominators and noncentral-t intervals; and h/w probability-scale definitions, normalization and zero-margin behavior.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 46–50.
## 2026-12-20 — French localization batch 10

- French locale now contains **50/168** concepts. Concepts 46–50 cover risk/odds measures, diagnostic test accuracy, time-dependent diagnostic accuracy, linear regression, and ANOVA.
- Preserved risk versus odds and case-control estimand distinctions; 2×2 orientation, prevalence dependence and method-specific intervals; competing-risk AUC1/AUC2 control definitions and iid requirements; regression coefficient/reference and weighted-least-squares interpretation; and ANOVA sums-of-squares types, contrast coding and repeated-measures error strata.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 51–55.
## 2026-12-20 — French localization batch 11

- French locale now contains **55/168** concepts. Concepts 51–55 cover repeated/mixed-design ANOVA, estimated marginal means, generalized linear models, logistic regression, and Poisson regression.
- Preserved within-/between-subject factor and sphericity behavior; reference-grid weights, contrast direction and ordinal latent scale; GLM family/link support and quasi-likelihood limits; logistic event/reference coding and separation; and Poisson log-offset, overdispersion and dependence requirements.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 56–60.
## 2026-12-20 — French localization batch 12

- French locale now contains **60/168** concepts. Concepts 56–60 cover quasi-Poisson, Gamma, negative-binomial, cumulative-link ordinal regression, and linear mixed-effects models.
- Preserved quasi-likelihood dispersion and unavailable AIC; Gamma positivity and inverse-link default; negative-binomial variance/theta and Poisson-limit behavior; ordinal factor ordering, threshold and proportional-odds requirements; and mixed-model random-effect structure, REML/ML distinction and singular-fit diagnostics.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 61–65.
## 2026-12-20 — French localization batch 13

- French locale now contains **65/168** concepts. Concepts 61–65 cover generalized linear mixed models, cumulative-link mixed models, GEE, weighted GLM with sandwich errors, and multinomial logistic regression.
- Preserved conditional versus marginal estimands; clmm threshold/link, prediction and nested-model comparison behavior; GEE working-correlation and cluster-count requirements; weighted-design ids=~1, positive weights, HC0 finite-sample multiplier and family support; and multinomial reference-level, penalty and offset limitations.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 66–70.
## 2026-12-20 — French localization batch 14

- French locale now contains **70/168** concepts. Concepts 66–70 cover beta, Tobit, quantile, robust M/MM, and nonlinear least-squares regression.
- Preserved beta open-unit response, precision links and estimator choices; Tobit censoring versus truncation and latent-error distributions; quantile-specific rather than mean effects; robust psi/MM initialization and leverage limitations; and nonlinear starting values, identifiability, algorithm and bound restrictions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 71–75.
## 2026-12-20 — French localization batch 15

- French locale now contains **75/168** concepts. Concepts 71–75 cover glmnet penalized regression, log-linear contingency-table models, Bradley–Terry paired comparisons, custom maximum likelihood, and the free1way semiparametric shift model.
- Preserved lasso/ridge/elastic-net alpha and lambda selection; CV fold leakage and nested-CV requirements; structural versus sampling zeros and loglin/loglm degrees-of-freedom behavior; Bradley–Terry reference ability and PQL random effects; BFGS/L-BFGS-B bounds and Hessian inference; and free1way exact-permutation, logit special-case and MPL_Jeffreys restrictions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 76–80.
## 2026-12-20 — French localization batch 16

- French locale now contains **80/168** concepts. Concepts 76–80 cover projection-pursuit regression, Tukey's resistant line, median polish, log-rank/weighted log-rank tests, and Cox proportional-hazards regression.
- Preserved projection-search implementation-specific results and held-out validation; resistant-line iteration and non-finite handling; median-polish convergence and missing-cell behavior; G-rho event-time weighting and independent-group requirements; and Cox Efron ties, counting-process intervals, robust versus model-based SE fields and competing-risk estimand limits.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 81–85.
## 2026-12-20 — French localization batch 17

- French locale now contains **85/168** concepts. Concepts 81–85 cover time-dependent Cox models, Cox frailty/mixed-effects models, competing-risk cumulative incidence/Fine–Gray, Gray's test, and parametric survival regression.
- Preserved (start, stop] risk-set and tmerge tie/update behavior; coxme sparse approximation and exact time ties; Aalen–Johansen versus Fine–Gray subdistribution estimands and crr convergence; Gray rho weighting and strata scope; and AFT time-ratio, censoring-type and Weibull/t defaults.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 86–90.
## 2026-12-20 — French localization batch 18

- French locale now contains **90/168** concepts. Concepts 86–90 cover restricted mean survival time, proportional-hazards diagnostics, effect-size calculation for meta-analysis, fixed/equal- and random-effects pooling, and meta-regression/subgroup analysis.
- Preserved common-support tau and arm-coding requirements; cox.zph retained-row/global-test and robust-variance limits; supported escalc measures and continuity-correction/drop00 semantics; REML/within-study variance requirements and confidence versus prediction intervals; and study-level moderator alignment, ecological fallacy and subgroup Q statistics.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 91–95.
## 2026-12-20 — French localization batch 19

- French locale now contains **95/168** concepts. Concepts 91–95 cover multilevel meta-analysis, multivariate meta-analysis, network meta-analysis, sparse/rare-event meta-analysis, and funnel-plot/small-study-effect diagnostics.
- Preserved nested variance components versus sampling covariance; V versus true-effect covariance; network connectedness, transitivity/consistency and additive-component assumptions; common-effect MH/Peto versus GLMM estimands and zero-study correction behavior; and asymmetry-test limitations and trim-and-fill assumptions.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 96–100.
## 2026-12-20 — French localization batch 20

- French locale now contains **100/168** concepts. Concepts 96–100 cover influence/sensitivity diagnostics, meta-analysis heterogeneity, robust meta-analysis variance estimation, Bland–Altman agreement, and categorical-rater agreement.
- Preserved leave-one-out/cumulative model defaults and study ordering; Q/tau²/I² and prediction-interval distinctions; CR1/CR2 cluster-count requirements; Bland–Altman difference direction, limits and repeated-measures variants; and chance-corrected kappa/Kendall W design, weighting and tie-handling details.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 101–105.
## 2026-12-20 — French localization batch 21

- French locale now contains **105/168** concepts. Concepts 101–105 cover intraclass correlation, internal consistency, measurement-method comparison regression, ROC/AUC diagnostics, and nearest-neighbour matching.
- Preserved ICC model/type and missing-data distinctions; alpha/omega factor-model defaults; Deming error-variance ratio and interval defaults; ROC level/direction, partial-AUC axis, DeLong/bootstrap and curve-comparison restrictions; and matching score/estimand, no-replacement and balance requirements.
- Rechecked exact ID order, field-key parity, non-empty required strings/arrays and locale metadata against English: **0 issues**. Placeholder/empty-field scan: **0 findings**.
- Next batch: concepts 106–110.


## 2026-12-20 — Locale completion checkpoint

- French (fr) and Brazilian Portuguese (pt-BR) are complete at **168/168 concepts** each. All seven companion locales (ja, zh-CN, ko, es, de, fr, pt-BR) now match English IDs and order.
- Added both locales to the repeatable validator and documented the preferred French/pt-BR statistical vocabulary in TRANSLATION_GLOSSARY.md.
- Reproduced the validator's exact-key, required-field, non-empty-array, ID/order, schema-version, controlled-vocabulary, export mapping, related-ID and audit-summary checks against the current branch contents. Result: **0 errors** across 168 concepts, 923 exports and eight locales.
- This was an in-session execution of the validator's checks, not a local Node.js invocation. Run node docs/beginner-guides/validate.mjs in a repository checkout for the final environment-native confirmation.
- Compared work/beginner-guides-data with main: all changed paths are confined to docs/beginner-guides/; no application source paths are changed by this work.
- Remaining quality gate: native-speaker editorial review of French and Brazilian Portuguese, followed by a final review of all language text and an environment-native validator run.

## 2026-12-20 — Editorial refinement and final structural recheck

- Refined two Brazilian Portuguese titles for statistical clarity and replaced an ambiguous exposure-time phrase; added the runs-test equivalent to the translation glossary.
- Repeated the full exact-key and cross-file structural check after these edits: **0 errors** across 168 concepts, 923 exports and all eight locales (168 entries each).
- Recompared the work branch with main: all 21 changed files are under docs/beginner-guides/. No application source files are changed.
- Environment-native Node.js execution and native-speaker editorial review remain outstanding; structural validation does not constitute statistical sign-off.

## 2026-12-20 — Translation redundancy pass

- Removed repeated explanations in French and Brazilian Portuguese while retaining high-overlap sentences that describe distinct statistical facts.
- Standardized Brazilian Portuguese state-space and runs-test terminology.
- Full exact-key/cross-file structural check repeated after edits: **0 errors** across 168 concepts, 923 exports and eight locales.
- Local Node.js execution and native-speaker review remain open quality gates.

## 2026-12-20 — Independent translation review preparation

- Added `TRANSLATION_REVIEW_MANUAL.md`, the detailed review procedure for the seven translated locales.
- The manual requires all 168 concepts and all eight content fields to be checked per locale, with traceable findings, severity, suggested replacement text and separate reporting of source-text concerns.
- Review agents are instructed not to modify repository files; proposed changes must be reviewed and applied separately.
