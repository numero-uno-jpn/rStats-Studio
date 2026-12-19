# Method coverage register

This register tracks coverage of the rStats.js v1.43.0 public guide and API areas. “Knowledge entry” means a structured record exists in method-knowledge.v0.json; it does not mean the method is implemented in the navigator UI. API reachability and browser execution remain separate gates.

## Guide-by-guide coverage

| rStats.js guide | Main method families / concepts | Current knowledge coverage | Remaining audit/work |
|---|---|---|---|
| 01 Comparing groups | Welch/Student/paired means, one-way ANOVA, rank tests, post-hoc contrasts | Welch two-group, paired t, Welch one-way, Wilcoxon rank-sum, Brunner–Munzel, paired Wilcoxon | One-sample tests; classical ANOVA as conditional alternative; Kruskal–Wallis, Friedman, Quade; Games–Howell/Tukey/Dunnett; rank post-hoc procedures; equivalence/non-inferiority |
| 02 Models and estimated marginal means | Linear models, covariate adjustment, GLM, contrasts, EMMs, mixed models | Multiple linear, binary logistic, Poisson, negative-binomial, multinomial | EMMs/contrasts; ANCOVA; factorial models/interactions; GEE; linear/generalized mixed models; model diagnostics and prediction validation |
| 03 Ordinal responses | Cumulative link/proportional odds, diagnostics, predicted category probabilities, random effects | Cumulative-link ordinal regression; multinomial nominal outcome | Partial proportional odds choices; ordinal mixed models; sparse-category behavior and post-estimation contrasts |
| 04 Survival | Kaplan–Meier, log-rank, Cox, time-varying effects, frailty, time-dependent covariates, competing risks | Kaplan–Meier/log-rank, Cox PH, RMST, time-dependent ROC | Cause-specific and subdistribution hazards; cumulative incidence; time-varying effects; frailty; recurrent events; competing-risk ROC definitions |
| 05 Meta-analysis | Generic/continuous/binary/proportion/rate/correlation pooling, heterogeneity, moderators, multilevel/multivariate, publication bias | metagen, metacont, metabin, metaprop/GLMM, metacor, metarate/metainc, meta-regression, funnel asymmetry, trim-and-fill | Multilevel/multivariate correlated effects; network meta-analysis; subgroup analysis; influence/cumulative analyses; sparse-event edge cases |
| 06 Post-hoc, agreement, diagnostic accuracy, control charts | Rank post-hoc tests, kappa/ICC, Bland–Altman, ROC, diagnostic tables, control charts | Cohen/Fleiss kappa, ICC, Bland–Altman (basic/regression/repeated), diagnostic 2×2, ROC/AUC and comparison/timeROC | Dunn/Conover/Nemenyi; post-hoc multiplicity families; control charts; diagnostic calibration/decision curves if supported |
| 07 Influence, tables, components, distribution tests | Influence diagnostics, contingency tables, PCA, distribution tests | Chi-square, Fisher, Boschloo, proportion tests, McNemar/Stuart–Maxwell/Bowker | PCA and component selection; residual/influence methods; goodness-of-fit/distribution tests; exact/Monte Carlo contingency details |
| 08 Smoothing | LOESS, splines, robust smoothers, kernels, isotonic regression | Not yet structured | Audit smoothers, target estimands, tuning/validation and extrapolation limits |
| 09 Optimisation | Likelihood optimisation and numerical methods | Not yet structured | Distinguish numerical tools from inferential methods; audit optimizer API only where it supports a user-facing analysis |
| 10 Spectra and state-space | Spectral analysis, time-series/state-space models | Not yet structured | Audit series structure, stationarity, frequency/time domain, filtering, forecasting and validation |
| 11 Splines, ANOVA tables, resistant methods | Spline models, ANOVA tables, free1way, resistant estimators, projection pursuit | Linear model entry covers only basic continuous outcome regression | Spline/ANOVA contrasts; resistant methods; projection pursuit; free1way estimand and API |
| 12 Printing results | Formatting and presentation | Not a method family | Treat as reporting/output layer, not method recommendation |
| 13 Counts and negative-binomial regression | Count/rate outcomes, overdispersion, NB | Poisson with offset and negative-binomial | Quasi-Poisson and model comparison; excess-zero and repeated-count limitations; rates vs counts |
| 14 Missing values | Missingness patterns, naAction, imputation | Dataset profile records missingness only | MCAR/MAR/MNAR context; complete-case limits; multiple imputation API; sensitivity analyses; never impute automatically |
| 15 Sample size and power | Prospective power, sample size, precision | Paired mean, two independent proportions, Pearson correlation, McNemar, precision for mean/proportion | Welch-specific power, one-way Welch, logistic, survival, cluster designs, equivalence/non-inferiority, precision for diagnostic accuracy |
| 16 Levels | Factor levels, ordering, reference categories | Dataset schema supports ordered levels and user confirmation | Factor reference-level selection, unused levels, recoding logs, ordered factor semantics and UI confirmation |

## Public package areas to audit

The v1.43.0 package exposes multiple public areas. Current coverage status:

| Public area | User-facing families | Coverage status |
|---|---|---|
| root / tests | Hypothesis tests, regression core, survival, meta-analysis, diagnostic accuracy, power | Partially covered; 52 entries include a substantial core |
| regression | Robust, ordinal, multinomial, quantile, GEE, beta, Tobit, negative-binomial, penalized models | Partially covered (ordinal, multinomial, NB only) |
| mixed | Linear/generalized mixed models, repeated/clustered data | Not yet covered |
| multivariate | PCA and multivariate methods | Not yet covered |
| timeseries | Time-series and forecasting | Not yet covered |
| smoothing | LOESS, splines, kernels, isotonic and robust smoothers | Not yet covered |
| causal | Propensity scores, weighting, causal estimands and diagnostics | Not yet covered |
| emmeans | Estimated marginal means and contrasts | Not yet covered |
| plot | Diagnostic and statistical plots | Profile/diagnostic UI not yet implemented |
| io / format / locales | Import/export, data formats, localization | Integration concern, not method-selection logic |

## Priority order for next inventory passes

1. Repeated measures, mixed models, GEE, and post-hoc comparisons (high-frequency novice workflows and dependence risks).
2. Causal inference and propensity-score weighting (high risk of misinterpretation; strong need for estimand and overlap diagnostics).
3. Missing data and multiple imputation (must ask about missingness mechanism and preserve sensitivity analysis).
4. Contingency tables, exact tests, post-hoc rank tests, and PCA/influence diagnostics.
5. Competing risks, time-varying survival effects, and recurrent events.
6. Smoothing, splines, time series, spectra/state-space, and advanced optimisation.
7. Full power/sample-size coverage, with Welch-specific limitations clearly surfaced.

## Coverage rules

- Do not mark a guide chapter complete merely because a related method name appears in the JSON.
- Each record must have a data pattern, estimand, design requirements, assumptions, diagnostics, effect measure/uncertainty, alternatives, anti-misuse guidance, source citations, and exact API/version.
- Complex methods remain “expert review needed” until edge cases and simulation/reference checks exist.
- “Not covered” is an explicit state, not a reason to fill the gap from memory.
