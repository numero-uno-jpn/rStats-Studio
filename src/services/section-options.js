import { contentKey } from './analysis-signature.js';
import { cloneOptionValue } from './notebook.js';

// The settings of an analysis, by how their names begin (tests/section-options.test.js compares them with what the analyses read).
const PREFIXES = {
  groups: ['outcomeVariable', 'groupVariable', 'compareBy', 'groupsGoal', 'control', 'method', 'ttest', 'anova', 'nonparametric'],
  repeated: ['repeated', 'compareBy', 'groupsGoal', 'ttest'],
  'one-sample': ['outcomeVariable', 'compareBy', 'ttest'],
  correlation: ['correlation', 'outcomeVariable', 'predictorVariable'],
  regression: ['regression', 'ordinal', 'outcomeVariable', 'predictorVariable'],
  coxph: ['cox'], propensity: ['ps'], did: ['did'], cuminc: ['cuminc'], survival: ['survival'], glm: ['glm'], 'bland-altman': ['blandAltman'],
  contingency: ['contingency', 'frequencyTest'], 'summary-means': ['ttest', 'method', 'anova'], frequencies: ['frequency'], descriptives: ['analysisVariable', 'descriptives'],
  arima: ['arima'], ets: ['ets'], tscv: ['tscv'], decomposition: ['decomp'], stationarity: ['station'], 'spectral-analysis': ['spectrum'],
  'forecast-comparison': ['forecastCompare', 'arima', 'ets'],
  meta: ['meta'], 'meta-cumulative': ['meta'], 'meta-influence': ['meta'], 'meta-regression': ['meta'], 'meta-subgroup': ['meta'],
  'publication-bias': ['meta'], 'network-meta': ['meta', 'network'],
  multivariate: ['multivariate'], 'quality-control': ['quality'],
};

export const isSettingOf = (section, name) => (PREFIXES[section] ?? []).some((prefix) => name.startsWith(prefix));
/** Whether a setting belongs to other analyses only; one of no analysis in particular (a table typed by hand) does not. */
export const isOtherSetting = (section, name) => !isSettingOf(section, name) && Object.keys(PREFIXES).some((other) => isSettingOf(other, name));

/** The settings that one analysis reads, of all that a card or the form keeps. */
export function ownSettings(section, options) {
  const ordinal = section === 'regression' && options?.regressionModelType === 'ordinal';
  // Two models share the regression screen: the settings of the other one say nothing about this result.
  const ofOtherModel = (name) => section === 'regression' && name !== 'regressionModelType' && name.startsWith('ordinal') !== ordinal;
  const own = Object.fromEntries(Object.entries(options ?? {}).filter(([name]) => !isOtherSetting(section, name) && !(isSettingOf(section, name) && ofOtherModel(name))));
  // The table typed by hand is read by these only.
  if (!['contingency', 'summary-means'].includes(section)) delete own.directTable;
  // The forms and the conditions for rows are kept by analysis.
  for (const name of ['generatedForms', 'analysisRowFilters']) {
    if (!own[name]) continue;
    if (own[name][section] === undefined) delete own[name];
    else own[name] = own[name][section];
  }
  return own;
}

const sorted = (value) => {
  if (Array.isArray(value)) return value.map(sorted);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().filter((key) => value[key] !== undefined).map((key) => [key, sorted(value[key])]));
};
/** The same text for the same settings of an analysis, in whatever order they were written. */
export const settingsKey = (section, options) => contentKey(sorted(ownSettings(section, options)));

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
