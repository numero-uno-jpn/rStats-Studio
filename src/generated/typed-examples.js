// What can be typed in a field of a generated form that takes text or several numbers: shown in the empty field.
// `function.setting` or `*.setting`; other lists of numbers show how the numbers are separated.
const EG = { en: 'e.g. ', ja: '例: ', zh: '例如：', ko: '예: ', es: 'p. ej. ', de: 'z. B. ', fr: 'p. ex. ', 'pt-BR': 'ex.: ' };
const LISTS = ['numeric-vector-input'];
export const TYPED_EXAMPLES = {
  // Probabilities, shares and levels
  '*.p': '0.025, 0.975', '*.probs': '0.25, 0.75', 'gTest.p': '0.25, 0.25, 0.5', '*.p0': '0.25, 0.25, 0.5', '*.p1': '0.2, 0.3, 0.5', '*.prob': '0.2, 0.3, 0.5', '*.prior': '0.5, 0.5',
  '*.level': '0.8, 0.95', '*.partialAuc': '0.8, 1', '*.gVec': '0.4, 0.6', '*.PVec': '0.5, 0.5', '*.lambda0Vec': '0.1, 0.2', '*.ifrac': '0.5, 1', '*.bestWeights': '1, 0.2',
  // Limits, times and points on an axis
  '*.lower': '-1, -1', '*.upper': '1, 1', '*.limits': '4.2, 5.8', '*.specLimits': '4, 6', '*.times': '12, 24, 60', '*.cut': '12, 24', '*.vec': '0, 10, 20', '*.fixedBreaks': '0, 18.5, 25, 30', '*.knots': '30, 50, 70',
  '*.boundaryKnots': '20, 80', '*.rangeX': '0, 100', '*.xlim': '0, 1', '*.xPoints': '10, 20, 30',
  // Models of a series
  '*.order': '1, 0, 1', '*.seasonal': '0, 1, 1', '*.spans': '3, 3', '*.sizes': '10, 12',
  '*.lambda': '0.01, 0.1, 1', '*.penaltyFactor': '1, 1, 0',
  // Words
  'ets.model': 'AAN', '*.etsModel': 'AAN', '*.sm': 'OR', '*.measure': 'OR', 'add1.scope': '~ age + sex', 'drop1.scope': '~ age + sex', '*.scale': '~ group', '*.nominal': '~ group', 'btm.formula': '~ .. + home',
  'classIntervals.method': 'complete', '*.hclustMethod': 'complete', '*.algorithm': 'Hartigan-Wong', '*.density': 'normal', '*.densityCases': 'normal', '*.densityControls': 'normal',
  'netcomb.sep': '+', 'discomb.sep': '+', '*.namesSep': '_', '*.valuesTo': 'value', '*.suffixes': '_1, _2', '*.referenceGroup': 'placebo', '*.inactive': 'placebo',
  'roc.levels': 'B, M', 'rocTest.levels': 'B, M', '*.params': '{"shape": 2, "rate": 3}', 'nls.start': '{"a": 1, "b": 0.5}',
};

/** The example for a field, with "for example" in the language; '' when there is none. */
export function typedExample(control, fn, locale) {
  const setting = control.path.split('.').at(-1);
  const example = TYPED_EXAMPLES[`${fn}.${setting}`] ?? TYPED_EXAMPLES[`*.${setting}`] ?? (LISTS.includes(control.widget) ? '1, 2, 3' : '');
  return example && (EG[locale] ?? EG.en) + example;
}
