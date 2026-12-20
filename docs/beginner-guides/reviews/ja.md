# Japanese translation review

- Source: `docs/beginner-guides/data/locales/en.json`
- Target: `docs/beginner-guides/data/locales/ja.json`
- Scope: 168 concepts; all eight fields and all array items per concept.
- Source blob SHA: `d643a4e517591338b8a4fea1e0e93d694e15e228`
- Target blob SHA: `4a976bbce63dd48786ba4cce49cce96054ff92cd`

## Coverage

| Status | Count |
|---|---:|
| Reviewed — no issue | 132 |
| Reviewed — findings | 36 |
| Blocked / not reviewed | 0 |
| **Total** | **168** |

All 168 concept IDs were checked against the English source. For each concept, all eight fields and every array item were reviewed. The 36 findings are itemized below; the other 132 concepts have no proposed correction.

## Reviewed concepts

### `test.t_test.independent`

**Status:** reviewed — no issue.

All eight fields were compared with the English source, including every array element. The translation preserves the independent-groups design, Welch default, pooled-variance Student option, group-order-dependent contrast `mean(x) − mean(y)`, one-/two-sided alternatives, confidence-interval interpretation, p-value meaning, missing-data behavior and cautions. Japanese terminology and phrasing are clear and appropriate for the intended audience.

No correction proposed.

### `test.t_test.paired`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly preserves the within-pair difference estimand and its x − y order, matching requirements, t-model assumption on differences (not separate raw samples), missing-pair exclusion, one-sided interval behavior, and the formula/API distinction. Wording is natural and statistically faithful.

No correction proposed.

### `test.contingency.independence`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The Japanese text preserves the distinction between Pearson's chi-square approximation, Fisher's fixed-margin exact test and Boschloo's unconditional exact test; the 2×2 restriction; expected-count warning and Yates-correction scope; the interpretation limits of an overall association; and the implementation-specific `square` two-sided method label. No statistical or linguistic correction is needed.

### `model.survival.kaplan_meier`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The statistical content is faithful, including right censoring, counting-process risk-set boundaries, status coding, the distinction between survival and hazard, and the limitations of the log-rank test.

**Finding 1**
- **Field:** `assumptions[0]`
- **Severity:** Minor (terminology / readability)
- **Existing:** 「打ち切りは、対象とする生存経験に対して非情報的である必要があります。定義した群や共変量を条件とする場合もあります。」
- **Suggested replacement:** 「打ち切りは、対象とする生存時間に関して非情報的である必要があります。定義した群や共変量を条件とした場合に非情報的であることも含みます。」
- **Rationale:** 「生存経験に対して非情報的」は英語の直訳調で、統計用語としてやや不自然です。「生存時間に関して非情報的」とする方が日本語の生存時間解析の文脈で明確です。意味の変更を伴う重大な誤訳ではありません。


### `power.two_group_mean`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The statistical descriptions of `powerTTest`, the per-group sample-size convention, the separate normal-approximation formula, and the zero-margin behavior are otherwise faithfully translated.

**Finding 1**
- **Field:** `question`
- **Severity:** Major (omission affecting statistical meaning)
- **Existing:** 「指定した有意水準と検出したい平均差を前提に、各群に何人（何単位）必要ですか。」
- **Suggested replacement:** 「指定した平均差を、設定した有意水準と目標検出力のもとで検出するには、各群に何人（何単位）必要ですか。」
- **Rationale:** The English source refers to the chosen error rates, which includes both the significance level and the power (equivalently, Type II error rate). The Japanese question mentions the significance level but omits the target power, a central input to sample-size planning. The proposed wording makes both planning criteria explicit.

### `test.t.one_sample`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the one-sample population-mean question, sample-estimated standard deviation and t distribution, null/reference value, one-sided confidence-interval behavior, distinction between the population-mean interval and a difference interval, and missing-value handling. No correction proposed.

### `test.goodness-of-fit`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation accurately preserves the distinction from independence testing, expected-probability specification, degrees-of-freedom adjustment for estimated parameters, sparse-count caution, Pearson/G statistic distinction, and the `nMinus1` option's scope. No correction proposed.

### `describe.location-spread`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the definitions and robustness distinctions among mean, median, SD, variance, IQR and MAD; geometric-mean edge cases; missing-value behavior; trimming; quantile conventions; and the software-specific defaults. No translation correction proposed.

### `describe.distribution-shape`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the interpretation of skewness and excess kurtosis, the limitations of mode for continuous data, tied-mode behavior, estimator types and their minimum complete-sample requirements, and missing-value handling. No correction proposed.

### `describe.distribution-visual`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly retains the distinction among histogram, ECDF and kernel density estimate; histogram bin conventions and non-finite-value handling; density normalization and bandwidth limitations; and the ECDF's returned proportion. No correction proposed.

### `describe.frequency`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the denominator dependence of proportions, marginal-total interpretation, missing-value defaults and options, numeric grouping behavior, and the limited integer-bin semantics of `tabulate`. No correction proposed.

### `describe.outliers`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation accurately distinguishes exploratory flags from formal tests or deletion rules, preserves the 1.5×IQR convention and `boxplotStats` defaults, and correctly states the handling of NaN and infinities. No correction proposed.

### `association.correlation`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The statistical meaning is preserved, including Pearson linear association, rank-based Spearman/Kendall methods, the population-zero-correlation null, and the risk that pairwise-complete correlation matrices are not positive semidefinite.

**Finding 1**
- **Field:** `assumptions[4]`
- **Severity:** Minor (readability / terminology)
- **Existing:** 「Pearson相関の通常のt検定とFisherのz信頼区間は、明示された参照近似を使います。小標本や影響の大きい観測値には特に注意が必要です。KendallとSpearmanは順位ベースの方法を使います。」
- **Suggested replacement:** 「Pearson相関の通常のt検定とFisherのz変換に基づく信頼区間は、それぞれ所定の近似分布に依存します。小標本や影響の大きい観測値には特に注意が必要です。KendallとSpearmanでは順位に基づく方法を使います。」
- **Rationale:** 「明示された参照近似」は英語の直訳調で、どの近似を指すのか日本語では分かりにくくなっています。「所定の近似分布に依存」とすると、推測手順が近似に基づくことを自然に伝えられます。

### `association.partial-correlation`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the linear-adjustment interpretation, the exact set of conditioning columns used by `partialR`, the residual-correlation equivalence, input completeness requirements, and the distinction between adjustment and causal identification. No correction proposed.

### `association.ordinal`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly distinguishes polychoric/polyserial latent-variable correlations from Pearson correlation on observed codes, preserves the two-step and joint-ML options, the model-fit versus zero-correlation test distinction, and Goodman–Kruskal gamma's treatment of tied pairs and undefined cases. No correction proposed.

### `test.rank.independent`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction between the general distributional null and a location-shift/median interpretation, the conditional exact inference with ties, the Hodges–Lehmann option, and the handling of NaN and infinities. No correction proposed.

### `test.brunner-munzel`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The direction of the relative effect is translated correctly: values below 0.5 correspond to X tending to be larger than Y, and the `greater` alternative is correctly described. The translation also preserves the distinction from median/distribution equality and the unbounded approximation caveat for the confidence interval. No correction proposed.

### `test.rank.paired`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The Pratt convention, zero-difference handling, conditional exact inference, Hodges–Lehmann estimate and non-equivalence caution are otherwise correctly translated.

**Finding 1**
- **Field:** `summary`
- **Severity:** Major (mistranslation of the tested quantity)
- **Existing:** 「ペア内差の符号と順位を使い、指定した基準シフトと対応測定値を比較します。」
- **Suggested replacement:** 「ペア内差の符号と順位を用いて、対応のある測定値の差が指定した基準シフトと整合するかを検定します。」
- **Rationale:** The English source says the signed ranks of within-pair differences are used to compare paired measurements with a reference shift. The current Japanese wording says the reference shift is compared with the paired measurements themselves, leaving the tested within-pair difference unclear. The replacement explicitly identifies the difference as the quantity under test.

### `test.rank.k-sample`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly preserves the omnibus nature of the Kruskal–Wallis test, its distributional null, the similar-shape condition for a median/location interpretation, multiplicity-adjustment requirement, and the formula missing-row rule. No correction proposed.

### `test.rank.blocked`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the complete-block design, within-block matching, distinction between Friedman and Quade, omnibus versus follow-up interpretation, and the requirement that formula data remain a complete non-duplicated block design after missing-row removal. No correction proposed.

### `test.rank.trend`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation accurately preserves the prespecified group order, stochastic-ordering alternative, distinction from an unrestricted omnibus test, DescTools exact/normal-approximation selection, and differences in the clinfun variant. No correction proposed.

### `test.rank.trend.blocked`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly preserves the complete-block requirement, prespecified treatment order, formula/matrix distinction, and rejection of missing or non-finite design data.

**Finding 1**
- **Fields:** `title`, `summary`
- **Severity:** Minor (terminology / readability)
- **Existing title:** 「Pageの順序付き整列順位和検定」
- **Existing summary:** 「完全ブロックデザインで、ブロック内に整列した順位を使って、事前に定めた処置トレンドを検定します。」
- **Suggested title:** 「Pageの順序トレンド検定」
- **Suggested summary:** 「完全ブロックデザインで、各ブロック内の順位を用いて、事前に定めた処置の順序トレンドを検定します。」
- **Rationale:** 「整列順位和」「ブロック内に整列した順位」は直訳調で、初学者には手法の内容が伝わりにくい表現です。Page検定の核である、ブロック内の順位を使って事前指定の処置順序に沿うトレンドを検定する点を簡潔に示す方が明確です。

### `test.variance`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the assumptions and robustness differences among the F, Bartlett, Levene and Fligner–Killeen procedures, including the median-centred default and Bartlett's missing/non-finite-value handling. No correction proposed.

### `test.scale.two-sample`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly preserves the two-sample scope, the scale-ratio interpretation and location-zero condition for the Ansari–Bradley interval, and Mood's tie/sample-size behavior.

**Finding 1**
- **Field:** `title`
- **Severity:** Minor (terminology / clarity)
- **Existing:** 「2標本の尺度検定」
- **Suggested replacement:** 「独立2標本の散布の検定」
- **Rationale:** In Japanese, 「尺度」 can be read as a measurement scale (nominal/ordinal/interval), rather than the statistical scale/spread being compared here. 「散布」 matches the summary and makes the target of the test clearer to beginners.

### `test.grubbs-outlier`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the single-outlier scope and normal-population assumption, type-10 endpoint selection, one-/two-sided p-value behavior, minimum finite sample size, and cautions against automatic deletion or repeated unadjusted testing. No correction proposed.

### `test.normality-distribution`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly preserves the Lilliefors-versus-ordinary-KS distinction, the different calibration methods, sample-size limits, NaN/infinity handling, and the point that model assumptions often concern conditional errors or residuals rather than the raw response.

**Finding 1**
- **Field:** `interpretation[2]`
- **Severity:** Minor (terminology / readability)
- **Existing:** 「Pearsonの度数化カイ二乗検定はPを報告します。」
- **Suggested replacement:** 「Pearsonの区間分割カイ二乗検定はPを報告します。」
- **Rationale:** 「度数化」は一般的な統計用語として意味が取りにくく、何を区分する検定なのかが不明瞭です。連続量を区間に分けて度数を比較する検定であることが分かる「区間分割」の方が初学者に明確です。

### `test.distribution-equality`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the one-/two-sample distinction, continuous fully specified null-CDF requirement, tie handling, D/D+/D− interpretation, and the implementation's exact-computation thresholds and work-limit caution. No correction proposed.

### `test.proportion.one`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly preserves the binomial model, the Clopper–Pearson and Wilson interval distinctions, the Yates correction default, null-probability boundaries, and the small-expected-count caution.

**Finding 1**
- **Field:** `interpretation[1]`
- **Severity:** Major (ambiguity in exact two-sided p-value definition)
- **Existing:** 「両側p値は、観測結果以下に起こりやすい結果の確率を加えます。単純に小さい方の片側確率を2倍したものではありません。」
- **Suggested replacement:** 「両側p値は、帰無仮説のもとで観測結果と同程度以下の確率しか持たない結果について、その確率を合計します。単純に小さい方の片側確率を2倍したものではありません。」
- **Rationale:** The current phrase 「観測結果以下に起こりやすい」 can be read as outcomes less likely than the observed outcome, rather than outcomes whose null-model probability is no greater than the observed outcome's probability. That distinction defines the exact two-sided binomial p-value and should be explicit.

### `test.proportion.independent`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the multi-group omnibus versus pairwise distinction, reference-proportion behavior, degrees of freedom, continuity-correction scope, sparse-table warning, and multiplicity adjustment. No correction proposed.

### `test.proportion.paired`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinctions among McNemar/Bowker symmetry, Stuart–Maxwell marginal homogeneity and Cochran's Q; it also correctly states the stronger symmetry null, category alignment requirements, and whole-block exclusion for missing Cochran responses. No correction proposed.

### `test.proportion.trend`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly preserves the prespecified score/order requirement, the one-degree-of-freedom linear-trend target, the nonnegative statistic's inability to indicate direction, and the unusual missing-score behavior in which counts still contribute to pooled quantities. No correction proposed.

### `test.poisson.rate`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the one-/two-rate estimands, exposure denominators, Garwood and transformed Clopper–Pearson intervals, input-order dependence, and the zero-count edge case.

**Finding 1**
- **Field:** `interpretation[2]`
- **Severity:** Major (ambiguity in exact two-sided p-value definition)
- **Existing:** 「両側p値は確率順序を使い、観測カウントと同程度以下に起こりやすい結果の確率を加えます。小さい方の片側確率を単純に2倍するものではありません。」
- **Suggested replacement:** 「両側p値は確率順序に基づき、帰無仮説のもとで観測カウントと同程度以下の確率しか持たない結果について、その確率を合計します。小さい方の片側確率を単純に2倍するものではありません。」
- **Rationale:** As in the exact binomial description, 「同程度以下に起こりやすい」 can be read as “less likely than the observed count” rather than “having null probability no greater than the probability of the observed count.” This is the defining probability-ordering rule and should be stated unambiguously.

### `test.multiple-comparison`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation accurately distinguishes family-wise error-rate control from false-discovery-rate control, preserves the need to define the comparison family in advance, and states the `pAdjust` and Hommel input constraints correctly. No correction proposed.

### `test.posthoc.all-pairs`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the pooled- versus unequal-variance procedure distinctions, method-specific standard errors/degrees of freedom, all-pairs family, and Scheffé's broader simultaneous-contrast scope. No correction proposed.

### `test.posthoc.many-to-one`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly preserves the first-level control convention, pooled-variance assumption, family-wise error control, treatment-minus-control contrast direction, and the distinct two-sided p-value constructions of `dunnettTest` and `glhtDunnett`. The repeated source statement in the assumptions is also repeated faithfully; it is not a translation defect.

### `test.multiple-comparison-adjustment`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation accurately distinguishes family-wise error from FDR, preserves the dependence qualifications for BH/BY, and correctly explains how NaN values and an explicitly larger `n` affect the adjustment family. No correction proposed.

### `test.equivalence`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly distinguishes equivalence from minimal-effect testing and non-inferiority, preserves the direction of the combined p-value for EQU versus MET, and accurately lists the supported functions and designs.

**Finding 1**
- **Field:** `interpretation[1]`
- **Severity:** Minor (terminology / readability)
- **Existing:** 「双対信頼区間の信頼水準は1−2αです。」
- **Suggested replacement:** 「TOSTに対応する信頼区間の信頼水準は1−2αです。」
- **Rationale:** 「双対信頼区間」は日本語の初学者向け統計用語として一般的でなく、意味を取りにくい表現です。「TOSTに対応する信頼区間」とすれば、直前のTOST手順との関係が明確になります。

### `test.equivalence.mean`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation accurately preserves the two-bound TOST logic, the 90% interval at alpha 0.05, the distinction between equivalence and MET, design-specific function support, and the specialized options and edge cases.

**Finding 1**
- **Fields:** `interpretation[1]`, `cautions[1]`
- **Severity:** Minor (recurring terminology / readability)
- **Existing phrase:** 「双対信頼区間」
- **Suggested replacement:** 「TOSTに対応する信頼区間」
- **Rationale:** The same uncommon expression appears here as in `test.equivalence`. Using 「TOSTに対応する信頼区間」 consistently will make the 1−2α interval easier for beginners to understand and keep terminology consistent across the guide.

### `test.equivalence.rank`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the rank-based location/centre-of-symmetry estimands, Hodges–Lehmann versus pseudomedian definitions, effect-size transformations, Pratt zero handling, and the distinction between EQU and MET.

**Finding 1**
- **Field:** `interpretation[2]`
- **Severity:** Minor (recurring terminology / readability)
- **Existing:** 「α=0.05では双対区間は90%で、マージン内に入る必要があります。」
- **Suggested replacement:** 「α=0.05ではTOSTに対応する区間は90%であり、その区間全体が同等性マージン内に入る必要があります。」
- **Rationale:** 「双対区間」は同等性検定の初学者向け説明として意味が取りにくく、前項で確認した「双対信頼区間」と同じ用語上の問題があります。区間全体がマージン内に入る条件も明示します。

### `test.equivalence.proportion`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly preserves the absolute risk-difference estimand, both boundary null hypotheses, the larger-of-two-p-values rule, the strict independence requirement, and the method-specific variance distinctions.

**Finding 1**
- **Field:** `interpretation[2]`
- **Severity:** Minor (recurring terminology / readability)
- **Existing:** 「返される区間はp1−p2に対する双対1−2α信頼区間です。」
- **Suggested replacement:** 「返される区間はp1−p2に対するTOSTに対応する信頼区間で、信頼水準は1−2αです。」
- **Rationale:** 「双対信頼区間」という表現がこの項目にも現れています。前の同等性項目と同じ表現に統一し、信頼水準と区間の意味を自然な日本語で明確にします。

### `test.sphericity`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly preserves the conventional `X: "~1"` requirement, the distinction between sphericity and compound symmetry, the trivial two-condition case, and the fact that this function does not return epsilon corrections.

**Finding 1**
- **Field:** `whenToUse[2]`
- **Severity:** Minor (untranslated terminology / beginner clarity)
- **Existing:** 「より複雑な被験者内デザインでは、M、X、idataを使って検定対象空間とnuisance空間を明示します。」
- **Suggested replacement:** 「より複雑な被験者内デザインでは、M、X、idataを使って検定対象空間と、それ以外の調整対象空間を明示します。」
- **Rationale:** The English term “nuisance space” is left untranslated in an otherwise Japanese beginner explanation. The proposed wording conveys its role without introducing an unexplained English term.

### `effect.standardized`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly distinguishes standardized mean differences, ANOVA variance-proportion measures and categorical effect sizes, and preserves the warning that they are not automatically comparable.

**Finding 1**
- **Field:** `cautions[0]`
- **Severity:** Minor (terminology / clarity)
- **Existing:** 「ANOVA効果量が偏、非偏、一般化のどれかを必ず示してください。」
- **Suggested replacement:** 「ANOVA効果量が偏効果量、非偏効果量、一般化効果量のいずれに当たるかを必ず示してください。」
- **Rationale:** 「偏、非偏、一般化」だけでは、何が偏っている／一般化されているのかが不明確です。「効果量」を補って区別を明示すると、partial/non-partial/generalized の意味が伝わりやすくなります。

### `effect.standardized.mean`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the different denominators for independent and paired designs, the `pooledSd: false` formula, the Hedges correction, the noncentral-t interval, and the sample-size/missing-pair requirements. No correction proposed.

### `effect.standardized.anova`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the distinctions among eta, omega and epsilon squared; the one-term non-partial override; generalized eta-squared availability; repeated-measures error strata; and the one-sided default confidence interval.

**Finding 1**
- **Field:** `whenToUse[0]`
- **Severity:** Minor (terminology / consistency)
- **Existing:** 「問いと報告規約に合うよう、偏または非偏の形式を選びます。」
- **Suggested replacement:** 「問いと報告規約に合うよう、偏効果量または非偏効果量を選びます。」
- **Rationale:** 「偏／非偏」だけでは何の性質を指すかが省略され、初学者には不明瞭です。前項のANOVA効果量の説明と同じく「効果量」を補うと、partial/non-partial の区別が明確になります。

### `effect.standardized.proportion`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinct targets of Cohen's h, w1 and w2, the probability-normalization requirements, the zero-probability edge cases, and the fact that these measures do not provide inferential intervals or p-values. No correction proposed.

### `effect.odds-risk-rate`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly preserves the risk-difference, risk-ratio and odds-ratio estimands, the 2×2 table orientation, the case-control limitation, and the method-specific interval and p-value behavior.

**Finding 1**
- **Field:** `whenToUse[1]`
- **Severity:** Minor (terminology / naturalness)
- **Existing:** 「独立2群の比率差にはbinomDiffCI、比率比にはbinomRatioCIを使います。」
- **Suggested replacement:** 「独立2群の比率差にはbinomDiffCI、2群の比率の比（リスク比）にはbinomRatioCIを使います。」
- **Rationale:** 「比率比」は日本語として不自然で、何の比かが伝わりにくい表現です。「2群の比率の比（リスク比）」とすると関数が返す対象量が明確になります。

### `diagnostic.test-accuracy`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the 2×2 table orientation, conditional meanings of sensitivity/specificity and predictive values, prevalence dependence, Youden/NND caveats, method-specific interval limitations, and zero-cell behavior. No correction proposed.

### `diagnostic.time-dependent`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the cumulative/dynamic case-control definitions, the different competing-risk control definitions for AUC1/AUC2, censoring-weight assumptions, iid requirements, output-scale distinctions, and status-coding details. No correction proposed.

### `model.linear.regression`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the conditional-mean interpretation, coefficient meanings under factor contrasts, intercept interpretation, interaction cautions, and the limited meaning of the `weights` option. No correction proposed.

### `model.anova`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction among one-way, factorial ANOVA and ANCOVA, the Type I/II/III sums-of-squares differences, contrast-coding dependence, Error() strata, and the one-way helper's Welch default. No correction proposed.

### `model.repeated-anova`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves within-/between-subject and interaction terms, the sphericity requirement and corrections, factor-level ordering, and the duplicate/missing subject-condition handling of `aovEz`. The repeated default-settings statement mirrors the English source and is not a translation defect.

### `model.emmeans`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the reference-grid and weighting concepts, contrast direction, response-scale transformation, interaction cautions, and latent-scale default for ordinal models.

**Finding 1**
- **Field:** `interpretation[3]`
- **Severity:** Minor (terminology / ambiguity)
- **Existing:** 「pairwise ~ Aのような両側式は、平均値と対比をまとめて返します。」
- **Suggested replacement:** 「pairwise ~ Aのような両辺形式の式は、平均値とその対比をまとめて返します。」
- **Rationale:** “Two-sided formula” means a formula with a left-hand and right-hand side, not a two-sided hypothesis test. 「両側式」 can be confused with a two-sided test; 「両辺形式の式」 makes the formula structure clear.

### `model.generalized-linear`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the response-family examples, link-scale versus response-scale interpretation, Gaussian/identity defaults, independence and overdispersion cautions, and the distinction between quasi-likelihood mean-variance models and full likelihood models. No correction proposed.

### `model.logistic`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves factor-response event coding, binomial link options, log-odds and conditional odds-ratio interpretation, separation cautions, and the distinction between odds ratios and risk ratios. No correction proposed.

### `model.poisson`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the Poisson mean-variance assumption, offset interpretation, log-link coefficient interpretation, prior-weight and missing-row behavior, and the distinctions among quasi-Poisson, negative-binomial and dependence-aware alternatives. No correction proposed.

### `model.quasi-poisson`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the mean-model equivalence to Poisson, the role of the dispersion parameter, the log-link interpretation, and the lack of a full likelihood/AIC.

**Finding 1**
- **Field:** `whenToUse[1]`
- **Severity:** Minor (readability)
- **Existing:** 「完全な尤度は不要で、標準誤差を頑健に拡大するだけで十分な場合に使います。」
- **Suggested replacement:** 「完全な尤度は不要で、過分散に応じて標準誤差を調整すれば十分な場合に使います。」
- **Rationale:** 「頑健に拡大する」は日本語として不自然で、何に対して頑健なのかも曖昧です。準Poissonの役割である、過分散を反映した標準誤差の調整を直接述べる方が明確です。

### `model.gamma`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly preserves the strictly positive continuous outcome requirement, Gamma mean-variance relationship, inverse-link default, explicit log-link choice for multiplicative effects, and the distinction from a log-normal model. No correction proposed.

### `model.negative-binomial`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the negative-binomial variance parameterization, theta's role, the Poisson limiting case, the dedicated `glmNb` estimation behavior, and the distinction between theta handling in `glm` and `glmNb`. No correction proposed.

### `model.ordinal`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly preserves ordered-factor requirements, the proportional-odds assumption, the positive-coefficient direction under the stated cumulative-logit parameterization, and the different minimum-level requirements of `clm` and `polr`. No correction proposed.

### `model.mixed.linear`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the fixed/random-effect distinction, nested and crossed grouping structures, REML versus ML use, singular-fit interpretation, and the absence of default p-values in the `lmer` coefficient summary. No correction proposed.

### `model.mixed.generalized`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves conditional versus population-average effects, the Laplace/adaptive quadrature distinction and its implementation limits, unsupported families, and the absence of p-values in the `glmer` coefficient summary.

**Finding 1**
- **Field:** `summary`
- **Severity:** Minor (readability / terminology)
- **Existing:** 「一般化応答分布とリンクにランダム効果を組み合わせ、クラスター化または反復された非Gaussianアウトカムをモデル化します。」
- **Suggested replacement:** 「一般化線形モデルの応答分布とリンク関数にランダム効果を組み合わせ、クラスター化または反復測定された正規分布以外のアウトカムをモデル化します。」
- **Rationale:** 「一般化応答分布」は日本語として不自然で、GLMの応答分布を指すことが分かりにくくなっています。また「反復されたアウトカム」より「反復測定されたアウトカム」の方が統計デザインを明確に表します。

### `model.mixed.ordinal`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the proportional-odds assumption, threshold-structure distinction, random-effect prediction modes, quadrature restrictions, Hessian diagnostics, and nested-model comparison requirements.

**Finding 1**
- **Field:** `cautions[2]`
- **Severity:** Minor (terminology / potential ambiguity)
- **Existing:** 「ランダム効果0での母集団予測は、ランダム効果分布で平均化した周辺確率ではありません。」
- **Suggested replacement:** 「ランダム効果を0に固定した予測は、ランダム効果の分布について平均化した周辺確率ではありません。」
- **Rationale:** 「母集団予測」は母集団平均効果や周辺予測と誤解される可能性があります。実際の計算内容である「ランダム効果を0に固定した予測」と直接表現すると、条件付き予測と周辺確率の違いが明確になります。

### `model.gee`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly distinguishes population-average GEE effects from subject-specific mixed-model effects, preserves the working-correlation versus estimand distinction, and states the large-cluster requirement and current implementation limits. No correction proposed.

### `model.weighted-glm`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the simple `ids = ~1` design limitation, strictly positive finite weights, HC0 sandwich scaling by n/(n−1), t reference degrees of freedom, supported family restrictions, and the distinction from complex-survey analysis. No correction proposed.

### `model.multinomial`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves nominal-versus-ordinal choice, reference-category coding, baseline-category logit interpretation, rare-category/separation cautions, decay-penalty caveat, and the unsupported `offset()` term. No correction proposed.

### `model.beta`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the strict (0,1) response requirement, mean/precision submodel distinctions, link defaults, estimation-method reporting, and the unsupported offset/constant-response limitations. No correction proposed.

### `model.tobit`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction between censoring and truncation, latent-response interpretation, density versus tail-probability likelihood contributions, default censoring limits and error distribution, and the unsupported offset behavior. No correction proposed.

### `model.quantile`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation correctly distinguishes conditional quantiles from the conditional mean, preserves the tau range and 0.5 median default, and explains coefficient interpretation across different quantiles. No correction proposed.

### `model.robust`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction between vertical outliers and high leverage, M versus MM estimation, the psi-function restrictions, the robust starting fit, and the limitations of robust regression. No correction proposed.

### `model.nonlinear`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the initial-value and identifiability requirements, the observation-count condition, algorithm and bound restrictions, local-curvature interpretation of uncertainty, and the input-weight/non-finite-value behavior. No correction proposed.

### `model.penalized`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves lasso/ridge/elastic-net distinctions, lambdaMin/lambda1se meanings, multinomial grouped versus ungrouped penalties, fold leakage cautions, implementation-versus-contract discrepancies, and the lack of ordinary standard errors/p-values for penalized coefficients. No correction proposed.

### `model.loglinear`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation correctly preserves structural versus sampling zeros, the hierarchical margin notation, the conditional-independence interpretation, degrees-of-freedom differences, convergence settings, and the role of saturated-model comparisons.

**Finding 1**
- **Field:** `cautions[5]`
- **Severity:** Major (mistranslation of a technical constraint)
- **Existing:** 「適合セルが0なら、返される対数線形パラメータ配列の合計はNaNになります。」
- **Suggested replacement:** 「適合セルが0の場合、ゼロ和制約の対数線形パラメータ配列はNaNになります。」
- **Rationale:** “Zero-sum log-linear parameter arrays” refers to parameter arrays subject to a sum-to-zero constraint, not to the sum of the arrays becoming NaN. The current Japanese reverses the technical meaning of the statement.

### `model.paired-comparison`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the win/loss-only interface, latent relative-ability interpretation, reference-ability constraint, logit odds-ratio meaning, and the use of random-player effects for repeated contests. No correction proposed.

### `model.maximum-likelihood`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the negative-log-likelihood optimization target, identifiability and Hessian caveats, BFGS/L-BFGS-B switch, fixed-parameter behavior, and the distinction between profile-likelihood and Wald intervals. No correction proposed.

### `model.free1way`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the common latent-distribution shift assumption, exact-permutation restrictions, logit special-case equivalence to Wilcoxon/Kruskal–Wallis, Monte Carlo random-stream caveat, and the MPL_Jeffreys Wald-only limitation. No correction proposed.

### `model.projection-pursuit`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the sum-of-smooth-ridge-functions model, the data-driven projection interpretation, held-out prediction recommendation, and the implementation-specific difference from R.

**Finding 1**
- **Field:** `whenToUse[0]`
- **Severity:** Minor (terminology / consistency)
- **Existing:** 「非線形構造が少数のridge関数で表せる可能性がある、多変量の量的説明変数に使います。」
- **Suggested replacement:** 「非線形構造が少数のリッジ関数で表せる可能性がある、多変量の量的説明変数に使います。」
- **Rationale:** The technical term is left in English while the surrounding text is Japanese. 「リッジ関数」 is the natural Japanese transliteration and improves consistency.

### `model.resistant-line`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the median-based construction, robust descriptive rather than inferential role, resistance limitations, extrapolation caution, and the special behavior when `y` is omitted. No correction proposed.

### `model.medpolish`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the additive row/column decomposition, the descriptive rather than inferential status, the relative convergence tolerance and iteration limit, and missing/infinite-cell behavior. No correction proposed.

### `test.survival.log_rank`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the rho=0 ordinary log-rank case, the weighting by pooled Kaplan–Meier survival just before event times, and the sensitivity/crossing-curve cautions. No correction proposed.

### `model.survival.cox`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the proportional-hazards and non-informative-censoring assumptions, Efron/timefix defaults, conditional hazard-ratio interpretation, robust-versus-model-based standard-error fields, cause-specific hazard distinction, and survfit limitations. No correction proposed.

### `model.survival.time-dependent`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the start/stop risk-set boundary, the distinction between time-dependent covariates and time-varying coefficients, the `tmerge` update rules, and the immortal-time/look-ahead bias caution.

**Finding 1**
- **Field:** `whenToUse[0]`
- **Severity:** Minor (technical terminology)
- **Existing:** 「対象の共変量値が時間とともに変わる場合、遅延登録や複数区間を表す必要がある場合は計数過程データを使います。」
- **Suggested replacement:** 「対象の共変量値が時間とともに変わる場合、遅延参入や複数区間を表す必要がある場合は計数過程データを使います。」
- **Rationale:** In survival analysis, “delayed entry” refers to delayed entry into the risk set, not registration. 「遅延登録」 is misleading; 「遅延参入」 is the appropriate technical expression.

### `model.survival.frailty`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the conditional-versus-population-average distinction, Gaussian random-effects assumption, sparse versus exact Laplace approximation, monotone partial-likelihood warning, and the distinction from cluster-robust `coxph`. No correction proposed.

### `model.survival.competing`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction between cumulative incidence and cause-specific hazard, Fine–Gray subdistribution-hazard interpretation, censoring-weight and `cengroup` behavior, `cuminc` group/strata behavior, and the `crr` convergence warning. No correction proposed.

### `test.survival.gray`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves Gray's cumulative-incidence target, the rho weighting's effect on the test but not the curves, the Aalen–Johansen estimator and tie-time variance correction, and the group/strata behavior. No correction proposed.

### `model.survival.parametric`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the AFT time-ratio interpretation, supported censoring types and unsupported counting-process data, default Weibull/right-censoring settings, t-distribution degrees of freedom, and fixed-scale/strata constraint. No correction proposed.

### `model.survival.rmst`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the RMST area-under-the-curve definition, restricted mean time lost, tau-dependent estimand, two-arm coding requirement, and covariate-adjusted estimation method.

**Finding 1**
- **Field:** `assumptions[0]`
- **Severity:** Minor (readability)
- **Existing:** 「時間範囲τは、両群が支持する追跡範囲内にある必要があります。」
- **Suggested replacement:** 「時間範囲τは、両群で観察された追跡期間の共通範囲内にある必要があります。」
- **Rationale:** 「両群が支持する追跡範囲」は英語の直訳調で、何をもって支持されるのかが曖昧です。両群で観察された追跡期間の共通範囲と表現すると、tauの制約が具体的になります。

### `test.survival.ph`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the scaled Schoenfeld residual diagnostic, term/global test interpretation, default Kaplan–Meier time transform and grouped-term behavior, and the requirement that the fitted Cox result retain processed rows and events. No correction proposed.

### `meta.effect-size`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the study-level nature of yi/vi, log-scale versus original-scale measures, Hedges' g and unpooled MD variance, the full runtime-supported measure list, continuity-correction options, and the edge cases for drop00 and ZCOR. No correction proposed.

### `meta.random_effects`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the common-effect versus random-effects distinction, REML default, z-test/95% interval defaults, zero within-study variance restriction, and confidence- versus prediction-interval interpretation.

**Finding 1**
- **Field:** `title`
- **Severity:** Minor (terminology / naturalness)
- **Existing:** 「固定／等効果メタ分析とランダム効果メタ分析」
- **Suggested replacement:** 「固定効果（等効果）メタ分析とランダム効果メタ分析」
- **Rationale:** 「固定／等効果」は2つの別概念を並べたように読めますが、ここでは固定効果モデルを等効果モデルとして説明しています。括弧で関係を示す方が日本語として自然で、初学者にも誤解がありません。

### `meta.moderator`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the study-level (not participant-level) nature of moderator associations, the ecological-fallacy caution, the parent-model tau-squared inheritance, and the subgroup Q.b/Q.w/tauCommon distinctions. No correction proposed.

### `meta.multilevel`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the within-/between-study variance distinction, the sampling-covariance caveat, and the need to model both random-effects and sampling-error dependence when appropriate.

**Finding 1**
- **Field:** `alternatives[1]`
- **Severity:** Major (unsupported restriction added)
- **Existing:** 「依存する効果量に対する推測で共分散が正確には分からない場合は頑健分散推定を使います。」
- **Suggested replacement:** 「依存する効果量に対する推測には頑健分散推定を使います。」
- **Rationale:** The English source recommends robust variance estimation for inference with dependent effect sizes. The Japanese translation adds a condition that the covariance is not known precisely, which is not present in the source and unnecessarily narrows the recommendation.

### `meta.multivariate`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction between sampling-error covariance and true-effect covariance, the role of `vcalc`, the positive-definiteness check, and the appropriate use of robust variance estimation when the dependence covariance is not known precisely.

### `meta.network`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves connectedness, transitivity and consistency as distinct concepts; the runtime tau-squared default behavior; multi-arm correlated contrasts; the limits of `netcomb`/`discomb`; and the distinction between relative and absolute treatment effects. No correction proposed.

### `meta.sparse`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves common-effect versus random-effects distinctions, Peto's limitations, the runtime defaults and stale-contract discrepancies, drop00 behavior, the difference between raw-count GLMM likelihood and auxiliary yi/vi corrections, and the btt indexing caveat. No correction proposed.

### `meta.publication-bias`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction between funnel asymmetry and publication bias, the low power of tests with few studies, trim-and-fill assumptions and L0/REML defaults, and the binary-outcome method caveat. No correction proposed.

### `meta.influence`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves leave-one-out and cumulative-analysis interpretations, the Baujat coordinate meaning, the default common-effect model and explicit random-effects option, and the handling of studies without usable weight. No correction proposed.

### `meta.heterogeneity`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves Q, tau-squared and I-squared as distinct heterogeneity summaries, the new-study prediction-interval interpretation, and the distinction between heterogeneity-summary intervals and a prediction interval. No correction proposed.

### `meta.robust`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the cluster-label alignment requirement, CR1 n/(n−p) adjustment, CR2/Satterthwaite/HTZ alternatives, the fact that robust inference leaves coefficients unchanged, and the distinction from random-effects variance modelling. No correction proposed.

### `agreement.bland-altman`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves paired-difference direction, the assumptions behind the usual limits of agreement, the distinction between average bias and individual agreement, and the interval limitations of the regression and repeated-measures variants. No correction proposed.

### `agreement.categorical`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinctions among Cohen's kappa, Fleiss' kappa, weighted kappa and Kendall's W; the exact Conger option; the category-order sorting caveat; and the default-off tie correction for Kendall's W. No correction proposed.

### `agreement.reliability`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction between consistency and absolute agreement, one-way/two-way and fixed/random rater models, single versus average ratings, and the different missing-data and ICC2k interval behavior of the `irr`-style and `psych`-style implementations. No correction proposed.

### `agreement.internal-consistency`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves alpha versus omega model dependence, omega total versus hierarchical interpretation, the default factor extraction/rotation options, and the distinct missing-data and constant-item handling. No correction proposed.

### `agreement.method-comparison`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the error-in-both-methods premise, the Deming error-ratio orientation, Passing–Bablok and weighted-Deming defaults, bias interpretation, bootstrap settings, and missing-pair behavior. No correction proposed.

### `diagnostic.roc`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the AUC probability interpretation, partial-AUC specificity axis and McClish correction, automatic marker-direction caveat, DeLong/bootstrap requirements, paired/unpaired comparison choice, and the distinction between discrimination and calibration/predictive values. No correction proposed.

### `causal.matching`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the supplied-score (not estimated propensity-score) requirement, without-replacement matching, ATT/ATC/ATE distinctions, post-match balance assessment, and the limitation that matching cannot remove unmeasured confounding. No correction proposed.

### `causal.weighting`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the target-population estimands, positivity/overlap requirement, method-specific balance approaches, post-weighting diagnostics, and the warning that good measured-covariate balance does not eliminate unmeasured confounding.

**Finding 1**
- **Field:** `assumptions[3]`
- **Severity:** Minor (terminology / naturalness)
- **Existing:** 「IPTは重みの傾斜」
- **Suggested replacement:** 「IPTは逆確率傾斜」
- **Rationale:** “IPT” is the inverse probability tilting method. 「重みの傾斜」 is an awkward literal rendering and does not identify the established method concept. 「逆確率傾斜」 is more precise and concise.

### `causal.mediation`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the ACME/ADE/total-effect definitions, the no-unmeasured-confounding and no-treatment-induced mediator–outcome confounding assumptions, the implementation's model restrictions, and the default simulation settings.

**Finding 1**
- **Fields:** `whenToUse[1]`, `interpretation[2]`
- **Severity:** Minor (terminology / consistency)
- **Existing:** 「準Bayes」
- **Suggested replacement:** 「準ベイズ」
- **Rationale:** The established Japanese rendering of “quasi-Bayesian” is 「準ベイズ」. The current mixed-script spelling is understandable but inconsistent with the otherwise Japanese prose.

### `model.interaction-probing`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the conditional-slope formula, lm/Gaussian-glm versus binomial-glm reference distributions, Johnson–Neyman t-boundary behavior, exact-data-row-order requirement, and the caution that conditional significance is not automatically causal. No correction proposed.

### `multivariate.pca`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves covariance- versus correlation-based PCA, the divisor-n default, orthogonal versus oblique rotation, arbitrary component signs, the behavior of supplied `covmat`, and the distinction from common-factor analysis. No correction proposed.

### `multivariate.distance`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves that the function returns squared distance only, the distinction between known and sample-estimated center/covariance for chi-square calibration, the covariance-order requirement, and the need for externally supplied robust estimates. No correction proposed.

### `multivariate.cluster`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinction between hierarchical/k-means/one-dimensional ckmeans methods, Ward.D2 versus the ward alias, initialization and scale sensitivity, BIC's heuristic role, and the limits of silhouette as an internal criterion. No correction proposed.

### `multivariate.mds`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the Euclidean/non-Euclidean distinction, Cailliez correction, non-metric Stress-1 and Sammon weighting, arbitrary map orientation, method-specific input restrictions, and the warning that MDS is not clustering. No correction proposed.

### `multivariate.factor-analysis`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the common-factor versus PCA distinction, uniqueness constraints, model-fit test requirements for covariance-matrix input, rotation behavior, factor-score methods, and the warning that factor labels are interpretations rather than observed variables. No correction proposed.

### `multivariate.lda`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the common within-class covariance assumption, discriminant-direction limit, prior-probability effects, leave-one-out behavior (no reusable model), missing/newdata behavior, and the caution about interpreting posterior probabilities as population risks. No correction proposed.

### `multivariate.bayes-classifier`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the conditional-independence assumption, class-specific normal/categorical likelihoods, Laplace smoothing limits, missing/unseen-level prediction behavior, runtime/API `naAction` discrepancy, and prior-probability calibration caution. No correction proposed.

### `multivariate.canonical`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the two-set linear-combination objective, the rank-based number of canonical pairs, arbitrary sign orientation, the centering default, and the distinction between descriptive association and causation. No correction proposed.

### `multivariate.manova`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the joint multivariate hypothesis, four alternative test statistics, Roy's upper-bound F approximation, sequential Type I term-order dependence, and the residual SSP full-rank requirement. No correction proposed.

### `control.shewhart`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves chart selection by data type, Phase-I baseline and rational-subgroup assumptions, three-sigma versus probability limits, the seven-point run rule, JIS-specific `medianChart` behavior, and the distinction between control and specification limits. No correction proposed.

### `control.cusum-ewma`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the CUSUM reference value and decision interval, EWMA lambda behavior, continuation with `newdata`, the distinction between smoothing and control-chart functions, and the limited interpretation and support of OC beta curves. No correction proposed.

### `control.multivariate`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves T2 versus T2.single data structures, the F versus Beta phase-I limits, phase-II prediction limits, covariance positive-definiteness requirements, and the limitation that a T² signal does not identify the responsible variable. No correction proposed.

### `control.count-overdispersion`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the one-sided overdispersion test, the binomial count/size versus Poisson count distinction, the theoretical variance formulas, the zero-variance edge case, and the documented runtime-versus-contract behavior. No correction proposed.

### `quality.pareto`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the frequency-versus-severity/cost distinction, cumulative contribution interpretation, handling of missing and zero frequencies, tie-order display behavior, and the fact that the chart does not identify causes. No correction proposed.

### `quality.process-capability`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the need for prior process stability, the distinction between Cp/Cpk/Cpm, one-sided capability behavior, normal-model expected fractions versus observed fractions, and the implementation's Xbar/Xbar.one-only support. No correction proposed.

### `test.z`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the genuinely known population-SD requirement, independent-sample design, difference direction, one-sided unbounded intervals, and the warning not to substitute an estimated sample SD for the known population SD. No correction proposed.

### `power.trial`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the distinction between participants, arm-specific sizes, pairs and events; the TrialSize group-1 output convention; the epiR calculation families; and the limitations around attrition, clustering, sequential designs and shared option defaults.

**Finding 1**
- **Field:** `alternatives`
- **Severity:** Major (omitted source item)
- **Existing:** 「サポートされる式に含まれないデザインには、デザイン固有のシミュレーションまたは専門的な計画方法を使います。」
- **Suggested replacement:** 「詳細な入力要件と解釈要件については、関連するデザイン固有の概念を参照してください。サポートされる式に含まれないデザインには、デザイン固有のシミュレーションまたは専門的な計画方法を使います。」
- **Rationale:** The English source has two alternatives. The Japanese array omits the first item about consulting the related design-specific concepts for detailed input and interpretation requirements. The replacement restores that guidance.

### `power.classical`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the method-specific effect-size scales, per-group versus total sample-size conventions, the free1way control-group sizing rule, the repeated-measures ANOVA default discrepancy, and the pwr2pTest/wpCorrelation implementation caveats. No correction proposed.

### `smoothing.loess-kernel`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the distinctions among LOESS, LOWESS, kernel smoothing and supsmu, the span/bandwidth trade-offs, boundary and sparse-region cautions, method-specific missing-data behavior, and the default settings. No correction proposed.

### `smoothing.spline-isotonic`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the smoothing-versus-exact-interpolation distinction, the natural spline endpoint and extrapolation behavior, and the warning that interpolation can retain measurement noise. No correction proposed.

### `timeseries.forecast`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves time-ordered validation, forecast-horizon and interval defaults, ETS/ARIMA/STL distinctions, raw-series forecast dispatch rules, future-regressor requirements, and the limitations of in-sample diagnostics and prediction intervals. No correction proposed.

### `timeseries.autocorrelation`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the CCF lag-pair convention, the joint white-noise null and fitdf adjustment, Box.test's defaults and degrees of freedom, and the default maximum-lag rules. No correction proposed.

### `timeseries.autoregressive`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the AR(p) lag interpretation, stationarity and residual assumptions, the fact that mean-centering does not detrend, AIC's candidate-order limitation, and the Burg-only use of `varMethod`. No correction proposed.

### `timeseries.decomposition`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the classical/STL/MSTL distinctions, complete-cycle requirements, robust STL behavior, the role of the remainder, and the limitation that interpolating missing values is not a missing-data model. No correction proposed.

### `timeseries.missing-data`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the frequency/two-period method switch, the robust MSTL-based seasonal adjustment, the distinction between observed and interpolated values, and the warning that deterministic interpolation does not resolve missing-data bias. No correction proposed.

### `timeseries.outlier-cleaning`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the zero-based flagged positions, seasonal-strength threshold and robust decomposition switch, the 3×IQR screening rule, the distinction between detection and cleaning, and the warning that automatic replacement can erase real events. No correction proposed.

### `test.dose-control.trend`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the zero-dose control and ordered-dose design, Williams' parametric isotonic-mean procedure, Shirley–Williams' rank-based step-down procedure, the 10-dose and sample-size constraints, and the runtime default-method discrepancy. No correction proposed.

### `timeseries.stationarity`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the opposite null hypotheses of ADF/PP versus KPSS, OCSB's seasonal-root scope, the ADF lag default, the KPSS critical-table p-value bound, and the need to report deterministic terms and lag selection. No correction proposed.

### `timeseries.cointegration`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the two-to-six-series implementation limit, first-series-on-others regression setup, demean/intercept default, Phillips–Ouliaris residual-based test, bounded p-value table range, and the warning that cointegration does not establish causality. No correction proposed.

### `timeseries.spectral`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the frequency-domain purpose, the cumulative-periodogram white-noise reference band, the distinction between that band and a confidence interval, and the `specPgram` detrending/demeaning and spans/kernel defaults. No correction proposed.

### `timeseries.nonlinearity`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the tested linear-lag null, Teraesvirta's second-/third-order lag products, White's randomized hidden-unit/PCA construction and defaults, and the need for a fixed seed for reproducibility. No correction proposed.

### `test.sequence-randomness`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves the two-category and minimum-length requirements, the conditional-random-order null, the expected run count, and the interpretation of too few versus too many runs.

**Finding 1**
- **Field:** `question`
- **Severity:** Major (mistranslation of the null pattern)
- **Existing:** 「2つのカテゴリは、検定のランダム性帰無仮説と整合するように交互に現れていますか。」
- **Suggested replacement:** 「2つのカテゴリの並び方は、観測度数を条件としたランダムな順序という帰無仮説と整合していますか。」
- **Rationale:** 「交互に現れる」は規則的なalternation（ラン数が多い状態）を連想させます。しかし、この検定の帰無仮説はカテゴリ度数を条件としたランダムな順序であり、交互出現そのものではありません。現行文は、少ないラン数によるクラスタリングも含む検定の目的を誤って狭めています。

### `test.posthoc.rank-all-pairs`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the independent-group scope, rank-based rather than median/mean estimand, the DSCF/Dunn/Conover/Nemenyi method-specific defaults, and the tie-correction warning for Nemenyi's default Tukey option. No correction proposed.

### `test.posthoc.blocked-all-pairs`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the complete unreplicated block design requirement, within-block ranking and dependence, treatment mean-rank comparison, and the different Conover/Nemenyi reference distributions and formulas. No correction proposed.

### `test.posthoc.pairwise-wilcox`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the independent/paired design distinction, Holm and automatic exactness defaults, tie/zero-triggered conditional permutation inference, continuity-correction behavior, and Pratt handling of zero differences. No correction proposed.

### `diagnostic.roc.multiclass`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the Hand–Till pairwise AUC averaging, equal pair weights, distinction from one-versus-rest and threshold-specific sensitivity/specificity, class/score-column alignment, and the fact that class-specific scores need not be probabilities. No correction proposed.

### `power.trial.precision.mean`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves precision-versus-power distinction, absolute versus relative error, the mean-specific finite-population formula, and the rounding behavior. No correction proposed.

### `power.trial.precision.proportion`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves prevalence-precision versus power, the apparent-versus-true prevalence distinction, the sensitivity/specificity requirements, and the finite-population correction.

**Finding 1**
- **Field:** `interpretation[2]`
- **Severity:** Major (mathematical mistranslation)
- **Existing:** 「必要標本サイズはYouden指数(se+sp−1)²の二乗で調整されます。」
- **Suggested replacement:** 「必要標本サイズはYouden指数の二乗（se+sp−1）²で調整されます。」
- **Rationale:** The current wording says “the square of the Youden index (which is already squared),” suggesting that the squared index is squared again. The English source specifies a single squared Youden index, ((se+sp-1)^2). The replacement makes the exponent unambiguous.

### `power.trial.survival`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves participants-versus-events distinctions, the Cox/Schoenfeld event-information convention, exponential two-arm group-2 sizing, null-side warnings for equivalence/NIS, and the implementation-specific powerCT pilot-data behavior. No correction proposed.

### `power.trial.paired-binary`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves discordant-pair dependence, Connor's approximation versus exact McNemar power, the pb+pc constraint and defaults, pair-count rather than individual-count output, and the bounded exact sample-size search. No correction proposed.

### `power.trial.phase2-sequential`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves Simon two-stage stopping, selection versus group-sequential design, information-fraction meaning for survival events, O'Brien–Fleming defaults, futility-boundary behavior, and exact search/tie-handling limitations. No correction proposed.

### `timeseries.forecast.intermittent`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the separate smoothing of positive demand sizes and inter-demand intervals, Croston/SBA/SBJ correction formulas, the average-rate (not event-timing) interpretation, and the implementation-specific last-observation convention. No correction proposed.

### `timeseries.forecast.evaluation`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves held-out/rolling-origin validation, the MAE/RMSE/MASE distinctions, paired-error Diebold–Mariano testing and horizon-aware variance, tsCV's one-step default, and the h>1 fallback behavior. No correction proposed.

### `meta.binary-comparison`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves RR/OR/RD estimands, Mantel–Haenszel and Peto scope, zero-cell continuity correction, random-effects prediction-interval interpretation, and measure-specific inclusion rules for zero/all-event studies. No correction proposed.

### `meta.continuous`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves MD/SMD/ROM distinctions, Hedges' g correction, log-ratio scale and positive-mean requirements, inverse-variance pooling, and the zero-SD/opposite-sign ROM exclusion behavior. No correction proposed.

### `meta.correlation`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves Fisher-z versus direct-COR scales, the n>3 versus n>1 requirements, back-transformation for interpretation, and the rejection of exact ±1 correlations under ZCOR. No correction proposed.

### `meta.incidence-rate`

**Status:** reviewed — findings.

All eight fields and all array elements were checked. The translation preserves IRR versus IRD, person-time denominators, Mantel–Haenszel versus inverse-variance pooling, and the distinction between the pooled comparison and study-level zero-event corrections.

**Finding 1**
- **Field:** `assumptions[3]`
- **Severity:** Minor (technical clarity)
- **Existing:** 「既定の0.5増分は、研究単位推定値と分散のゼロイベントに使われます。」
- **Suggested replacement:** 「研究単位の推定値と分散を計算する際、ゼロイベント研究には既定の0.5補正を適用します。」
- **Rationale:** The current phrase makes it unclear whether the 0.5 increment is applied to event counts, estimates or variances. The replacement makes clear that it is a study-level zero-event correction used in calculating estimates and variances, while the Mantel–Haenszel pooled comparison itself uses no increment.

### `meta.proportion`

**Status:** reviewed — no issue.

All eight fields and all array elements were checked. The translation preserves the single-arm scope, PLOGIT boundary correction, missing `nullEffect` default, inverse-variance implementation versus the separate GLMM function, and the distinction from comparative treatment effects. No correction proposed.


## Final 12 concepts completed in this review

### `multivariate.correspondence`

**Status:** reviewed — no issue.

All eight fields and every array item were compared with English. The translation preserves the distinction between simple correspondence analysis and MCA, chi-square profile geometry, inertia, supplementary projections, complete-case handling, MCA variants and their non-comparable inertia definitions, category indexing, and the exploratory (non-hypothesis-testing) scope. No correction proposed.

### `timeseries.state-space`

**Status:** reviewed — findings.

All eight fields and every array item were checked. The translation correctly distinguishes filtered, smoothed and forecast states; preserves the local-level, local-linear-trend and BSM structures; and accurately states variance components, initialization/missing-data restrictions and forecast-variance interpretation.

**Finding 1**
- **Field:** `question`
- **Severity:** Minor (grammar / readability)
- **Existing:** 「観測系列を最もよく説明し、時間とともにどのように変化する潜在水準、トレンド、季節状態は何ですか。」
- **Suggested replacement:** 「観測系列を最もよく説明する潜在水準、トレンド、季節状態は何であり、それらは時間とともにどのように変化しますか。」
- **Rationale:** The existing sentence combines an embedded question with 「何ですか」 and is grammatically unnatural. The replacement preserves both parts of the English question.

### `meta.single-mean`

**Status:** reviewed — findings.

All eight fields and every array item were checked. The raw-mean/log-mean distinction, single-arm scope, zero-SD exclusion, and absence of a default null-effect test are preserved.

**Finding 1**
- **Field:** `question`
- **Severity:** Minor (readability / terminology)
- **Existing:** 「各研究が1群を報告する場合、研究全体の平均母平均は何ですか。」
- **Suggested replacement:** 「各研究が1群のデータを報告している場合、研究間で統合した母平均はどの程度ですか。」
- **Rationale:** 「平均母平均」は redundant and unnatural in Japanese. The proposed wording expresses the pooled population-mean estimand without suggesting an average of averages.

### `meta.single-incidence-rate`

**Status:** reviewed — no issue.

All eight fields and every array item were checked. The translation preserves the single-group incidence-rate estimand, person-time denominator, transformation options, transformation-specific zero-count correction, nullEffect default and distinction from comparative rate measures. 「人時間」 is retained consistently as the person-time unit. No correction proposed.

### `meta.sparse.single-proportion`

**Status:** reviewed — no issue.

All eight fields and every array item were checked. The translation preserves the random-intercept logistic GLMM, logit-scale variance, adaptive Gauss–Hermite quadrature default, back-transformation, heterogeneity outputs and distinction from inverse-variance methods. No correction proposed.

### `causal.mediation.product`

**Status:** reviewed — no issue.

All eight fields and every array item were checked. The translation preserves the a × b indirect-effect definition, Sobel versus Monte Carlo uncertainty procedures, coefficient requirements and formula, and the distinction from ACME/ADE causal mediation. The limitations concerning unmeasured confounding and causal interpretation are retained. No correction proposed.

### `causal.moderated-mediation`

**Status:** reviewed — no issue.

All eight fields and every array item were checked. The translation preserves the numeric moderator requirement, conditional ACME/ADE/total effects, default moderator and treatment values, moderated-mediation index convention, and distinction from simple-slopes/Johnson–Neyman interaction analysis. No correction proposed.

### `smoothing.isotonic`

**Status:** reviewed — no issue.

All eight fields and every array item were checked. The translation preserves the least-squares non-decreasing constraint, ordering and tied-x requirements, pool-adjacent-violators algorithm, and the distinction between imposing monotonicity and testing it. No correction proposed.

### `smoothing.running-median`

**Status:** reviewed — no issue.

All eight fields and every array item were checked. The translation preserves the distinction between moving median and Tukey smoothing, span and boundary behavior, the unusual +Big_alternate missing-value default, na.omit behavior, and the descriptive (non-inferential) scope. No correction proposed.

### `test.posthoc.rank-many-to-one`

**Status:** reviewed — findings.

All eight fields and every array item were checked. The translation preserves independent-group scope, the different control-selection rules for Steel/Conover versus Dunn, the rank procedures, simultaneous probability defaults and minimum-group restrictions.

**Finding 1**
- **Field:** `assumptions[3]`
- **Severity:** Minor (readability / terminology)
- **Existing:** 「SteelとConoverは群ラベルをソートし、最初の群を対照群とします。Dunnはg内の最初の出現を使います。Steelは処置対対照ペアごとに中間順位と同順位補正分散を使います。」
- **Suggested replacement:** 「SteelとConoverは群ラベルをソートし、その先頭の群を対照群とします。Dunnはgに最初に現れる群を対照群とします。Steelは処置群と対照群の各ペアについて別々に順位を付け、平均順位と同順位補正済み分散を使います。」
- **Rationale:** 「g内の最初の出現」 does not clearly identify the first-appearing group as the control. 「中間順位」 is also less familiar than 「平均順位」 for tied ranks. The replacement makes the control rule and midrank meaning explicit.

### `test.posthoc.blocked-many-to-one`

**Status:** reviewed — no issue.

All eight fields and every array item were checked. The translation preserves the complete-block requirement, first-treatment/first-column control, Friedman mean-rank contrast, simultaneous normal probability correlation, two-group special case and long-data uniqueness requirement. No correction proposed.

### `test.posthoc.pairwise-t`

**Status:** reviewed — findings.

All eight fields and every array item were checked. The translation preserves independent versus paired modes, pooled-SD restriction, Holm and two-sided defaults, matrix orientation, matched-position requirement and residual-degrees-of-freedom edge cases.

**Finding 1**
- **Field:** `summary`
- **Severity:** Minor (terminology / consistency)
- **Existing:** 「プールした独立群分散または対応ペアを使って、Holmその他のp値調整を伴うすべてのペアt検定を行います。」
- **Suggested replacement:** 「独立群では全群の標準偏差をプールし、対応群では対応ペアを用いて、Holm法などでp値を調整したすべてのペアt検定を行います。」
- **Rationale:** The English summary describes pooled independent-group variance, but the method contract and the other fields specify pooled standard deviation. The existing Japanese 「分散」 can be read as variance rather than standard deviation. The replacement aligns the summary with the method's stated pooled-SD behavior.
