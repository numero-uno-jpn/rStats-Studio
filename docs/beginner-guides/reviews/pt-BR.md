# Brazilian Portuguese translation review

- Source: docs/beginner-guides/data/locales/en.json
- Target: docs/beginner-guides/data/locales/pt-BR.json
- Source blob SHA: d643a4e517591338b8a4fea1e0e93d694e15e228
- Target blob SHA: 4e8bbca39a1dd6ff09a50759dc51b7b2a5e05609
- Concepts blob SHA: 1fdd822ae4baf47fadff3d8d38bb3d069ce860b7

## Coverage at this checkpoint

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 70 / 168 |
| Reviewed — no issue | 69 |
| Reviewed — findings | 1 |
| Blocked / not reviewed | 98 |
| Critical | 0 |
| Major | 1 |
| Minor | 0 |
| Suggestion | 0 |

All eight fields and every array item were compared directly with English for each reviewed ID.

## Reviewed IDs

- test.t_test.independent — reviewed — no issue
- test.t_test.paired — reviewed — no issue
- test.contingency.independence — reviewed — no issue
- model.survival.kaplan_meier — reviewed — no issue
- power.two_group_mean — reviewed — no issue
- test.t.one_sample — reviewed — no issue
- test.goodness-of-fit — reviewed — no issue
- describe.location-spread — reviewed — no issue
- describe.distribution-shape — reviewed — no issue
- describe.distribution-visual — reviewed — no issue
- describe.frequency — reviewed — no issue
- describe.outliers — reviewed — no issue
- association.correlation — reviewed — no issue
- association.partial-correlation — reviewed — no issue
- association.ordinal — reviewed — no issue
- test.rank.independent — reviewed — no issue
- test.brunner-munzel — reviewed — no issue
- test.rank.paired — reviewed — no issue
- test.rank.k-sample — reviewed — no issue
- test.rank.blocked — reviewed — no issue
- test.rank.trend — reviewed — no issue
- test.rank.trend.blocked — reviewed — no issue
- test.variance — reviewed — no issue
- test.scale.two-sample — reviewed — no issue
- test.grubbs-outlier — reviewed — no issue
- test.normality-distribution — reviewed — no issue
- test.distribution-equality — reviewed — no issue
- test.proportion.one — reviewed — no issue
- test.proportion.independent — reviewed — no issue
- test.proportion.paired — reviewed — no issue
- test.proportion.trend — reviewed — no issue
- test.poisson.rate — reviewed — no issue
- test.multiple-comparison — reviewed — no issue
- test.posthoc.all-pairs — reviewed — no issue
- test.posthoc.many-to-one — reviewed — no issue
- test.multiple-comparison-adjustment — reviewed — no issue
- test.equivalence — reviewed — no issue
- test.equivalence.mean — reviewed — no issue
- test.equivalence.rank — reviewed — no issue
- test.equivalence.proportion — reviewed — no issue
- test.sphericity — reviewed — no issue
- effect.standardized — reviewed — no issue
- effect.standardized.mean — reviewed — no issue
- effect.standardized.anova — reviewed — no issue
- effect.standardized.proportion — reviewed — no issue
- effect.odds-risk-rate — reviewed — no issue
- diagnostic.test-accuracy — reviewed — no issue
- diagnostic.time-dependent — reviewed — no issue
- model.linear.regression — reviewed — no issue
- model.anova — reviewed — no issue
- model.repeated-anova — reviewed — no issue
- model.emmeans — reviewed — no issue
- model.generalized-linear — reviewed — no issue
- model.logistic — reviewed — no issue
- model.poisson — reviewed — no issue
- model.quasi-poisson — reviewed — no issue
- model.gamma — reviewed — no issue
- model.negative-binomial — reviewed — no issue
- model.ordinal — reviewed — no issue
- model.mixed.linear — reviewed — no issue
- model.mixed.generalized — reviewed — no issue
- model.mixed.ordinal — reviewed — no issue
- model.gee — reviewed — no issue
- model.weighted-glm — reviewed — no issue
- model.multinomial — reviewed — no issue
- model.beta — reviewed — no issue
- model.tobit — reviewed — findings
- model.quantile — reviewed — no issue
- model.robust — reviewed — no issue
- model.nonlinear — reviewed — no issue

## Finding

### model.tobit

- **Field:** interpretation[0]
- **Severity:** Major (terminology / statistical distinction)
- **Existing:** 「Os coeficientes descrevem o modelo de resposta latente, não simplesmente a média dos valores observados truncados.」
- **Recommended replacement:** 「Os coeficientes descrevem o modelo de resposta latente, não simplesmente a média dos valores observados censurados.」
- **Reason:** The English source explicitly distinguishes censoring from truncation. The Portuguese term “truncados” refers to truncation and changes the statistical meaning; use “censurados” consistently with the title and assumptions.
- **Issue type:** Terminology / statistical meaning.

## Reviewed concepts with no issue

- test.t_test.independent
- test.t_test.paired
- test.contingency.independence
- model.survival.kaplan_meier
- power.two_group_mean
- test.t.one_sample
- test.goodness-of-fit
- describe.location-spread
- describe.distribution-shape
- describe.distribution-visual
- describe.frequency
- describe.outliers
- association.correlation
- association.partial-correlation
- association.ordinal
- test.rank.independent
- test.brunner-munzel
- test.rank.paired
- test.rank.k-sample
- test.rank.blocked
- test.rank.trend
- test.rank.trend.blocked
- test.variance
- test.scale.two-sample
- test.grubbs-outlier
- test.normality-distribution
- test.distribution-equality
- test.proportion.one
- test.proportion.independent
- test.proportion.paired
- test.proportion.trend
- test.poisson.rate
- test.multiple-comparison
- test.posthoc.all-pairs
- test.posthoc.many-to-one
- test.multiple-comparison-adjustment
- test.equivalence
- test.equivalence.mean
- test.equivalence.rank
- test.equivalence.proportion
- test.sphericity
- effect.standardized
- effect.standardized.mean
- effect.standardized.anova
- effect.standardized.proportion
- effect.odds-risk-rate
- diagnostic.test-accuracy
- diagnostic.time-dependent
- model.linear.regression
- model.anova
- model.repeated-anova
- model.emmeans
- model.generalized-linear
- model.logistic
- model.poisson
- model.quasi-poisson
- model.gamma
- model.negative-binomial
- model.ordinal
- model.mixed.linear
- model.mixed.generalized
- model.mixed.ordinal
- model.gee
- model.weighted-glm
- model.multinomial
- model.beta
- model.quantile
- model.robust
- model.nonlinear

## Not reviewed

The following 98 IDs remain unreviewed:

- model.penalized
- model.loglinear
- model.paired-comparison
- model.maximum-likelihood
- model.free1way
- model.projection-pursuit
- model.resistant-line
- model.medpolish
- test.survival.log_rank
- model.survival.cox
- model.survival.time-dependent
- model.survival.frailty
- model.survival.competing
- test.survival.gray
- model.survival.parametric
- model.survival.rmst
- test.survival.ph
- meta.effect-size
- meta.random_effects
- meta.moderator
- meta.multilevel
- meta.multivariate
- meta.network
- meta.sparse
- meta.publication-bias
- meta.influence
- meta.heterogeneity
- meta.robust
- agreement.bland-altman
- agreement.categorical
- agreement.reliability
- agreement.internal-consistency
- agreement.method-comparison
- diagnostic.roc
- causal.matching
- causal.weighting
- causal.mediation
- model.interaction-probing
- multivariate.pca
- multivariate.distance
- multivariate.cluster
- multivariate.mds
- multivariate.factor-analysis
- multivariate.lda
- multivariate.bayes-classifier
- multivariate.canonical
- multivariate.correspondence
- multivariate.manova
- control.shewhart
- control.cusum-ewma
- control.multivariate
- control.count-overdispersion
- quality.pareto
- quality.process-capability
- test.z
- power.trial
- power.classical
- smoothing.loess-kernel
- smoothing.spline-isotonic
- timeseries.forecast
- timeseries.autocorrelation
- timeseries.autoregressive
- timeseries.decomposition
- timeseries.missing-data
- timeseries.outlier-cleaning
- test.dose-control.trend
- timeseries.stationarity
- timeseries.cointegration
- timeseries.spectral
- timeseries.nonlinearity
- test.sequence-randomness
- test.posthoc.rank-all-pairs
- test.posthoc.blocked-all-pairs
- test.posthoc.pairwise-wilcox
- diagnostic.roc.multiclass
- power.trial.precision.mean
- power.trial.precision.proportion
- power.trial.survival
- power.trial.paired-binary
- power.trial.phase2-sequential
- timeseries.forecast.intermittent
- timeseries.forecast.evaluation
- meta.binary-comparison
- meta.continuous
- meta.correlation
- meta.incidence-rate
- meta.proportion
- timeseries.state-space
- meta.single-mean
- meta.single-incidence-rate
- meta.sparse.single-proportion
- causal.mediation.product
- causal.moderated-mediation
- smoothing.isotonic
- smoothing.running-median
- test.posthoc.rank-many-to-one
- test.posthoc.blocked-many-to-one
- test.posthoc.pairwise-t

This is a partial review, not a pass. The English source has not been independently audited against external references in this translation-only pass.
