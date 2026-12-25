import { cloneOptionValue } from './notebook.js';

// The settings of an analysis, by how their names begin (tests/section-options.test.js compares them with what the analyses read).
const TESTS = ['outcomeVariable', 'groupVariable', 'pairedVariable'];
const PREFIXES = {
  ttests: ['ttest', 'method', 'analysisVariable', ...TESTS],
  anova: ['anova', ...TESTS],
  nonparametric: ['nonparametric', 'analysisVariable', ...TESTS],
  correlation: ['correlation', 'outcomeVariable', 'predictorVariable'],
  regression: ['regression', 'ordinal', 'outcomeVariable', 'predictorVariable'],
  coxph: ['cox'], propensity: ['ps'], did: ['did'], cuminc: ['cuminc'], survival: ['survival'], glm: ['glm'], 'bland-altman': ['blandAltman'],
  contingency: ['contingency', 'frequencyTest'], 'summary-means': ['ttest', 'method', 'anova'], frequencies: ['frequency'], descriptives: ['analysisVariable'],
  arima: ['arima'], ets: ['ets'], tscv: ['tscv'], decomposition: ['decomp'], stationarity: ['station'], 'spectral-analysis': ['spectrum'],
  'forecast-comparison': ['forecastCompare', 'arima', 'ets'],
  meta: ['meta'], 'meta-cumulative': ['meta'], 'meta-influence': ['meta'], 'meta-regression': ['meta'], 'meta-subgroup': ['meta'],
  'publication-bias': ['meta'], 'network-meta': ['meta', 'network'],
  multivariate: ['multivariate'], 'quality-control': ['quality'],
};

export const isSettingOf = (section, name) => (PREFIXES[section] ?? []).some((prefix) => name.startsWith(prefix));

/**
 * The settings of one analysis as they are for data that were just opened, before an example is put into the form: nothing
 * written by hand (a formula, a confidence level) is left in the example. The settings of the other analyses stay.
 */
export function resetSectionOptions({ section, refs, defaults, applyDatasetDefaults, dataset }) {
  if (refs.analysisRowFilters) {
    const { [section]: _own, ...conditions } = refs.analysisRowFilters.value;
    refs.analysisRowFilters.value = conditions;
  }
  const names = Object.keys(refs);
  const own = names.filter((name) => isSettingOf(section, name));
  if (!own.length) return;
  const others = names.filter((name) => !own.includes(name)).map((name) => [name, refs[name].value]);
  for (const name of own) refs[name].value = cloneOptionValue(defaults[name]);
  applyDatasetDefaults(dataset);
  for (const [name, value] of others) refs[name].value = value;
}
