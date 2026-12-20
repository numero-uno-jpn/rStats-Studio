# German translation review

- Source: docs/beginner-guides/data/locales/en.json
- Target: docs/beginner-guides/data/locales/de.json
- Source blob SHA: d643a4e517591338b8a4fea1e0e93d694e15e228
- Target blob SHA: a8cb6578742e9b35c1ab31b3a835965584ae2e3c
- Concepts blob SHA: 1fdd822ae4baf47fadff3d8d38bb3d069ce860b7

## Coverage at this checkpoint

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 28 / 168 |
| Reviewed — no issue | 26 |
| Reviewed — findings | 2 |
| Blocked / not reviewed | 140 |
| Critical | 0 |
| Major | 1 |
| Minor | 1 |
| Suggestion | 0 |

All eight fields and every array item were compared directly with English for each reviewed ID.

## Reviewed IDs

- test.t_test.independent — reviewed — no issue
- test.t_test.paired — reviewed — no issue
- test.contingency.independence — reviewed — findings
- model.survival.kaplan_meier — reviewed — findings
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

## Findings

### model.survival.kaplan_meier

- **Field:** whenToUse[3]
- **Severity:** Major (semantic / input-contract error)
- **Existing:** 「Bei Start-/Stopp-Zählprozessdaten gilt die Risikomenge zum Zeitpunkt t für start < t ≤ stop; id muss start enthalten und verbindet Intervalle derselben Person.」
- **Recommended replacement:** 「Bei Start-/Stopp-Zählprozessdaten gilt die Risikomenge zum Zeitpunkt t für start < t ≤ stop. Wenn id angegeben wird, muss auch start angegeben werden; id verknüpft die Intervalle derselben Person.」
- **Reason:** The English source says that supplying id requires start. The current German wording says id must contain start, which changes the input contract and is misleading.
- **Issue type:** Semantic / input-contract error.

### test.contingency.independence

- **Field:** interpretation[3]
- **Severity:** Minor (API terminology)
- **Existing:** 「Boschloos standardmäßiges zweiseitiges Verfahren ist quadratisch.」
- **Recommended replacement:** 「Boschloos standardmäßige zweiseitige Methode ist square.」
- **Reason:** square is the literal method option name in the source/API. Translating it as quadratisch makes the option difficult to identify and may be mistaken for a geometric description.
- **Issue type:** Terminology / identifier preservation.

## Reviewed concepts with no issue

- test.t_test.independent
- test.t_test.paired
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

## Not reviewed

The following 140 IDs remain unreviewed:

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
- model.tobit
- model.quantile
- model.robust
- model.nonlinear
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
