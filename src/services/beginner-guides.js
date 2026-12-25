// Which beginner guides (src/data/beginner-guides/, one text per statistical concept) belong to an analysis.
// `guideConceptsFor` returns concept ids, the one that fits the current settings first; the reader can switch
// to the others. An analysis without a fitting concept gets none: a guide to a similar method would mislead.

const nonparametric = ({ nonparametricGroupCount: groups, nonparametricTwoGroupTest: test, nonparametricPostHoc: postHoc }) => {
  const two = test === 'wilcoxon' ? ['test.rank.independent', 'test.brunner-munzel'] : ['test.brunner-munzel', 'test.rank.independent'];
  const many = ['test.rank.k-sample', ...(postHoc === 'none' ? [] : ['test.posthoc.rank-all-pairs'])];
  return groups > 2 ? many : two;
};

const TTEST = { independent: 'test.t_test.independent', paired: 'test.t_test.paired', oneSample: 'test.t.one_sample' };

const CONTINGENCY = {
  binomial: ['test.proportion.one'],
  'cochran-armitage': ['test.proportion.trend'],
  'linear-by-linear': [], // no guide covers this test
  mcnemar: ['test.proportion.paired'],
  'stuart-maxwell': ['test.proportion.paired'],
  kappa: ['agreement.categorical'],
  'kappa-equal': ['agreement.categorical'],
  'kappa-squared': ['agreement.categorical'],
  accuracy: ['diagnostic.test-accuracy'],
};

const GLM = {
  gaussian: ['model.generalized-linear'],
  binomial: ['model.logistic', 'model.generalized-linear'],
  quasibinomial: ['model.logistic', 'model.generalized-linear'],
  poisson: ['model.poisson', 'model.generalized-linear'],
  quasipoisson: ['model.quasi-poisson', 'model.generalized-linear'],
  Gamma: ['model.gamma', 'model.generalized-linear'],
  'negative.binomial': ['model.negative-binomial', 'model.generalized-linear'],
  'inverse.gaussian': ['model.generalized-linear'],
  quasi: ['model.generalized-linear'],
};

const MULTIVARIATE = {
  pca: ['multivariate.pca'],
  cluster: ['multivariate.cluster'],
  kmeans: ['multivariate.cluster'],
  mds: ['multivariate.mds'],
  ca: ['multivariate.correspondence'],
  mca: ['multivariate.correspondence'],
  cancor: ['multivariate.canonical'],
  lda: ['multivariate.lda'],
  manova: ['multivariate.manova'],
};

const QUALITY = {
  shewhart: ['control.shewhart', 'quality.process-capability'],
  cusum: ['control.cusum-ewma'],
  ewma: ['control.cusum-ewma'],
};

/** The analysis options the choices below read (`nonparametricGroupCount` comes with them, computed). */
export const GUIDE_SETTINGS = [
  'contingencyTest', 'frequencyTestLevel', 'glmFamily', 'metaInputMode', 'multivariateMethod', 'nonparametricPostHoc',
  'nonparametricTwoGroupTest', 'qualityChartType', 'regressionModelType', 'ttestMode',
];

/** The dedicated analyses: the concepts, or a function of the current settings that returns them. */
export const DEDICATED_GUIDES = {
  descriptives: ['describe.location-spread', 'describe.distribution-shape', 'describe.distribution-visual', 'describe.outliers', 'test.normality-distribution', 'test.grubbs-outlier'],
  frequencies: ({ frequencyTestLevel }) => (frequencyTestLevel ? ['test.proportion.one', 'describe.frequency'] : ['describe.frequency', 'test.proportion.one']),
  ttests: ({ ttestMode }) => [TTEST[ttestMode] ?? TTEST.independent],
  anova: ['model.anova', 'test.posthoc.all-pairs'],
  'summary-means': ({ typedGroupCount: groups }) => (groups > 2 ? ['model.anova', 'test.posthoc.all-pairs'] : [groups === 1 ? TTEST.oneSample : TTEST.independent]),
  nonparametric,
  contingency: ({ contingencyTest }) => CONTINGENCY[contingencyTest] ?? ['test.contingency.independence'],
  correlation: ['association.correlation'],
  'bland-altman': ['agreement.bland-altman'],
  regression: ({ regressionModelType }) => (regressionModelType === 'ordinal' ? ['model.ordinal'] : ['model.linear.regression', 'model.emmeans']),
  glm: ({ glmFamily }) => GLM[glmFamily] ?? ['model.generalized-linear'],
  meta: ({ metaInputMode }) => [metaInputMode === 'binary' ? 'meta.binary-comparison' : 'meta.continuous', 'meta.random_effects', 'meta.heterogeneity'],
  'meta-regression': ['meta.moderator'],
  'meta-subgroup': ['meta.moderator'],
  'publication-bias': ['meta.publication-bias'],
  'meta-influence': ['meta.influence'],
  'meta-cumulative': ['meta.influence'],
  'network-meta': ['meta.network'],
  stationarity: ['timeseries.stationarity'],
  decomposition: ['timeseries.decomposition'],
  'spectral-analysis': ['timeseries.spectral'],
  'forecast-comparison': ['timeseries.forecast.evaluation', 'timeseries.forecast', 'timeseries.forecast.intermittent'],
  tscv: ['timeseries.forecast.evaluation', 'timeseries.forecast'],
  arima: ['timeseries.forecast'],
  ets: ['timeseries.forecast'],
  survival: ['model.survival.kaplan_meier', 'test.survival.log_rank'],
  coxph: ['model.survival.cox', 'test.survival.ph'],
  did: ['model.linear.regression'],
  propensity: ({ psMethod }) => (psMethod === 'weight' ? ['causal.weighting', 'causal.matching'] : ['causal.matching', 'causal.weighting']),
  cuminc: ['model.survival.competing', 'test.survival.gray'],
  multivariate: ({ multivariateMethod }) => MULTIVARIATE[multivariateMethod] ?? [],
  'quality-control': ({ qualityChartType }) => QUALITY[qualityChartType] ?? [],
};

// Overviews of a family: a function's more specific concept comes before them.
const OVERVIEWS = ['effect.standardized', 'meta.random_effects', 'power.classical', 'power.trial', 'test.equivalence', 'test.multiple-comparison'];
const specificFirst = (ids) => [...ids.filter((id) => !OVERVIEWS.includes(id)), ...ids.filter((id) => OVERVIEWS.includes(id))];

// The generated forms whose current form (overload) or values say which of the function's concepts applies.
const GENERATED_CHOICES = {
  tTest: ({ overloadId, values }) => (overloadId === 'sig-01' ? (values?.y ? TTEST.paired : TTEST.oneSample) : TTEST.independent),
  wilcoxTest: ({ overloadId }) => (overloadId === 'sig-01' ? 'test.rank.paired' : 'test.rank.independent'),
  ksTest: () => 'test.distribution-equality', // the form compares two groups
  gTest: ({ overloadId }) => (overloadId === 'table' ? 'test.contingency.independence' : 'test.goodness-of-fit'),
  propTest: () => 'test.proportion.independent',
  survfit: ({ overloadId }) => (overloadId === 'sig-03' ? 'model.survival.cox' : 'model.survival.kaplan_meier'),
  rma: () => 'meta.random_effects',
};

/**
 * The concept ids of a section, the best fit first.
 * @param {string} section a dedicated analysis, or `rs:<function name>` for a generated form
 * @param {object} settings the analysis options by name (plain values)
 * @param {object} byExport src/data/beginner-guides/by-export.json
 * @param {object} [form] the state of the generated form ({ overloadId, values })
 */
export function guideConceptsFor(section, settings, byExport, form) {
  if (!section?.startsWith('rs:')) {
    const entry = Object.hasOwn(DEDICATED_GUIDES, section) ? DEDICATED_GUIDES[section] : [];
    return typeof entry === 'function' ? entry(settings) : entry;
  }
  const fn = section.slice(3);
  const ids = specificFirst(Object.hasOwn(byExport, fn) ? byExport[fn] : []);
  const chosen = ids.length > 1 ? GENERATED_CHOICES[fn]?.(form ?? {}) : null;
  return chosen ? [chosen, ...ids.filter((id) => id !== chosen)] : ids;
}

// Studio's locale codes → the data's.
const GUIDE_LOCALES = { zh: 'zh-CN' };
export const guideLocale = (locale) => GUIDE_LOCALES[locale] ?? locale;
