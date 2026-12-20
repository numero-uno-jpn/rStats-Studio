# German translation review

- Source: docs/beginner-guides/data/locales/en.json
- Target: docs/beginner-guides/data/locales/de.json
- Source blob SHA: d643a4e517591338b8a4fea1e0e93d694e15e228
- Target blob SHA: a8cb6578742e9b35c1ab31b3a835965584ae2e3c
- Concepts blob SHA: 1fdd822ae4baf47fadff3d8d38bb3d069ce860b7

## Coverage at this checkpoint

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 168 / 168 |
| Reviewed — no issue | 165 |
| Reviewed — findings | 3 |
| Blocked / not reviewed | 0 |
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

## Additional reviewed concepts (IDs 29–84)

All eight fields and every array item were compared directly with English. No correction is proposed for these 56 concepts:

- test.proportion.independent — reviewed, no issue
- test.proportion.paired — reviewed, no issue
- test.proportion.trend — reviewed, no issue
- test.poisson.rate — reviewed, no issue
- test.multiple-comparison — reviewed, no issue
- test.posthoc.all-pairs — reviewed, no issue
- test.posthoc.many-to-one — reviewed, no issue
- test.multiple-comparison-adjustment — reviewed, no issue
- test.equivalence — reviewed, no issue
- test.equivalence.mean — reviewed, no issue
- test.equivalence.rank — reviewed, no issue
- test.equivalence.proportion — reviewed, no issue
- test.sphericity — reviewed, no issue
- effect.standardized — reviewed, no issue
- effect.standardized.mean — reviewed, no issue
- effect.standardized.anova — reviewed, no issue
- effect.standardized.proportion — reviewed, no issue
- effect.odds-risk-rate — reviewed, no issue
- diagnostic.test-accuracy — reviewed, no issue
- diagnostic.time-dependent — reviewed, no issue
- model.linear.regression — reviewed, no issue
- model.anova — reviewed, no issue
- model.repeated-anova — reviewed, no issue
- model.emmeans — reviewed, no issue
- model.generalized-linear — reviewed, no issue
- model.logistic — reviewed, no issue
- model.poisson — reviewed, no issue
- model.quasi-poisson — reviewed, no issue
- model.gamma — reviewed, no issue
- model.negative-binomial — reviewed, no issue
- model.ordinal — reviewed, no issue
- model.mixed.linear — reviewed, no issue
- model.mixed.generalized — reviewed, no issue
- model.mixed.ordinal — reviewed, no issue
- model.gee — reviewed, no issue
- model.weighted-glm — reviewed, no issue
- model.multinomial — reviewed, no issue
- model.beta — reviewed, no issue
- model.tobit — reviewed, no issue
- model.quantile — reviewed, no issue
- model.robust — reviewed, no issue
- model.nonlinear — reviewed, no issue
- model.penalized — reviewed, no issue
- model.loglinear — reviewed, no issue
- model.paired-comparison — reviewed, no issue
- model.maximum-likelihood — reviewed, no issue
- model.free1way — reviewed, no issue
- model.projection-pursuit — reviewed, no issue
- model.resistant-line — reviewed, no issue
- model.medpolish — reviewed, no issue
- test.survival.log_rank — reviewed, no issue
- model.survival.cox — reviewed, no issue
- model.survival.time-dependent — reviewed, no issue
- model.survival.frailty — reviewed, no issue
- model.survival.competing — reviewed, no issue
- test.survival.gray — reviewed, no issue

## Additional reviewed concepts (IDs 85–98)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- model.survival.parametric — reviewed, no issue
- model.survival.rmst — reviewed, no issue
- test.survival.ph — reviewed, no issue
- meta.effect-size — reviewed, no issue
- meta.random_effects — reviewed, no issue
- meta.moderator — reviewed, no issue
- meta.multilevel — reviewed, no issue
- meta.multivariate — reviewed, no issue
- meta.network — reviewed, no issue
- meta.sparse — reviewed, no issue
- meta.publication-bias — reviewed, no issue
- meta.influence — reviewed, no issue
- meta.heterogeneity — reviewed, no issue
- meta.robust — reviewed, no issue

## Additional reviewed concepts (IDs 99–140)

All eight fields and every array item were compared directly with English. No correction is proposed for these 42 concepts:

- agreement.bland-altman — reviewed, no issue
- agreement.categorical — reviewed, no issue
- agreement.reliability — reviewed, no issue
- agreement.internal-consistency — reviewed, no issue
- agreement.method-comparison — reviewed, no issue
- diagnostic.roc — reviewed, no issue
- causal.matching — reviewed, no issue
- causal.weighting — reviewed, no issue
- causal.mediation — reviewed, no issue
- model.interaction-probing — reviewed, no issue
- multivariate.pca — reviewed, no issue
- multivariate.distance — reviewed, no issue
- multivariate.cluster — reviewed, no issue
- multivariate.mds — reviewed, no issue
- multivariate.factor-analysis — reviewed, no issue
- multivariate.lda — reviewed, no issue
- multivariate.bayes-classifier — reviewed, no issue
- multivariate.canonical — reviewed, no issue
- multivariate.correspondence — reviewed, no issue
- multivariate.manova — reviewed, no issue
- control.shewhart — reviewed, no issue
- control.cusum-ewma — reviewed, no issue
- control.multivariate — reviewed, no issue
- control.count-overdispersion — reviewed, no issue
- quality.pareto — reviewed, no issue
- quality.process-capability — reviewed, no issue
- test.z — reviewed, no issue
- power.trial — reviewed, no issue
- power.classical — reviewed, no issue
- smoothing.loess-kernel — reviewed, no issue
- smoothing.spline-isotonic — reviewed, no issue
- timeseries.forecast — reviewed, no issue
- timeseries.autocorrelation — reviewed, no issue
- timeseries.autoregressive — reviewed, no issue
- timeseries.decomposition — reviewed, no issue
- timeseries.missing-data — reviewed, no issue
- timeseries.outlier-cleaning — reviewed, no issue
- test.dose-control.trend — reviewed, no issue
- timeseries.stationarity — reviewed, no issue
- timeseries.cointegration — reviewed, no issue
- timeseries.spectral — reviewed, no issue
- timeseries.nonlinearity — reviewed, no issue

## Final concepts (IDs 141–168)

All eight fields and every array item were compared directly with English. Twenty-seven concepts have no issue; one has a minor terminology finding.

### Reviewed — no issue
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

### Finding

#### test.posthoc.pairwise-t
- **Field:** summary
- **Severity:** Minor (terminology / consistency)
- **Existing:** 「Führt alle paarweisen t-Tests mit Holm- oder einer anderen p-Wert-Anpassung durch und verwendet dabei gepoolte Varianz für unabhängige Gruppen oder gematchte Paare.」
- **Recommended replacement:** 「Führt alle paarweisen t-Tests mit Holm- oder einer anderen p-Wert-Anpassung durch; bei unabhängigen Gruppen wird die gepoolte Standardabweichung verwendet, bei gepaarten Gruppen werden korrekt zugeordnete Paare verglichen.」
- **Reason:** The summary says pooled variance, while the assumptions correctly specify pooled standard deviation. The replacement aligns the summary with the method contract.
- **Issue type:** Terminology / consistency.

## Final coverage

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 168 / 168 |
| Reviewed — no issue | 165 |
| Reviewed — findings | 3 |
| Blocked / not reviewed | 0 |
| Critical | 0 |
| Major | 1 |
| Minor | 2 |
| Suggestion | 0 |

All 168 German concepts are fully reviewed. No concept is blocked or unreviewed. The English source has not been independently audited against all external references; this is a translation review against the branch's English source, not a separate source-content audit.
