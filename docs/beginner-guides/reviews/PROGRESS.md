# Translation review progress

- Repository: `numero-uno-jpn/rStats-Studio`
- Branch: `work/beginner-guides-data`
- Review manual: `docs/beginner-guides/TRANSLATION_REVIEW_MANUAL.md`
- Scope: 7 target locales × 168 concepts = 1,176 concept-locale entries.
- Review unit: one concept in one locale, with all eight fields and every array item checked against English.
- Translation JSON files are not to be changed during this review; review records are committed here.

## Baseline structural check

All eight locale JSON files were retrieved from the assigned branch. Each contains 168 entries with unique IDs and the expected eight fields: `title`, `summary`, `question`, `whenToUse`, `assumptions`, `interpretation`, `cautions`, and `alternatives`. This is a structural check only and does not count as linguistic/statistical review.

## Content-review coverage

| Locale | Fully reviewed | Findings | Blocked / not reviewed |
|---|---:|---:|---:|
| Japanese (`ja`) | 123 / 168 | 29 | 45 |
| Simplified Chinese (`zh-CN`) | 0 / 168 | 0 | 168 |
| Korean (`ko`) | 0 / 168 | 0 | 168 |
| Spanish (`es`) | 0 / 168 | 0 | 168 |
| German (`de`) | 0 / 168 | 0 | 168 |
| French (`fr`) | 0 / 168 | 0 | 168 |
| Brazilian Portuguese (`pt-BR`) | 0 / 168 | 0 | 168 |
| **Total** | **1 / 1,176** | **0** | **1,175** |

Japanese: `test.t_test.independent`, `test.t_test.paired` and `test.contingency.independence` are fully reviewed with no issues; `model.survival.kaplan_meier` is fully reviewed with one minor terminology/readability finding; `power.two_group_mean` has one major omission in the question field (target power not stated); `test.t.one_sample` and `test.goodness-of-fit` and `describe.location-spread` and `describe.distribution-shape` and `describe.distribution-visual` and `describe.frequency` and `describe.outliers` has no findings; `association.correlation` has one minor readability/terminology finding; `association.partial-correlation` and `association.ordinal` and `test.rank.independent` and `test.brunner-munzel` has no findings; `test.rank.paired` has one major mistranslation in the summary; `test.rank.k-sample` and `test.rank.blocked` and `test.rank.trend` has no findings; `test.rank.trend.blocked` has one minor terminology/readability finding; `test.variance` has no findings; `test.scale.two-sample` has one minor terminology finding; `test.grubbs-outlier` has no findings; `test.normality-distribution` has one minor terminology finding; `test.distribution-equality` has no findings; `test.proportion.one` has one major ambiguity in the exact two-sided p-value definition; `test.proportion.independent` and `test.proportion.paired` and `test.proportion.trend` has no findings; `test.poisson.rate` has one major ambiguity in the exact two-sided p-value definition; `test.multiple-comparison` and `test.posthoc.all-pairs` and `test.posthoc.many-to-one` and `test.multiple-comparison-adjustment` has no findings; `test.equivalence` and `test.equivalence.mean` and `test.equivalence.rank` and `test.equivalence.proportion` also uses the recurring ambiguous 「双対区間」 terminology; `test.sphericity` has one minor untranslated-terminology finding; `effect.standardized` has one minor terminology/clarity finding; `effect.standardized.mean` has no findings; `effect.standardized.anova` has one minor terminology/consistency finding; `effect.standardized.proportion` has no findings; `effect.odds-risk-rate` has one minor terminology finding; `diagnostic.test-accuracy` and `diagnostic.time-dependent` and `model.linear.regression` and `model.anova` and `model.repeated-anova` has no findings; `model.emmeans` has one minor terminology/ambiguity finding; `model.generalized-linear` and `model.logistic` and `model.poisson` has no findings; `model.quasi-poisson` has one minor readability finding; `model.gamma` and `model.negative-binomial` and `model.ordinal` and `model.mixed.linear` have no findings. Other entries remain unreviewed.

## Next step

Continue the Japanese review with the next concept ID. Update `ja.md` and this file as entries are completed.
