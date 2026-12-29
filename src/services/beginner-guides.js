// Which beginner guides (src/data/beginner-guides/, one text per statistical concept) belong to an analysis.
// `guideConceptsFor` returns concept ids, the one that fits the current settings first; the reader can switch
// to the others. An analysis without a fitting concept gets none: a guide to a similar method would mislead.

// The test the forms for groups lead to (services/group-tests.js) → its concepts.
const GROUP_TESTS = {
  'welch-t': ['test.t_test.independent'], 'student-t': ['test.t_test.independent'], 'paired-t': ['test.t_test.paired'], 'one-sample-t': ['test.t.one_sample'],
  'brunner-munzel': ['test.brunner-munzel', 'test.rank.independent'], 'mann-whitney': ['test.rank.independent', 'test.brunner-munzel'], 'signed-rank': ['test.rank.paired'],
  'welch-anova': ['model.anova'], anova: ['model.anova'], 'kruskal-wallis': ['test.rank.k-sample'], 'repeated-anova': ['model.repeated-anova', 'test.posthoc.pairwise-t'], friedman: ['test.rank.blocked', 'test.posthoc.blocked-all-pairs'],
  'linear-trend': ['model.linear.regression', 'model.anova'], jonckheere: ['test.rank.trend', 'test.rank.k-sample'], 'repeated-trend': ['test.t_test.paired', 'model.repeated-anova'], page: ['test.rank.trend.blocked', 'test.rank.blocked'],
};
function guidesOfTest({ groupTest, groupControl, anovaPostHoc, nonparametricPostHoc }) {
  const found = GROUP_TESTS[groupTest];
  if (['welch-anova', 'anova'].includes(groupTest)) return [...found, ...(groupControl ? ['test.posthoc.many-to-one'] : anovaPostHoc === 'none' ? [] : ['test.posthoc.all-pairs'])];
  if (groupTest === 'kruskal-wallis') return [...found, ...(groupControl ? ['test.posthoc.rank-many-to-one'] : nonparametricPostHoc === 'none' ? [] : ['test.posthoc.rank-all-pairs'])];
  return found;
}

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

/** The analysis options the choices below read (`groupTest` and `groupControl` come with them, computed). */
export const GUIDE_SETTINGS = [
  'contingencyTest', 'frequencyTestLevel', 'glmFamily', 'metaInputMode', 'multivariateMethod', 'nonparametricPostHoc',
  'anovaPostHoc', 'psMethod', 'qualityChartType', 'regressionModelType',
];

/** The dedicated analyses: the concepts, or a function of the current settings that returns them. */
export const DEDICATED_GUIDES = {
  descriptives: ['describe.location-spread', 'describe.distribution-shape', 'describe.distribution-visual', 'describe.outliers', 'test.normality-distribution', 'test.grubbs-outlier'],
  frequencies: ({ frequencyTestLevel }) => (frequencyTestLevel ? ['test.proportion.one', 'describe.frequency'] : ['describe.frequency', 'test.proportion.one']),
  groups: (settings) => guidesOfTest(settings) ?? [TTEST.independent, 'model.anova', 'test.brunner-munzel', 'test.rank.independent', 'test.rank.k-sample'],
  repeated: (settings) => guidesOfTest(settings) ?? [TTEST.paired, 'test.rank.paired'],
  'one-sample': (settings) => guidesOfTest(settings) ?? [TTEST.oneSample],
  'summary-means': ({ typedGroupCount: groups }) => (groups > 2 ? ['model.anova', 'test.posthoc.all-pairs'] : [groups === 1 ? TTEST.oneSample : TTEST.independent]),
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
