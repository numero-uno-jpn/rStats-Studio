import { contingencyTestName } from '../../i18n/contingency-tests.js';
import { joinRemarks } from '../../i18n/result-tables.js';
import { AnalysisInputError } from '../require-variables.js';

// Events and total of one group, typed by hand: its proportion against a given one, by the exact binomial test. The
// settings are those of the same test in the frequency table.

const levelOf = (confLevel, locale) => Number((100 * confLevel).toFixed(4)).toLocaleString(locale);

export function runOneProportion(table, { api, getOption, t }) {
  const proportion = Number(getOption('frequencyTestProportion'));
  if (!(proportion > 0 && proportion < 1)) throw new AnalysisInputError(t('frequencyTestInvalid'));
  const confLevel = Number(getOption('frequencyTestConfidence'));
  if (!(confLevel > 0 && confLevel < 1)) throw new AnalysisInputError(t('metaConfidenceInvalid'));
  const [[events]] = table.counts;
  return {
    kind: 'contingency',
    values: api.core.binomTest(events, table.n, { p: proportion, alternative: getOption('frequencyTestAlternative'), confLevel }),
    contingency: { ...table, test: 'binomial', automatic: false, expected: null, small: false, effects: null, proportion },
  };
}

/** The table of the test, below that of the counts. */
export function oneProportionTable(record, { T, t }) {
  const { values, contingency: { rows, columns, proportion } } = record.result;
  const value = proportion.toLocaleString(record.tableLocale, { maximumFractionDigits: 6 });
  return {
    id: 'test',
    title: T('oneSample', { name: rows[0], value }),
    columns: [
      { key: 'estimate', label: T('proportionOf', { level: columns[0] }), type: 'estimate' },
      { key: 'interval', label: T('ci', { level: levelOf(values.confLevel, record.tableLocale) }), type: 'interval' },
      { key: 'p', label: t('p'), type: 'p' },
    ],
    rows: [{ estimate: values.estimate, interval: values.confInt, p: values.pValue, unit: 0.5 }],
    notes: [joinRemarks(record.tableLocale, [contingencyTestName(record.tableLocale, 'binomial'), T(`side.${values.alternative}`, { value })]), T('exactInterval')],
  };
}

export function oneProportionFigure(record, { W, locale }) {
  const { values, contingency: { rows, columns, proportion } } = record.result;
  const [lower, upper] = values.confInt.map((limit) => 100 * limit);
  const estimate = 100 * values.estimate;
  const row = { name: rows[0], estimate, lower, upper, text: `${estimate.toFixed(1)}% [${lower.toFixed(1)}, ${upper.toFixed(1)}]` };
  const label = W('proportionOf', { level: columns[0] });
  return { id: 'proportion', label, kind: 'estimates', options: { xMin: 0, xMax: 100 }, payload: { layers: { rows: [row], reference: 100 * proportion }, xLabel: `${label} (%, ${W('ci', { level: levelOf(values.confLevel, locale) })})`, bareLabels: { xLabel: `${label} (%)` }, yLabel: '', numeric: true } };
}
