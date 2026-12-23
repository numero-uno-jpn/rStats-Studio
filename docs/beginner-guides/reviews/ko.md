# Korean translation review

- Source: docs/beginner-guides/data/locales/en.json
- Target: docs/beginner-guides/data/locales/ko.json
- Source blob SHA: d643a4e517591338b8a4fea1e0e93d694e15e228
- Target blob SHA: caca9db901254988f53f197589422fe1e3924a4e
- Concepts blob SHA: 1fdd822ae4baf47fadff3d8d38bb3d069ce860b7

## Coverage at this checkpoint

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 168 / 168 |
| Reviewed — no issue | 162 |
| Reviewed — findings | 6 |
| Blocked / not reviewed | 0 |
| Critical | 0 |
| Major | 1 |
| Minor | 0 |
| Suggestion | 0 |

All eight fields and every array item were compared directly with English for each reviewed ID.

## Reviewed IDs

- test.t_test.independent — reviewed — no issue
- test.t_test.paired — reviewed — no issue
- test.contingency.independence — reviewed — no issue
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

## Finding

### model.survival.kaplan_meier

- **Field:** whenToUse[3]
- **Severity:** Major (semantic / input-contract error)
- **Existing:** 「시작／종료 계수과정 자료에서 t 시점의 위험집합은 start < t ≤ stop입니다. id는 필수이며 같은 대상자의 구간을 연결합니다.」
- **Recommended replacement:** 「시작／종료 계수과정 자료에서 t 시점의 위험집합은 start < t ≤ stop입니다. id를 지정하려면 start도 함께 제공해야 하며, id는 동일한 대상자에 속한 여러 구간을 연결합니다.」
- **Reason:** The English source says that supplying id requires start; it does not say that id itself is mandatory. The current translation reverses the conditional input requirement and could mislead users about the data contract.
- **Issue type:** Semantic / omission.

## Reviewed concepts with no issue

The following concepts preserve the source meaning, statistical conditions, defaults and caveats across all eight fields and all array items:

- test.t_test.independent
- test.t_test.paired
- test.contingency.independence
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

## Additional reviewed concepts (IDs 15–28)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- association.ordinal — reviewed, no issue
- test.rank.independent — reviewed, no issue
- test.brunner-munzel — reviewed, no issue
- test.rank.paired — reviewed, no issue
- test.rank.k-sample — reviewed, no issue
- test.rank.blocked — reviewed, no issue
- test.rank.trend — reviewed, no issue
- test.rank.trend.blocked — reviewed, no issue
- test.variance — reviewed, no issue
- test.scale.two-sample — reviewed, no issue
- test.grubbs-outlier — reviewed, no issue
- test.normality-distribution — reviewed, no issue
- test.distribution-equality — reviewed, no issue
- test.proportion.one — reviewed, no issue

## Additional reviewed concepts (IDs 29–42)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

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

## Additional reviewed concepts (IDs 29–42)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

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

## Additional reviewed concepts (IDs 43–56)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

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

## Additional reviewed concepts (IDs 57–70)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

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

## Additional reviewed concepts (IDs 71–84)

All eight fields and every array item were compared directly with English. Thirteen concepts have no issue; one has a terminology finding.

### Reviewed — no issue
- model.penalized
- model.loglinear
- model.paired-comparison
- model.maximum-likelihood
- model.free1way
- model.projection-pursuit
- model.resistant-line
- model.medpolish
- test.survival.log_rank
- model.survival.time-dependent
- model.survival.frailty
- model.survival.competing
- test.survival.gray

### Finding

#### model.survival.cox
- **Field:** interpretation[1]
- **Severity:** Minor (terminology / readability)
- **Existing:** 「위험비는 아직 위험집합에 있는 피험자 사이의 순간 위험을 비교합니다. 위험비나 생존확률비가 아닙니다.」
- **Recommended replacement:** 「위험률비(hazard ratio)는 아직 위험집합에 있는 피험자 사이의 순간 위험률을 비교합니다. 누적 발생위험의 비(risk ratio)나 생존확률의 비와는 다릅니다.」
- **Reason:** The existing Korean wording uses 위험비 for both hazard ratio and risk ratio, so the distinction in the English source disappears. The replacement distinguishes the instantaneous hazard rate from cumulative risk.
- **Issue type:** Terminology / statistical meaning.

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

## Additional reviewed concepts (IDs 99–112)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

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

## Additional reviewed concepts (IDs 113–126)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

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

## Additional reviewed concepts (IDs 127–140)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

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

## Additional reviewed concepts (IDs 127–140)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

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

## Additional reviewed concepts (IDs 141–154)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- test.sequence-randomness — reviewed, no issue
- test.posthoc.rank-all-pairs — reviewed, no issue
- test.posthoc.blocked-all-pairs — reviewed, no issue
- test.posthoc.pairwise-wilcox — reviewed, no issue
- diagnostic.roc.multiclass — reviewed, no issue
- power.trial.precision.mean — reviewed, no issue
- power.trial.precision.proportion — reviewed, no issue
- power.trial.survival — reviewed, no issue
- power.trial.paired-binary — reviewed, no issue
- power.trial.phase2-sequential — reviewed, no issue
- timeseries.forecast.intermittent — reviewed, no issue
- timeseries.forecast.evaluation — reviewed, no issue
- meta.binary-comparison — reviewed, no issue
- meta.continuous — reviewed, no issue

## Final concepts (IDs 155–168)

All eight fields and every array item were compared directly with English. Ten concepts have no issue; four have minor terminology/readability findings.

### Reviewed — no issue
- meta.correlation
- meta.proportion
- timeseries.state-space
- meta.sparse.single-proportion
- causal.mediation.product
- causal.moderated-mediation
- smoothing.isotonic
- smoothing.running-median
- test.posthoc.rank-many-to-one
- test.posthoc.blocked-many-to-one

### Findings

#### meta.incidence-rate
- **Field:** whenToUse[0]
- **Severity:** Minor (terminology precision)
- **Existing:** 「각 연구가 두 비교군의 사건 수와 인년을 보고할 때 사용합니다.」
- **Recommended replacement:** 「각 연구가 두 비교군의 사건 수와 person-time(인시간)을 보고할 때 사용합니다.」
- **Reason:** The source says person-time, which may be expressed in person-days, person-months or person-years. 「인년」 narrows the denominator to person-years without support from the English source.

#### meta.single-mean
- **Field:** question
- **Severity:** Minor (readability)
- **Existing:** 「각각 한 집단을 보고한 연구 전체의 평균 모집단 평균은 얼마인가요?」
- **Recommended replacement:** 「각 연구가 단일 집단을 보고할 때 연구 간 통합 모평균은 어느 정도인가요?」
- **Reason:** 「평균 모집단 평균」 is redundant and unnatural. The replacement expresses the pooled population-mean estimand.

#### meta.single-incidence-rate
- **Field:** summary, question, whenToUse[0]
- **Severity:** Minor (terminology precision)
- **Existing:** The summary, question and use condition refer to 「인년」.
- **Recommended replacement:** 「단일 집단 연구의 사건 수와 person-time(인시간)을 결합하여 전체 발생률을 추정합니다.」 / 「연구 전체에서 person-time 단위당 평균 사건 발생률은 얼마인가요?」 / 「각 연구가 하나의 모집단 또는 군에 대한 사건 수와 person-time(인시간)을 보고할 때 사용합니다.」
- **Reason:** The source uses the general person-time denominator. The current translation specifies person-years, which may be too narrow when the study reports another time unit.

#### test.posthoc.pairwise-t
- **Field:** summary
- **Severity:** Minor (terminology / consistency)
- **Existing:** 「독립 집단의 합동 분산 또는 매칭 쌍을 사용하여 Holm 또는 다른 p값 보정과 함께 모든 쌍별 t 검정을 수행합니다.」
- **Recommended replacement:** 「독립 집단에서는 모든 집단의 표준편차를 합동하여 사용하고, 대응 집단에서는 매칭된 쌍을 사용해 Holm 또는 다른 p값 보정을 적용한 모든 쌍별 t 검정을 수행합니다.」
- **Reason:** The summary says pooled variance, while the assumptions correctly specify pooled standard deviation. The replacement makes the method consistent and distinguishes independent from paired modes.

## Final coverage

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 168 / 168 |
| Reviewed — no issue | 162 |
| Reviewed — findings | 6 |
| Blocked / not reviewed | 0 |
| Critical | 0 |
| Major | 1 |
| Minor | 5 |
| Suggestion | 0 |

All 168 Korean concepts are fully reviewed. No concept is blocked or unreviewed. The English source has not been independently audited against all external references; this is a translation review against the branch's English source, not a separate source-content audit.
