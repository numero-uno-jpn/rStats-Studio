# Simplified Chinese translation review

- Source: `docs/beginner-guides/data/locales/en.json`
- Target: `docs/beginner-guides/data/locales/zh-CN.json`
- Source blob SHA: `d643a4e517591338b8a4fea1e0e93d694e15e228`
- Target blob SHA: `9304352ff9a1ac955ef734dbc9ff84ae5e46fabe`
- Concepts blob SHA: `1fdd822ae4baf47fadff3d8d38bb3d069ce860b7`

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

Only the 14 IDs listed below count as reviewed. All eight fields and every array item were compared with the English source for each of these IDs.

## Reviewed IDs

| Concept ID | Status |
|---|---|
| `test.t_test.independent` | reviewed — no issue |
| `test.t_test.paired` | reviewed — no issue |
| `test.contingency.independence` | reviewed — no issue |
| `model.survival.kaplan_meier` | reviewed — findings |
| `power.two_group_mean` | reviewed — no issue |
| `test.t.one_sample` | reviewed — no issue |
| `test.goodness-of-fit` | reviewed — no issue |
| `describe.location-spread` | reviewed — no issue |
| `describe.distribution-shape` | reviewed — no issue |
| `describe.distribution-visual` | reviewed — no issue |
| `describe.frequency` | reviewed — no issue |
| `describe.outliers` | reviewed — no issue |
| `association.correlation` | reviewed — findings |
| `association.partial-correlation` | reviewed — no issue |

## Findings

### 1. `model.survival.kaplan_meier`

- **Field:** `whenToUse[3]`
- **Severity:** Major
- **Existing:** 「对于 start/stop 计数过程数据，时刻 t 的风险集定义为 start < t ≤ stop；id 用于要求 start 并连接同一受试者的多个区间。」
- **Recommended replacement:** 「对于 start/stop 计数过程数据，时刻 t 的风险集定义为 start < t ≤ stop；使用 id 时必须同时提供 start，并且 id 用于关联同一受试者的多个时间区间。」
- **Reason:** The current wording 「id 用于要求 start」 incorrectly suggests that id is used to require start. The source says that supplying id requires start and that id links intervals belonging to the same subject. This is an important input-contract condition, so the ambiguity is major.
- **Issue type:** Semantic / readability.

### 2. `association.correlation`

- **Field:** `assumptions[4]`
- **Severity:** Minor
- **Existing:** 「Pearson 相关的常规 t 检验和 Fisher z 区间使用相应参考近似；小样本和高影响观测尤其需要谨慎。Kendall 与 Spearman 使用基于秩的方法。」
- **Recommended replacement:** 「Pearson 相关的常规 t 检验和基于 Fisher z 变换的置信区间依赖相应的近似分布；小样本或存在高影响观测时应特别谨慎。Kendall 和 Spearman 则采用基于秩的方法。」
- **Reason:** 「参考近似」 is an unclear calque and 「Fisher z 区间」 does not explain the transformation. The replacement makes the approximation and the Fisher z transformation explicit without changing the statistical claim.
- **Issue type:** Terminology / readability.

## Reviewed concepts with no issue

The following 12 entries preserve the source meaning, statistical conditions, defaults, interpretation and caveats across all eight fields and array items:

- `test.t_test.independent`
- `test.t_test.paired`
- `test.contingency.independence`
- `power.two_group_mean`
- `test.t.one_sample`
- `test.goodness-of-fit`
- `describe.location-spread`
- `describe.distribution-shape`
- `describe.distribution-visual`
- `describe.frequency`
- `describe.outliers`
- `association.partial-correlation`

## Additional reviewed concepts (IDs 15–28)

All eight fields and every array item were compared with English. No translation correction is proposed for these entries:

- `association.ordinal` — reviewed, no issue
- `test.rank.independent` — reviewed, no issue
- `test.brunner-munzel` — reviewed, no issue
- `test.rank.paired` — reviewed, no issue
- `test.rank.k-sample` — reviewed, no issue
- `test.rank.blocked` — reviewed, no issue
- `test.rank.trend` — reviewed, no issue
- `test.rank.trend.blocked` — reviewed, no issue
- `test.variance` — reviewed, no issue
- `test.scale.two-sample` — reviewed, no issue
- `test.grubbs-outlier` — reviewed, no issue
- `test.normality-distribution` — reviewed, no issue
- `test.distribution-equality` — reviewed, no issue
- `test.proportion.one` — reviewed, no issue

## Not reviewed

The following 140 IDs remain unreviewed. No conclusion is made about them:

- `test.proportion.independent`
- `test.proportion.paired`
- `test.proportion.trend`
- `test.poisson.rate`
- `test.multiple-comparison`
- `test.posthoc.all-pairs`
- `test.posthoc.many-to-one`
- `test.multiple-comparison-adjustment`
- `test.equivalence`
- `test.equivalence.mean`
- `test.equivalence.rank`
- `test.equivalence.proportion`
- `test.sphericity`
- `effect.standardized`
- `effect.standardized.mean`
- `effect.standardized.anova`
- `effect.standardized.proportion`
- `effect.odds-risk-rate`
- `diagnostic.test-accuracy`
- `diagnostic.time-dependent`
- `model.linear.regression`
- `model.anova`
- `model.repeated-anova`
- `model.emmeans`
- `model.generalized-linear`
- `model.logistic`
- `model.poisson`
- `model.quasi-poisson`
- `model.gamma`
- `model.negative-binomial`
- `model.ordinal`
- `model.mixed.linear`
- `model.mixed.generalized`
- `model.mixed.ordinal`
- `model.gee`
- `model.weighted-glm`
- `model.multinomial`
- `model.beta`
- `model.tobit`
- `model.quantile`
- `model.robust`
- `model.nonlinear`
- `model.penalized`
- `model.loglinear`
- `model.paired-comparison`
- `model.maximum-likelihood`
- `model.free1way`
- `model.projection-pursuit`
- `model.resistant-line`
- `model.medpolish`
- `test.survival.log_rank`
- `model.survival.cox`
- `model.survival.time-dependent`
- `model.survival.frailty`
- `model.survival.competing`
- `test.survival.gray`
- `model.survival.parametric`
- `model.survival.rmst`
- `test.survival.ph`
- `meta.effect-size`
- `meta.random_effects`
- `meta.moderator`
- `meta.multilevel`
- `meta.multivariate`
- `meta.network`
- `meta.sparse`
- `meta.publication-bias`
- `meta.influence`
- `meta.heterogeneity`
- `meta.robust`
- `agreement.bland-altman`
- `agreement.categorical`
- `agreement.reliability`
- `agreement.internal-consistency`
- `agreement.method-comparison`
- `diagnostic.roc`
- `causal.matching`
- `causal.weighting`
- `causal.mediation`
- `model.interaction-probing`
- `multivariate.pca`
- `multivariate.distance`
- `multivariate.cluster`
- `multivariate.mds`
- `multivariate.factor-analysis`
- `multivariate.lda`
- `multivariate.bayes-classifier`
- `multivariate.canonical`
- `multivariate.correspondence`
- `multivariate.manova`
- `control.shewhart`
- `control.cusum-ewma`
- `control.multivariate`
- `control.count-overdispersion`
- `quality.pareto`
- `quality.process-capability`
- `test.z`
- `power.trial`
- `power.classical`
- `smoothing.loess-kernel`
- `smoothing.spline-isotonic`
- `timeseries.forecast`
- `timeseries.autocorrelation`
- `timeseries.autoregressive`
- `timeseries.decomposition`
- `timeseries.missing-data`
- `timeseries.outlier-cleaning`
- `test.dose-control.trend`
- `timeseries.stationarity`
- `timeseries.cointegration`
- `timeseries.spectral`
- `timeseries.nonlinearity`
- `test.sequence-randomness`
- `test.posthoc.rank-all-pairs`
- `test.posthoc.blocked-all-pairs`
- `test.posthoc.pairwise-wilcox`
- `diagnostic.roc.multiclass`
- `power.trial.precision.mean`
- `power.trial.precision.proportion`
- `power.trial.survival`
- `power.trial.paired-binary`
- `power.trial.phase2-sequential`
- `timeseries.forecast.intermittent`
- `timeseries.forecast.evaluation`
- `meta.binary-comparison`
- `meta.continuous`
- `meta.correlation`
- `meta.incidence-rate`
- `meta.proportion`
- `timeseries.state-space`
- `meta.single-mean`
- `meta.single-incidence-rate`
- `meta.sparse.single-proportion`
- `causal.mediation.product`
- `causal.moderated-mediation`
- `smoothing.isotonic`
- `smoothing.running-median`
- `test.posthoc.rank-many-to-one`
- `test.posthoc.blocked-many-to-one`
- `test.posthoc.pairwise-t`

No locale-wide quality conclusion is made at this checkpoint. This is a partial review, not a pass.
