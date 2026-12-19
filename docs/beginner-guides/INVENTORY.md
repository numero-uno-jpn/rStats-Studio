# Statistical-method inventory

Status: **Stage 1, preliminary inventory**  
Evidence baseline: rStats.js README public-function inventory and Analysis guide index (16 chapters), checked against the public API area descriptions. This is a concept inventory, not yet the final one-export-per-row audit. Items marked as a family must be split when their data contract or interpretation materially differs.

## Inclusion rules

Include a standalone concept when a researcher chooses it to describe data, estimate an effect, test a hypothesis, fit a model, assess a measurement/process, classify observations, or plan a study. Keep estimation, diagnostics and post-hoc procedures as separate concepts where they answer different questions.

Do not create standalone method explanations for implementation helpers, model-printing/formatting, data import/reshaping, random-number infrastructure, raw probability-distribution primitives, matrix/numerical kernels, or plot-data builders. Explain such operations only when they are essential to understanding an in-scope analysis. This exclusion is about the beginner-method dataset, not whether the functions are public or useful.

## Preliminary coverage matrix

| ID / concept family | Candidate methods and rStats.js exports | Required data/design dimensions to capture | Guide / README evidence | Status |
|---|---|---|---|---|
| `describe.location-spread` | mean, weighted mean, median, variance, SD, quantiles, IQR, range, MAD, coefficient of variation, geometric mean | quantitative continuous/discrete; weights; observational unit; missingness; scale/units | README descriptive statistics; guide 1, 14 | Split mean/median and robust summaries if distinct |
| `describe.distribution-shape` | skewness, kurtosis, modes, mean absolute deviation | quantitative; sample vs population convention; sensitivity to outliers | README descriptive statistics | Candidate |
| `describe.frequency` | frequency/proportion tables, `table`, `xtabs`, `ftable`, margins | categorical nominal/ordinal; counts vs proportions; denominator; stratification | README contingency tables; guide 7 | Candidate |
| `describe.distribution-visual` | histogram, ECDF, density estimate, Q-Q summaries | quantitative; binning/bandwidth; empirical vs smoothed distribution | README descriptive statistics | Keep concise; distinguish descriptive display from inference |
| `describe.outliers` | boxplot statistics and exploratory outlier flags; `boxplotStats` | quantitative; quartiles, IQR rule and sensitivity to skewness | README descriptive statistics; guide 7 | Keep descriptive flag separate from formal tests |
| `test.grubbs-outlier` | Grubbs' test for one outlier; `grubbsTest` | one quantitative sample; approximate normality; test direction and repeated-testing issue | README tests; API function description | Inferential test, not a boxplot rule |
| `association.correlation` | Pearson, Spearman and Kendall correlation; `cor`, `corTest` | paired quantitative measurements or ranks; linear/monotonic association; independent pairs; missing-pair policy | README tests; API function description | Distinguish coefficient estimation from its test |
| `association.partial-correlation` | Partial correlation; `partialR` | quantitative variables and covariates; conditional linear association; independent rows | README tests; API function description | Association conditional on measured covariates is not automatically causal |
| `association.ordinal` | Polychoric/polyserial correlation and Goodman–Kruskal gamma; `polychor`, `polyserial`, `goodmanKruskalGamma` | two ordinal variables or ordinal + quantitative; latent threshold assumptions for polychoric/polyserial | README tests; API function description | Separate latent-variable correlation from rank association |
| `test.t_test.independent` | Welch and pooled/Student two-sample t tests; `tTest`, `zTest` | quantitative outcome; two independent groups; group sizes; variance assumption; sidedness | README; guide 1 | Explicitly distinguish Welch vs pooled |
| `test.t_test.paired` | paired t test; one-sample t test | quantitative paired differences or one sample vs reference; pairing unit; sidedness | README; guide 1 | Separate paired and one-sample |
| `test.rank.independent` | Wilcoxon rank-sum/Mann–Whitney and independent-sample rank comparisons | two independent groups; quantitative/ordinal; location-shift or distributional interpretation; ties/exactness | README; guide 1, 6 | Keep relative-effect tests separate |
| `test.rank.paired` | Wilcoxon signed-rank; sign/rank variants where implemented | paired differences; symmetry assumptions where relevant; zero/tie handling | README; guide 1, 6 | Candidate |
| `test.rank.k-sample` | Kruskal–Wallis test for three or more independent groups | independent groups; quantitative/ordinal response; pooled ranks and post-hoc family | README; guide 1, 6 | Keep blocked and ordered-trend tests separate |
| `test.rank.blocked` | Friedman and Quade tests for blocked/repeated designs | block/subject ID; treatment condition; one observation per block-condition cell; complete-block structure | README; guide 1, 6 | Not an independent-groups test |
| `test.rank.trend` | Jonckheere–Terpstra and Williams/Shirley–Williams dose-trend tests | ordered independent groups; prespecified order and direction; control group for Williams-family tests | README; guide 1, 6 | Match alternative direction and dose/control design |
| `test.rank.trend.blocked` | Page's ordered aligned rank-sum test | complete blocks; one observation per treatment in each block; prespecified treatment order | README; API function description | Separate blocked trend from independent-group trend |
| `test.brunner-munzel` | Brunner–Munzel relative-effect test | two independent samples; probability-of-superiority estimand; unequal shapes/variances allowed | README; API function description | Distinct null from a simple median/location-shift test |
| `test.variance` | F variance test, Bartlett, Levene, Fligner | quantitative outcome; two or multiple independent groups; normality/robustness | README; guide 1 | Candidate |
| `test.normality-distribution` | Shapiro–Wilk, Anderson–Darling, Lilliefors, Cramér–von Mises, Shapiro–Francia and Pearson normality tests | quantitative sample; normality null; sample-size and parameter-estimation details | README; guide 7 | Keep distribution-equality tests separate |
| `test.distribution-equality` | One-sample and two-sample Kolmogorov–Smirnov tests | quantitative continuous sample(s); reference CDF or two independent samples; ties and exactness | README; API function description | One-sample reference-CDF and two-sample equality questions differ |
| `test.proportion.one` | exact binomial, one-sample proportion and trend tests | binary trials; successes/trials; null proportion; independent Bernoulli assumptions | README | Candidate |
| `test.proportion.independent` | Tests of one or more independent proportions; `propTest`, `pairwisePropTest` | independent Bernoulli groups; successes/trials; denominator; equality or specified proportions | README; API function description | Keep matched/repeated designs separate |
| `test.proportion.paired` | McNemar, Cochran Q and Stuart–Maxwell tests | paired or repeated categorical responses; subject ID; discordant pairs or square transition table | README; API function descriptions | Distinguish binary two-timepoint from multi-condition/multicategory designs |
| `test.proportion.trend` | Trend test for proportions; `propTrendTest` | independent groups in a prespecified order; binary successes/trials; trend scores | README; API function description | Ordered trend is not a general test of equal proportions |
| `test.contingency.independence` | Pearson chi-square, Fisher exact, Boschloo, G-test, Mantel–Haenszel, LBL | contingency counts; dimensions; independent sampling; sparse expected counts; stratification | README; guide 7 | Split 2x2 and general tables / stratified |
| `effect.odds-risk-rate` | odds ratio, risk ratio, risk difference, rate ratio and confidence intervals | binary outcomes or counts/person-time; reference category; denominator/exposure; interval method | README; guide 2, 13 | Distinguish odds, risk and rate |
| `test.equivalence` | General framework for equivalence and minimal-effect testing | prespecified lower/upper margins; estimand; test level; confidence-interval duality | README; guide 2, 15 | Umbrella concept; separate mean, rank and proportion procedures |
| `test.equivalence.mean` | t-based TOST and minimal-effect tests for one, two or paired means; `tost`, `tTOST`, `tsumTOST`, `logTOST`, `bootTTOST` | quantitative outcome; mean difference or log ratio; prespecified margins; paired/independent design | README; guide 2, 15 | Bounds and standardization scale must be explicit |
| `test.equivalence.rank` | Wilcoxon TOST for a location shift or centre of symmetry; `wilcoxTOST` | quantitative sample(s); paired/independent design; prespecified shift bounds | README; API function description | Uses rank-based location estimands, not a mean difference |
| `test.equivalence.proportion` | Equivalence test for two independent proportions; `binomDiffEquivalenceTest` | successes/trials in two groups; absolute risk-difference margin; independent groups | README; API function description | Margin is on the proportion-difference scale |
| `test.multiple-comparison` | General framework for defining a family of contrasts and controlling multiplicity | planned contrast family; family-wise error or false-discovery target; dependence among tests | README; guide 1, 2 | Umbrella concept; see the specific post-hoc procedures and adjustment methods |
| `test.posthoc.all-pairs` | Tukey/Tukey–Kramer, Games–Howell, Scheffé, Dunn, Conover, Nemenyi, Steel–Dwass and all-pairs procedures | all pairwise group comparisons; independent or blocked design; parametric/rank basis; variance assumptions | README; guide 1, 6 | Select by design, estimand and variance assumptions |
| `test.posthoc.many-to-one` | Dunnett and rank-based many-to-one comparisons | multiple treatment groups vs a prespecified control; control level/order; independent or blocked design | README; guide 1, 6 | Control group and direction must be explicit |
| `test.multiple-comparison-adjustment` | Bonferroni, Holm, Hochberg, Hommel, BH and BY p-value adjustments; `pAdjust` | vector/family of p-values; number of comparisons; family-wise error or FDR target | README; API function description | Adjustment does not repair a wrongly defined comparison family |
| `model.anova` | one-/factorial ANOVA, ANCOVA, sequential/type II/type III tables; `aov`, `anova`, `Anova` | quantitative outcome; categorical factors/covariates; interactions; contrast coding; unbalanced design; error strata | README; guide 1, 11 | Explain sums-of-squares types separately |
| `test.sphericity` | Mauchly's test of sphericity for repeated-measures factors; `mauchlyTest` | repeated-measures covariance structure; within-subject factor with 3+ levels | README; guide 1 | Diagnostic for the sphericity assumption; corrections are separate |
| `model.repeated-anova` | repeated-measures/mixed-design ANOVA; `aovEz`; Mauchly and GG/HF corrections | subject ID; within/between factors; repeated rows; sphericity and correction; missingness | README; guide 1, 11 | Candidate |
| `model.linear.regression` | linear regression; `lm`; model comparison and coefficient inference | quantitative outcome; continuous/categorical predictors; observational unit; linearity; residual assumptions; interactions | README; guide 2, 7 | Candidate |
| `model.generalized-linear` | binomial/logistic, Poisson, quasi-Poisson, Gamma, inverse Gaussian and other GLMs; robust/clustered SE; survey-weighted GLM | binary/count/positive continuous outcomes; link; trials/offset; sampling weights/clusters; overdispersion | README; guide 2, 13 | Split by response family and robust/survey design |
| `model.negative-binomial` | negative-binomial regression, `glmNb` | overdispersed counts; offset/exposure; theta; rate ratios | README; guide 13 | Distinct from Poisson/quasi-Poisson |
| `model.ordinal` | proportional-odds/cumulative-link models; `polr`, `clm` | ordered categorical response; level order; link; proportional-odds/parallel-slopes assumption | README; guide 3 | Include assumption diagnostics |
| `model.multinomial` | multinomial logistic regression | nominal outcome with 3+ categories; reference category; independent observations | README | Candidate |
| `model.mixed.linear` | linear mixed models; `lmer` | continuous outcome; repeated/clustered observations; grouping factors; random intercept/slopes; ML vs REML | README; guide 2 | Include crossed/nested and singular-fit cautions |
| `model.mixed.generalized` | generalized linear mixed models; `glmer` | binary/count/etc response; cluster structure; random effects; link/family; approximation | README | Candidate |
| `model.mixed.ordinal` | cumulative-link mixed models; `clmm` | ordinal response; crossed/nested clusters; random effects; link | README; guide 3 | Candidate |
| `model.gee` | generalized estimating equations | clustered/repeated observations; marginal (population-average) estimand; working correlation; robust SE | README | Distinguish from subject-specific mixed models |
| `model.quantile` | quantile regression | quantitative outcome; target quantile; predictors; conditional quantile interpretation | README | Candidate |
| `model.robust` | robust M/MM regression; `rlm` | quantitative outcome; outliers/heavy tails; robust loss and tuning; interpretation | README; guide 11 | Candidate |
| `model.nonlinear` | nonlinear least squares; `nls` | quantitative outcome; nonlinear mean function; starting values; identifiability | README; guide 9 | Candidate |
| `model.beta` | beta regression | continuous proportion strictly between 0 and 1; mean/precision; link; boundary handling | README | Candidate |
| `model.tobit` | censored-response regression | latent continuous outcome; censoring limits and direction; distributional assumptions | README | Candidate |
| `model.penalized` | ridge/lasso/elastic-net via `glmnet` | outcome family; predictor matrix; penalty; standardization; cross-validation; prediction vs inference | README | Candidate |
| `model.loglinear` | log-linear contingency-table models | multiway frequency table; counts; expected cell frequencies; interactions | README | Candidate |
| `model.paired-comparison` | Bradley–Terry paired-comparison model | pairwise wins/losses; items/players; repeated comparisons; covariates/random effects | README | Candidate |
| `model.survival.kaplan_meier` | Kaplan–Meier and Nelson–Aalen cumulative hazard; log-rank tests | follow-up time; event indicator; right censoring; groups; time origin | README; guide 4 | Separate survival curve and group comparison |
| `test.survival.log_rank` | Log-rank and weighted log-rank family comparisons of survival curves; `survdiff` | time-to-event data; event/censor coding; independent groups; censoring assumptions; weighting parameter | README; guide 4 | Separate group-comparison test from curve estimation |
| `model.survival.cox` | Cox proportional-hazards regression; time-varying effects/covariates; frailty/cluster robust variants | time, event/censoring, predictors, strata/cluster; PH assumption; ties; delayed entry/counting process | README; guide 4 | Split standard, time-dependent, frailty |
| `model.survival.parametric` | parametric survival/AFT regression; `survreg` | time/event; distribution choice; AFT vs hazard interpretation; censoring | README; guide 4 | Candidate |
| `model.survival.competing` | cumulative incidence/Gray test; Fine–Gray regression | time; event type; competing events; censoring; subdistribution hazard interpretation | README; guide 4 | Distinct from cause-specific Cox |
| `model.survival.rmst` | restricted mean survival time and time lost | time horizon; survival curve; treatment/group; censoring; estimand | README | Candidate |
| `meta.effect-size` | effect-size calculation and conversion; `escalc` and `meta` input methods | study-level effect and sampling variance/SE; effect metric; direction; study design | README; guide 5 | Distinguish effect measures |
| `meta.random_effects` | fixed/equal-effects and random-effects meta-analysis; tau-squared estimators | independent studies; effect estimates/SEs; within/between-study variance; estimator choice | README; guide 5 | Candidate |
| `meta.moderator` | meta-regression and subgroup analysis | study-level moderators; ecological inference; residual heterogeneity; number of studies | README; guide 5 | Candidate |
| `meta.multilevel-multivariate` | three-level, multivariate and network meta-analysis; robust variance | dependent effect sizes; known sampling covariance; treatment network; transitivity/consistency | README; guide 5 | Split multilevel/multivariate/network |
| `meta.bias-influence` | funnel asymmetry/publication-bias tests, trim-and-fill, influence, cumulative and Baujat diagnostics | study effects/SEs; small-study effects vs publication bias; influence and sensitivity | README; guide 5 | Separate diagnostics; caution about interpretation |
| `diagnostic.roc` | ROC curve, AUC, partial AUC, ROC comparison, time-dependent ROC | binary reference standard; continuous/ordinal test; case/control direction; paired/unpaired tests; censoring for time-dependent | README; guide 6 | Split standard and time-dependent ROC |
| `diagnostic.test-accuracy` | sensitivity, specificity, PPV, NPV, likelihood ratios, diagnostic odds ratio | 2x2 reference/test classification; prevalence dependence; uncertainty | README | Candidate |
| `agreement.bland-altman` | Bland–Altman limits of agreement, regression/repeated measures | paired quantitative measurements; subject replication; bias, limits and proportional bias | README; guide 6 | Separate repeated-measures extension |
| `agreement.categorical` | Cohen/Fleiss kappa, Kendall W | ratings/categories; raters/items; chance agreement; ordinal weighting | README; guide 6 | Separate kappa and concordance |
| `agreement.reliability` | ICC, Cronbach alpha, McDonald's omega | ratings/items; subjects; fixed/random raters; consistency vs absolute agreement; scale assumptions | README | Split ICC and internal consistency |
| `method.comparison` | Deming, weighted Deming, Passing–Bablok, Theil–Sen comparison regression | paired measurements from two methods; error in both methods; proportional/constant bias; replicates | README | Candidate |
| `multivariate.pca` | PCA/principal components and rotations | multivariate quantitative matrix; scaling/centering; missingness; component retention and interpretation | README; guide 7 | Candidate |
| `multivariate.manova` | MANOVA | multiple quantitative outcomes; group/predictor design; covariance assumptions; test statistic choice | README | Candidate |
| `multivariate.lda` | linear discriminant analysis | multivariate predictors; categorical class; covariance assumptions; classification vs inference | README | Candidate |
| `multivariate.canonical` | canonical correlation | two sets of quantitative variables; sample size; redundancy/overfitting | README | Candidate |
| `multivariate.correspondence` | correspondence and multiple correspondence analysis | contingency table / categorical data matrix; row/column profiles; dimensions | README | Candidate |
| `multivariate.cluster` | hierarchical, k-means, 1D optimal clustering, MDS/Sammon | multivariate distance matrix or features; scaling/distance/linkage; chosen cluster count; exploratory nature | README | Split clustering and ordination |
| `multivariate.bayes-classifier` | naive Bayes classification | predictors; categorical class; conditional independence assumption; train/test evaluation | README | Candidate |
| `timeseries.decomposition` | STL, classical decomposition, structural/state-space models and Kalman filtering | ordered time index; frequency/regularity; trend/seasonality/remainder; missing periods | README; guide 10 | Split decomposition and state-space |
| `timeseries.autocorrelation` | ACF/PACF/CCF, Ljung–Box/Box tests, spectral/periodogram/cumulative periodogram | ordered equally spaced series; stationarity; lag/frequency; prewhitening where relevant | README; guide 10 | Split diagnostics and spectral analysis |
| `timeseries.arima` | AR, ARMA, ARIMA, seasonal ARIMA, automatic ARIMA | univariate series; differencing; stationarity/invertibility; seasonal period; forecast horizon | README; guide 10 | Candidate |
| `timeseries.forecast` | ETS/Holt-Winters, naive/seasonal naive, random walk, Theta, Croston and forecast combinations | time series; horizon; seasonality/intermittency; training/test split; forecast intervals and accuracy | README | Split methods where assumptions materially differ |
| `timeseries.stationarity` | ADF, KPSS, Phillips–Perron and other unit-root/stationarity tests | ordered series; deterministic trend/intercept; null direction differs by test; lag selection | README | Candidate |
| `smoothing.loess-kernel` | LOESS/LOWESS, kernel regression, super smoother | quantitative x/y; local bandwidth/span; boundary behavior; exploratory trend vs model | README; guide 8 | Split local polynomial and kernel |
| `smoothing.spline-isotonic` | smoothing/interpolating splines, natural splines, isotonic regression | quantitative x/y; smoothness/knots/df; monotonicity constraint; interpolation vs smoothing | README; guide 8, 11 | Split spline regression basis vs smoother |
| `smoothing.robust` | running median, Tukey smoothers, resistant line, median polish | ordered or two-way data; robustness; additive structure; exploratory use | README; guide 8, 11 | Candidate |
| `control.shewhart` | Shewhart Xbar/R/S/I, p/np/c/u/g and median charts; process capability | process subgroup/time order; continuous vs attribute counts; subgroup size; stable process; specification limits | README; guide 6 | Split variable/control-chart families |
| `control.cusum-ewma` | CUSUM, EWMA, operating-characteristic curves and rules | sequential process observations; target/variance; reference value/limits; false alarm vs detection | README | Candidate |
| `causal.matching` | propensity-score matching | treatment/exposure; pretreatment covariates; estimand ATT/ATE/ATC; overlap; balance; matched design | README | Candidate; causal claims require design caveats |
| `causal.weighting` | inverse-probability weighting and trimming | treatment; covariates; propensity weights; target estimand; positivity/extreme weights; balance | README | Candidate |
| `causal.mediation` | mediation and moderated mediation | exposure, mediator, outcome, covariates; temporal ordering; identification assumptions; direct/indirect effects | README | Candidate |
| `causal.interaction` | simple slopes, Johnson–Neyman, interaction tests | outcome/predictors; moderator scale; conditional effects; centering and range | README | Candidate |
| `power.classical` | t, proportion, ANOVA, correlation, chi-square, regression and rank-test power/sample size | design, target effect, variance/rate, alpha, power, sidedness, allocation, attrition | README; guide 15 | Split design-specific inputs |
| `power.two_group_mean` | Sample-size and power calculation for two independent means; `powerTTest`, `twoSampleMeanEquality` | quantitative outcome; target difference; SD; alpha; power; sidedness; allocation ratio | README; guide 15 | Method-specific inputs and calculation approximation |
| `power.trial` | superiority/equivalence/non-inferiority; paired binary; survival/Cox; group-sequential; Simon two-stage; selection designs | estimand/margin; event rate; accrual/follow-up; interim looks; stopping rules; type I/II error | README; guide 15 | Distinct design families |
| `effect.standardized` | Cohen's d, Hedges' g, eta/omega/epsilon squared and other effect-size measures | design-specific denominator; pooled vs model-based variance; partial/generalized definitions; CI | README; guide 2, 15 | Split by design and effect-size definition |

## Supporting exports: excluded from standalone method entries

The following README areas are important to rStats.js but are not themselves user-facing analysis methods for this dataset: special functions and probability distributions; random-number generation; data-frame manipulation and missing-value mechanics; formula parser helpers; matrix algebra and numerical optimization primitives; result formatting/locales; file readers; plotting-data builders. Some are dependencies of method explanations and may be referenced contextually. The exclusion list must be checked against the API reference before finalizing.

## Known gaps requiring targeted source review

- README and guide are not enough to verify each option, supported data layout, edge case, or the exact estimand. Use the API reference and topic-specific guide chapters before writing method claims.
- The full text of all 16 guide chapters has now been reviewed. Chapters 12 (printing), 14 (missing-value mechanics), and 16 (level/event coding) are cross-cutting usage guidance, not standalone statistical methods; their concepts will be represented as reusable guidance fragments where relevant.
- API subpath review remains necessary for less common methods: beta/Tobit/quantile/penalized regression, GEE, causal inference, multivariate classification/ordination, control charts, network meta-analysis, group sequential designs, and trial design calculators.
- Need verify whether any public statistical procedure is missing from this concept map, especially descriptive and distributional tests, special designs, and methods exposed only in subpath bundles.
- Need decide granularity for closely related variants only after checking whether their data requirements, null hypotheses, estimands, or interpretation differ.


## Findings from the full 16-chapter guide review

The detailed guide text was reviewed chapter by chapter. It confirms several distinctions that must not be flattened into generic labels:

- **Model-based means and contrasts are inferential procedures after fitting a model**, not merely descriptive averages. Estimated marginal means depend on the reference grid, averaging weights, covariate settings, link/response scale, and interaction structure. Pairwise and interaction contrasts have their own multiplicity families.
- **Ordinal outcomes are ordered categories, not equally spaced numeric scores.** Cumulative-link models estimate thresholds and effects on a latent scale; proportional odds is an assumption that requires assessment. Predicted category probabilities are a separate, user-facing interpretation.
- **Survival analysis requires explicit event/censor coding and time structure.** Kaplan–Meier/Nelson–Aalen estimation, log-rank comparison, Cox regression, time-varying effects, counting-process data, frailty/mixed effects, parametric AFT models, competing risks (cumulative incidence/Gray/Fine–Gray), and RMST answer different questions.
- **Meta-analysis requires study-level estimates and sampling variances/covariances.** Equal-effects, random-effects, binomial-normal, moderator, multilevel, multivariate, robust-variance, and network approaches must remain distinguishable. Heterogeneity is not just a p-value; prediction intervals answer a different question from a confidence interval for the mean effect.
- **Rank post-hoc methods depend on the omnibus design and comparison target.** Independent-group all-pairs methods, many-to-one comparisons, blocked/repeated comparisons, ordered dose-response procedures, and arbitrary contrasts are not interchangeable.
- **Agreement is not correlation.** Bland–Altman limits of agreement, rater concordance, kappa, ICC, and internal-consistency coefficients measure different properties and need separate concepts.
- **ROC analysis requires direction and reference-standard coding.** AUC, partial AUC, paired/unpaired marker comparisons, fixed-specificity comparisons, diagnostic accuracy indices, and time-dependent ROC are distinct.
- **Multivariate procedures need a matrix-level data contract.** PCA, MANOVA, discriminant analysis, canonical correlation, correspondence analysis, clustering, ordination and naive Bayes have different outcome/predictor roles and assumptions.
- **Time-series methods require an ordered index and frequency/regularity metadata.** Decomposition, autocorrelation diagnostics, spectral analysis, ARMA/ARIMA, state-space/Kalman filtering, and forecasting should not be grouped as one generic time-series method.
- **Smoothing methods are not interchangeable.** Local regression, smoothing splines, kernel regression, robust running smoothers and isotonic regression differ in objective, boundary behavior and shape constraints.
- **Study planning is a family of design-specific calculations.** Means, independent/matched proportions, survival/Cox, correlation, repeated measures, equivalence/non-inferiority, group-sequential and phase-II designs need different inputs and hypotheses.
- **Missingness, factor order and event coding are cross-cutting data rules.** They should be modeled as reusable data-contract and caution fragments rather than separate analysis-method entries.
- Chapter 9's general optimizers and custom likelihood fitting are primarily advanced computational tools. They will remain outside the core beginner-method inventory unless a specific statistical model (for example nonlinear regression or likelihood-based estimation) warrants its own concept.
- Chapter 12's formatting/printing APIs are presentation utilities and excluded.

## Scope refinement

The concept IDs above are semantic grouping keys, not promises that every row will remain a single final explanation. Split a row whenever the target estimand, null hypothesis, data layout, or interpretation changes materially. Conversely, keep implementation aliases and post-fit convenience functions attached to the method they support.


## API catalogue reconciliation

The rStats-CS catalogue contains 923 public-function contract entries. See `API_COVERAGE.md` for area counts and triage, and `EXPORT_AUDIT.json` for the complete entry-by-entry checklist. The 923 entries are not 923 distinct methods. Final coverage requires a reviewed disposition for every export and a many-to-many mapping from method exports to semantic concept IDs. No entry is yet considered reconciled merely because its area appears in this inventory.


| `test.mood` | Mood's median test for comparing two independent samples | two independent quantitative/ordinal samples; rank/median interpretation and continuity/tie handling | README tests; API function description | Candidate |
| `test.poisson.rate` | Exact Poisson test of one rate or comparison of two rates; `poissonTest` | event counts and exposure/person-time; rate ratio/difference; independent Poisson processes | README tests; API function description | Candidate |
| `test.z` | One- or two-sample z test with known population standard deviation; `zTest` | quantitative outcome; one sample or two independent groups; known SD; sidedness | README tests; API function description | Distinguish known-variance z test from estimated-variance t test |
| `multivariate.factor-analysis` | Maximum-likelihood factor analysis; `factanal` | multivariate quantitative matrix or covariance matrix; latent factors; factor-number and rotation choices | README multivariate; API function description | Candidate |
| `multivariate.distance` | Mahalanobis distance for multivariate outlier assessment; `mahalanobis` | multivariate quantitative observations; reference centre and covariance matrix; distributional calibration | README multivariate; guide 7 | Distinguish distance calculation from PCA/clustering |
| `model.free1way` | Semiparametric one-way shift model; `free1way` | independent groups; quantitative/ordinal response; link-defined latent shift; group allocation | README tests; guide 11 | Distinct from a generic rank test; links to Wilcoxon/van der Waerden/Savage procedures |
| `timeseries.missing-data` | Interpolation of missing time-series observations; `naInterp` | ordered series; missing time points; frequency/regularity; interpolation assumptions | README time series; API function description | Separate imputation from missingness handling in cross-sectional data |
| `timeseries.outlier-cleaning` | Time-series outlier detection and cleaning; `tsoutliers`, `tsclean` | ordered series; trend/seasonality model; outlier types and replacement/interpolation | README time series; API function description | Explain detection and replacement separately |


| `model.emmeans` | Estimated marginal means, trends, joint tests and contrasts after a fitted model; `emmeans`, `emtrends`, `jointTests`, `contrast`, `pairs`, `emmTest` | fitted model; reference grid; factor/covariate settings; averaging weights; response/link scale; multiplicity family | README; guide 2, 3, 5; `docs/r-functions.md` | Distinct from raw group means; interpretation depends on model and reference grid |
| `model.maximum-likelihood` | Custom likelihood-based parameter estimation and profile-likelihood intervals; `mle` | user-defined likelihood; observed data; parameter constraints/starting values; identifiability | README; guide 9; `docs/r-functions.md` | Advanced, but exposed as a user-facing model-fitting procedure |


| `test.t.one_sample` | One-sample t test of a population mean against a reference value; `tTest` | one quantitative sample; reference mean; independent sampling units; sidedness | README tests; API function description | Separate from paired and independent two-sample designs |
| `test.goodness-of-fit` | Pearson chi-square and likelihood-ratio goodness-of-fit tests for observed counts; `chisqTest`, `gTest` | counts in mutually exclusive categories; expected probabilities or frequencies; total sample size; independent trials | README tests; API function descriptions | Separate from tests of independence in a contingency table |
