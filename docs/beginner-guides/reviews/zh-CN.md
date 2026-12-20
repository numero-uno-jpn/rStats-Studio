# Simplified Chinese translation review

- Source: `docs/beginner-guides/data/locales/en.json`
- Target: `docs/beginner-guides/data/locales/zh-CN.json`
- Source blob SHA: `d643a4e517591338b8a4fea1e0e93d694e15e228`
- Target blob SHA: `9304352ff9a1ac955ef734dbc9ff84ae5e46fabe`
- Concepts blob SHA: `1fdd822ae4baf47fadff3d8d38bb3d069ce860b7`

## Coverage at this checkpoint

| Measure | Result |
|---|---:|
| Concepts fully reviewed | 84 / 168 |
| Reviewed — no issue | 66 |
| Reviewed — findings | 18 |
| Blocked / not reviewed | 84 |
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

## Additional reviewed concepts (IDs 29–42)

All eight fields and every array item were compared directly with English. The four entries with no issue are listed first; the remaining ten have actionable findings below.

### Reviewed — no issue
- `test.proportion.independent`
- `test.proportion.paired`
- `test.sphericity`
- `effect.standardized`

### Findings

#### `test.proportion.trend`

- **Field:** `assumptions` (additional requirement)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「该方法通过将各组比例对数值组别得分进行加权回归，检验一个自由度的线性趋势；它并不检验组间所有可能的差异。」
- **Reason:** The current translation does not state the one-degree-of-freedom weighted-regression basis, which distinguishes this procedure from an omnibus group comparison.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement:** 「检验返回一个自由度的卡方统计量，用于评估在所选得分下偏离零线性趋势的程度。较小的 p 值支持比例存在线性趋势，但统计量非负，不能指出趋势是上升还是下降。该检验不返回带符号的斜率估计或置信区间；需要方向和幅度时，应检查各组比例或拟合适当的回归模型。」
- **Reason:** The current text omits the nonnegative statistic, inability to infer trend direction from it, and absence of a signed slope/interval.

- **Field:** `cautions` (additional items)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「默认得分为等间距的 1,2,…,k；若剂量或有序组之间的间隔不相等，应明确提供数值得分。至少需要两个不同且有限的得分。缺失得分的组不进入趋势回归，但其计数仍参与合并比例和权重计算。所有组均无成功或所有试验均成功时，检验无定义。」
- **Reason:** These implementation conditions and edge cases are absent from the current translation.

#### `test.poisson.rate`

- **Field:** `question`
- **Severity:** Major (omission)
- **Recommended replacement:** 「单个总体的事件发生率是否等于指定值？或者两个总体事件发生率之比是否等于指定值？」
- **Reason:** The current question covers only comparison with a reference rate and omits the two-rate ratio estimand.

- **Field:** `whenToUse`
- **Severity:** Major (omission)
- **Recommended replacement:** 「当已知人时间、面积时间或其他暴露量，且 Poisson 事件率模型合理时，用于分析暴露期间观察到的事件计数。单样本形式将一个发生率与参考发生率比较；双样本形式则在考虑各组暴露量的情况下比较两个独立发生率。」
- **Reason:** The current text omits the two-sample use case and the exposure denominator.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement:** 「单组估计率为事件数除以暴露量，精确区间为基于 Poisson／Gamma 分位数的 Garwood 区间。两组估计值为第一组发生率除以第二组发生率；给定总事件数后，检验等价于精确二项检验，区间由 Clopper–Pearson 区间转换到率比尺度。双侧 p 值按概率排序，将概率不大于观察计数结果的结果相加，并非简单地将较小尾概率乘以二。单侧备择产生单侧区间；假设发生率或率比默认值为 1，双组结果遵循输入的组别及暴露量顺序。」
- **Reason:** The current interpretation omits the two-rate estimand, exact interval constructions, probability-ordering rule, sided intervals and defaults.

- **Field:** `assumptions` (additional item)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「双组率检验假定两组事件计数相互独立，并在零假设下服从 Poisson 分布；各组事件定义和暴露量单位必须一致。」
- **Reason:** The current assumptions do not specify the two-sample independent-Poisson requirement.

#### `test.multiple-comparison`

- **Field:** `summary`
- **Severity:** Major (omission)
- **Recommended replacement:** 「将一组相关对比作为同一个检验家族进行规划和评估，并控制该家族中出现错误发现的风险。」
- **Reason:** The current summary mentions only the risk of at least one false rejection (FWER) and does not cover false-discovery-rate control.

- **Field:** `whenToUse`
- **Severity:** Major (omission)
- **Recommended replacement:** 「当多个假设或对比属于同一个科学问题家族时使用。应在查看结果前定义检验家族和目标错误率。若已有预先定义家族的一组 p 值，可使用 pAdjust 调整这些值；pAdjust 不估计对比，也不产生同时置信区间。」
- **Reason:** The current text omits the family-definition requirement and the specific role/limitations of pAdjust.

- **Field:** `assumptions`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「不同程序控制不同错误率，并对检验统计量的依赖结构有不同要求。默认方法为 Holm；可选方法包括 Bonferroni、Holm、Hochberg、Hommel、BH/fdr、BY 和 none。」
- **Reason:** The current text does not describe the available methods or the default.

- **Field:** `cautions` (additional item)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「NaN 保留在原位置，并从默认家族大小中排除。指定的 n 必须为有限值，且不得小于非 NaN p 值的数量；Hommel 还要求 n 为不超过 65536 的整数。」
- **Reason:** These input and boundary rules are missing.

#### `test.posthoc.all-pairs`

- **Field:** `whenToUse`
- **Severity:** Major (omission)
- **Recommended replacement:** 「在多组设计中需要比较所有独立组均值时使用。若共同方差假设合理，可选择 Tukey／Tukey–Kramer 或 Scheffé；方差不等时可选择 Games–Howell 或 Tamhane T2。」
- **Reason:** The current wording lists methods but omits the pooled-variance versus unequal-variance distinction and Scheffé.

- **Field:** `assumptions`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「Tukey／Tukey–Kramer 使用组内合并方差和 studentized-range 分布；Games–Howell 使用 Welch 标准误及每一对各自的自由度；Tamhane T2 默认使用 Welch–Satterthwaite 自由度。比较家族由所选组别的所有组对构成。」
- **Reason:** The current assumptions do not preserve the method-specific standard errors and reference distributions.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「每个对比估计两个组的均值差；所选程序下的调整 p 值或同时区间考虑全部组对。Scheffé 使用分子自由度 k−1、分母自由度 N−k 的 F 分布，对所有组均值差或指定对比进行同时推断。」
- **Reason:** The current translation omits the contrast estimand and Scheffé's simultaneous-inference scope.

#### `test.posthoc.many-to-one`

- **Field:** `assumptions`
- **Severity:** Major (omission)
- **Recommended replacement:** 「第一组水平为对照组，其余各组分别与之比较。程序使用所有组估计的合并方差；p 值为同时多元 t 概率，默认备择假设为双侧。」
- **Reason:** The current translation omits the first-group control convention, pooled variance, simultaneous multivariate-t inference and default sidedness.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「每个对比均为处理组均值减去对照组均值，同时 p 值控制处理组—对照组比较家族的家族错误率。dunnettTest 与 glhtDunnett 均使用精确多元 t 概率，但双侧 p 值构造不同：前者将最大单侧尾概率乘以二（上限为 1），后者使用最大绝对 t 统计量。」
- **Reason:** The current text does not preserve the implementation-specific difference between the two exported procedures.

#### `test.multiple-comparison-adjustment`

- **Field:** `whenToUse`
- **Severity:** Major (omission)
- **Recommended replacement:** 「对明确检验家族中已获得且有效的一组 p 值进行调整。若重点是控制任何一次错误拒绝，可选择 Holm 等家族错误率方法；若适合控制错误发现的期望比例，可选择 Benjamini–Hochberg 等 FDR 方法。pAdjust 不拟合模型，也不生成对比的同时区间。」
- **Reason:** The current text does not explain the post-p-value role or the FWER/FDR selection criteria.

- **Field:** `assumptions`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「默认方法为 Holm；n 默认等于非缺失 p 值的数量，且不得小于该数量。Benjamini–Yekutieli 比 Benjamini–Hochberg 更保守，可适用于更广泛的依赖结构。可用方法包括 Bonferroni、Holm、Hochberg、Hommel、BH/fdr、BY 和 none。」
- **Reason:** The default, n rule and dependence distinction are missing.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「Holm、Hochberg 和 Hommel 在各自条件下控制家族错误率；BH 和 BY 在各自条件下控制错误发现率。调整不会改变原有效应估计。NaN 保留在原位置，并从默认家族大小 n 中排除；指定更大的 n 表示家族还包括未出现在非缺失 p 值中的其他比较。」
- **Reason:** The current text does not distinguish the methods' error-control targets or preserve NaN/n behavior.

#### `test.equivalence`

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「等效性检验（EQU）要求两个单侧边界检验均拒绝，合并 p 值为两个单侧 p 值中的较大者。双侧区间为 1−2α；当 α=0.05 时为 90%，且必须完全位于等效范围内。最小效应检验（MET）的备择方向相反，使用较小的单侧 p 值；它检验效应是否超出界值，而不是检验等效性。」
- **Reason:** The current interpretation omits the central distinction between EQU and MET and the dual-interval rule.

- **Field:** `cautions` (additional items)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「MET 不是非劣效性检验，也不是等效性检验；所列函数均不是专门的单侧非劣效性程序。tost 和 binomDiffEquivalenceTest 仅支持等效性；MET 仅可用于 tTOST、tsumTOST、logTOST、bootTTOST 和 wilcoxTOST。」
- **Reason:** The current cautions do not distinguish the available test modes or non-inferiority.

#### `test.equivalence.mean`

- **Field:** `whenToUse`
- **Severity:** Major (omission)
- **Recommended replacement:** 「当研究问题是效应是否小到具有实际可忽略性，而不只是是否不同于零时，使用均值等效性检验。分析前确定并论证上下等效界值，并根据设计选择单样本、独立样本或配对程序。正值数据的几何均值比使用 logTOST；仅有汇总统计量时使用 tsumTOST。」
- **Reason:** The current translation omits the log-ratio and summary-statistics procedures and does not state the design-specific options.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「TOST 检验两个零假设：效应不高于下界，以及效应不低于上界；只有两项单侧检验均拒绝才能证明等效。合并 p 值为两项单侧 p 值中的较大者；α=0.05 时双侧区间为 90%，且须完全位于界值内。普通 t 检验不显著不构成等效证据；MET 检验的是界值之外的效应。logTOST 的估计和区间在对数尺度计算后取指数，报告几何均值比。」
- **Reason:** The current text omits the p-value combination, interval level, ordinary-test distinction, MET and ratio-scale interpretation.

- **Field:** `cautions` (additional items)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「tost 的 confLevel 默认 0.95，对应每个单侧检验 α=0.05，其双侧区间为 90% 而非 95%。logTOST 默认比值界值为 0.8 至 1.25，且样本值必须为正。bootTTOST 默认 1999 次重抽样；模拟 p 值具有有限分辨率。MET 不表示等效。」
- **Reason:** These defaults and interpretation limits are not present.

#### `test.equivalence.rank`

- **Field:** `summary`
- **Severity:** Critical (wrong estimand)
- **Existing:** 「使用秩方法评估两个独立组的相对位置效应是否位于预先指定的等效界值内。」
- **Recommended replacement:** 「使用两个单侧 Wilcoxon 程序进行基于秩的位置等效性检验，并可选择最小效应检验模式。」
- **Reason:** The source estimand is a rank-based location shift or symmetry centre, not a relative effect. The current wording changes the statistical target.

- **Field:** `question`
- **Severity:** Critical (wrong estimand)
- **Recommended replacement:** 「基于秩的位置效应是否完全位于预先指定的等效范围内？」
- **Reason:** The current question incorrectly describes a relative effect between independent populations and omits the one-sample and paired forms.

- **Field:** `assumptions`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「两独立样本的位置偏移解释在两组分布形状相近、主要差异为位置平移时最清楚；单样本或配对符号秩检验要求观测值或配对差值围绕位置参数近似对称。两个单侧检验使用带连续性校正的正态近似；并列值使用中秩和并列校正方差，不提供条件精确 p 值。配对观测必须正确匹配，不完整配对会被删除。」
- **Reason:** The current assumptions do not describe the supported designs or the actual symmetry/approximation requirements.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「目标参数为基于秩的位置偏移（两独立样本）或对称中心（单样本／配对），不是算术均值差。两独立样本的 Hodges–Lehmann 估计为所有两两差值的中位数；符号秩分析的伪中位数为 Walsh 平均数的中位数。等效性要求两个单侧边界检验均拒绝；α=0.05 时双侧区间为 90%。默认效应量为秩二列相关；MET 的较小 p 值表示界值外的位置效应证据，而非等效证据。」
- **Reason:** The current interpretation incorrectly centers on relative effect and omits the estimand, Hodges–Lehmann definitions, dual interval and MET distinction.

#### `test.equivalence.proportion`

- **Field:** `whenToUse`
- **Severity:** Major (omission)
- **Recommended replacement:** 「比较两个独立组的二分类结局，且研究问题是两个总体成功概率之差是否小于预先指定的绝对界值时使用。应在分析前确定具有临床、实际或科学意义的风险差界值。」
- **Reason:** The current text does not specify the absolute risk-difference margin or the two-independent-group scope precisely.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「目标量为 p1−p2。两个零假设分别为比例差不高于下界和不低于上界；方法返回两个单侧 p 值，较大者为等效性 p 值，只有两者均小于 α 才能证明等效。返回区间为 p1−p2 的 1−2α 双侧区间；α=0.05 时为 90%，且必须完全位于 (−margin, margin) 内。默认 Miettinen–Nurminen 使用带有限样本校正的约束评分方差；Farrington–Manning 不作该校正；Wald 使用观察比例。」
- **Reason:** The current translation omits the estimand, p-value rule, interval level and method-specific variance definitions.

- **Field:** `cautions` (additional items)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「Wald 方法在两个观察比例都位于边界（0 或 1）时方差为零，可能产生无穷统计量及 0 或 1 的 p 值；默认评分法通常更适合。该方法适用于两个独立组，不适用于配对或重复观测；这是双侧等效性程序，不是单侧非劣效性检验。」
- **Reason:** The current cautions omit the degenerate Wald boundary behavior and the independent/two-sided design restriction.

## Additional reviewed concepts (IDs 43–56)

All eight fields and every array item were compared directly with English. No correction is proposed for these 14 concepts:

- `effect.standardized.mean` — reviewed, no issue
- `effect.standardized.anova` — reviewed, no issue
- `effect.standardized.proportion` — reviewed, no issue
- `effect.odds-risk-rate` — reviewed, no issue
- `diagnostic.test-accuracy` — reviewed, no issue
- `diagnostic.time-dependent` — reviewed, no issue
- `model.linear.regression` — reviewed, no issue
- `model.anova` — reviewed, no issue
- `model.repeated-anova` — reviewed, no issue
- `model.emmeans` — reviewed, no issue
- `model.generalized-linear` — reviewed, no issue
- `model.logistic` — reviewed, no issue
- `model.poisson` — reviewed, no issue
- `model.quasi-poisson` — reviewed, no issue

## Additional reviewed concepts (IDs 57–70)

All eight fields and every array item were compared directly with English.

### Reviewed — no issue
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
- `model.quantile`
- `model.robust`
- `model.nonlinear`

### Finding

#### `model.tobit`

- **Field:** `interpretation[0]`
- **Severity:** Major (terminology / statistical distinction)
- **Existing:** 「系数描述潜在响应模型，而不只是观测到的截断值均值。」
- **Recommended replacement:** 「系数描述潜在响应模型，而不只是实际观测到的删失值的均值。」
- **Reason:** The source refers to observed clipped/censored values. The current 「截断值」 can be read as truncation, which is statistically distinct from censoring and is explicitly distinguished in the assumptions. Use 「删失值」 consistently.
- **Issue type:** Terminology / statistical meaning.

## Additional reviewed concepts (IDs 71–84)

All eight fields and every array item were compared directly with English.

### Reviewed — no issue
- `model.penalized`
- `model.loglinear`
- `model.paired-comparison`
- `model.maximum-likelihood`
- `model.free1way`
- `model.projection-pursuit`
- `model.resistant-line`
- `model.medpolish`
- `test.survival.log_rank`

### Findings

#### `model.survival.cox`

- **Field:** `interpretation[1]`
- **Severity:** Minor (terminology)
- **Existing:** 「风险比比较仍处于风险集者之间的瞬时风险，不是风险比或生存概率比。」
- **Recommended replacement:** 「风险率比（hazard ratio）比较仍处于风险集者之间的瞬时风险率；它不是累积风险比，也不是生存概率之比。」
- **Reason:** The current sentence uses 「风险比」 both for hazard ratio and risk ratio, making the distinction in the English source impossible to understand.

#### `model.survival.time-dependent`

- **Field:** `whenToUse`
- **Severity:** Major (omission)
- **Recommended replacement:** 「当受试者的协变量随时间变化，或需要表示延迟入组／多个时间区间时，使用计数过程数据。当预测变量本身的效应随时间变化时，使用时间变化系数。使用 tmerge 构建受试者特异的 (tstart,tstop] 区间并添加时间依赖协变量／事件；使用 survSplit 在指定时间点切分现有生存区间。」
- **Reason:** The current translation omits the distinct tmerge and survSplit workflows and does not distinguish delayed entry/multiple intervals from changing coefficients.

- **Field:** `interpretation` (additional item)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「时间依赖协变量的更新值从其更新时间开始生效；默认会删除缺失更新，并将最后一次观测值向前延续。delay 的默认值为 0。」
- **Reason:** The source specifies update timing, missing-update behavior and the delay default, which are not present.

- **Field:** `cautions` (additional item)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「survSplit 只在严格位于区间内部的切点处分割，并将事件保留在最后一个区间；应检查状态编码和生成的 episode 边界。」
- **Reason:** This is an important implementation-specific boundary rule absent from the translation.

#### `model.survival.frailty`

- **Field:** `summary`
- **Severity:** Major (semantic / omission)
- **Recommended replacement:** 「在 Cox 模型中加入 Gaussian 随机效应，以表示群组或受试者之间潜在风险差异。」
- **Reason:** The current wording says the model represents correlated event times and group heterogeneity, but does not preserve the source's Gaussian random-effects formulation.

- **Field:** `assumptions` (additional item)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「coxme 要求指定随机效应项，并使用 Gaussian 随机效应。默认稀疏近似参数为 [50,0.02]；设置 sparse=false 可请求精确 Laplace 近似。」
- **Reason:** The current translation omits the actual exported function and its approximation/default behavior.

- **Field:** `cautions` (additional item)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「coxme 对事件时间进行精确比较，与 coxph 的时间修正行为不同。权重必须为正且有限；单调部分似然可能在警告下返回尚未收敛的系数。」
- **Reason:** These numerical and input limitations are not represented.

#### `model.survival.competing`

- **Field:** `assumptions`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「Aalen–Johansen 估计量用于估计累积发生率。Fine–Gray 回归使用删失权重并建模亚分布风险；其风险率比不同于原因别 Cox 风险率比。删失分布和原因编码必须正确指定。Fine–Gray 的删失权重由删失分布估计；可用 cengroup 分别估计删失曲线。cuminc 中 strata 影响 Gray 检验，但不影响累积发生率曲线。」
- **Reason:** The current translation does not identify the estimator, distinguish the Fine–Gray estimand or preserve cengroup/strata behavior.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「所有原因的累积发生率受限于每位受试者只能发生一个首次事件。crr 默认 failcode=1、cencode=0；它使用 survfit 估计删失权重，可按 cengroup 估计独立删失曲线，且默认启用受试者层级三明治方差。」
- **Reason:** The current text omits the implementation defaults and variance behavior.

- **Field:** `cautions` (additional item)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「crr 默认最多进行 10 次 Newton 迭代；即使未收敛也可能返回系数，解释拟合结果前必须检查收敛状态。」
- **Reason:** The current cautions omit a consequential convergence limitation.

#### `test.survival.gray`

- **Field:** `assumptions`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「检验使用 Aalen–Johansen 累积发生率估计和加权统计量。默认权重参数 rho=0（G(t−)^0）；至少需要两个组，cencode 默认 0。」
- **Reason:** The current assumptions omit the estimator, weighting parameter and defaults.

- **Field:** `interpretation`
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「rho 控制检验中 G(t−)^rho 的权重，但不会改变估计的累积发生率曲线。检验使用 Aalen–Johansen 估计，并对目标事件和竞争事件的并列时间应用有限样本方差校正。」
- **Reason:** The current interpretation does not explain the weighting parameter or tie correction.

- **Field:** `cautions` (additional item)
- **Severity:** Major (omission)
- **Recommended replacement/addition:** 「strata 选项会改变 Gray 检验的调整方式，但不会改变累积发生率曲线；若未提供 group 变量，则只返回曲线，不计算 Gray 检验。」
- **Reason:** The current translation omits the specific effect of strata and the no-group behavior.

## Not reviewed

The following 84 IDs remain unreviewed. No conclusion is made about them:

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
