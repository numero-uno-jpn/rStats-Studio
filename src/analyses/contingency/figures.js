import { mosaicLayers } from '../../charts/types/mosaic.js';
import { percent } from '../table-shared.js';
import { predictiveFigure } from '../predictive-values.js';
import { oneProportionFigure } from './one-proportion.js';
import { isPairedTest } from '../../services/contingency.js';

const sum = (values) => values.reduce((total, value) => total + value, 0);
const short = (value) => (Math.abs(value) >= 100 ? value.toFixed(0) : value.toPrecision(3));
/** "2.10 [1.05, 4.20]" */
export const estimateText = ({ estimate, lower, upper }, unit = '') => `${short(estimate)}${unit}${Number.isFinite(lower) && Number.isFinite(upper) ? ` [${short(lower)}, ${short(upper)}]` : ''}`.replaceAll('-', '−');

/** The figures of a contingency table. The table itself is in the result, so a typed one has them too. */
export function figures(record, tools) {
  const { T, W, t, locale } = tools;
  const { values, contingency: table } = record.result;
  const { rows, columns, counts, test, rowName, columnName, expected, effects } = table;
  const byRow = table.groups === 'rows';
  if (test === 'binomial') return [oneProportionFigure(record, tools)];
  if (test === 'accuracy') {
    const shares = ['sensitivity', 'specificity', 'ppv', 'npv', 'accuracy'].map((key) => ({ name: W(`accuracy.${key}`), estimate: values[key].estimate, interval: values[key].confInt }))
      .filter(({ estimate }) => Number.isFinite(estimate))
      .map(({ name, estimate, interval }) => ({ name, estimate: 100 * estimate, lower: 100 * interval?.[0], upper: 100 * interval?.[1] }));
    return [
      { id: 'accuracy', label: T('accuracy'), kind: 'estimates', options: { xMin: 0, xMax: 100 }, payload: { layers: { rows: shares.map((row) => ({ ...row, text: estimateText(row, '%') })) }, xLabel: `% (${W('ci', { level: percent(values.confLevel, locale) })})`, bareLabels: { xLabel: '%' }, yLabel: '', numeric: true } },
      predictiveFigure(counts, { T, W }),
      agreement(),
    ];
  }
  function agreement() {
    const all = sum(counts.flat()) || 1;
    const cells = rows.flatMap((group, i) => columns.map((x, j) => ({ x, group, value: counts[i][j], text: `${counts[i][j]} (${((100 * counts[i][j]) / all).toFixed(0)}%)` })));
    return { id: 'countsMap', label: T('countsMap'), kind: 'heatmap', options: {}, payload: { layers: { cells, order: columns, groups: rows }, xLabel: columnName, yLabel: rowName, valueLabel: t('count') } };
  }
  if (isPairedTest(test) || ['mcnemar', 'kappa', 'kappa-equal', 'kappa-squared'].includes(test)) return [agreement()];

  // The groups across, the outcome as the colours.
  const [groups, outcome] = byRow ? [rows, columns] : [columns, rows];
  const [groupName, outcomeName] = byRow ? [rowName, columnName] : [columnName, rowName];
  const byGroup = groups.map((_, g) => outcome.map((__, k) => (byRow ? counts[g][k] : counts[k][g])));
  const totals = byGroup.map(sum);
  const bars = (percent) => groups.flatMap((x, g) => (totals[g] ? outcome.map((group, k) => ({ x, group, n: byGroup[g][k], y: percent ? (100 * byGroup[g][k]) / totals[g] : byGroup[g][k] })) : []));
  const base = { xLabel: groupName, groupField: outcomeName, groupLabel: outcomeName };
  const barFigure = (id, percent) => ({ id, label: T(id), kind: 'bar', options: { barArrangement: percent ? 'percent' : 'dodge', barLabels: true },
    payload: { ...base, layers: { bars: bars(percent), order: groups, groups: outcome }, yLabel: percent ? '%' : t('count') } });
  const figuresOf = [
    barFigure('shares', true), barFigure('counts', false),
    { id: 'mosaic', label: T('mosaic'), kind: 'mosaic', options: {}, payload: { ...base, layers: mosaicLayers(groups, outcome, byGroup), yLabel: '%' } },
  ];
  if (expected && groups.length > 1 && outcome.length > 1) {
    figuresOf.push({ id: 'residualsMap', label: T('residualsMap'), kind: 'heatmap', options: {}, note: T('residualsMapNote'),
      payload: async ({ tests }) => {
        const { stdres } = tests.chisqTest(byGroup, { correct: false });
        const matrix = stdres.matrix ?? stdres;
        return { xLabel: groupName, yLabel: outcomeName, valueLabel: T('residualsMap'), layers: { diverging: true, limit: 4, order: groups, groups: outcome, cells: groups.flatMap((x, g) => outcome.map((group, k) => ({ x, group, value: matrix[g][k] }))) } };
      } });
  }
  if (effects) {
    const row = (name, { estimate, confInt }, scale = 1, unit = '') => {
      const item = { name, estimate: scale * estimate, lower: Number.isFinite(confInt?.[0]) ? scale * confInt[0] : undefined, upper: Number.isFinite(confInt?.[1]) ? scale * confInt[1] : undefined };
      return { ...item, text: Number.isFinite(estimate) ? estimateText(item, unit) : '' };
    };
    // Fisher's test has its own estimate of the odds ratio, as in the tables.
    const odds = test.startsWith('fisher') && values.confInt ? { estimate: values.estimate, confInt: values.confInt } : effects.oddsRatio;
    const ratios = [row(W('oddsRatio'), odds), row(W('riskRatio'), effects.riskRatio)].filter(({ estimate }) => Number.isFinite(estimate) && estimate > 0);
    const note = W('effectsAre', { level: outcome[0], a: groups[0], b: groups[1] });
    const interval = W('ci', { level: percent(effects.confLevel, locale) });
    if (ratios.length) figuresOf.push({ id: 'ratios', label: T('ratios'), kind: 'estimates', options: {}, note, payload: { layers: { rows: ratios, reference: 1, log: true }, xLabel: `${T('ratios')} (${interval})`, bareLabels: { xLabel: T('ratios') }, yLabel: '', numeric: true } });
    figuresOf.push({ id: 'riskDifference', label: W('riskDifference'), kind: 'estimates', options: {}, note, payload: { layers: { rows: [row(W('riskDifference'), effects.riskDifference, 100, '%')], reference: 0 }, xLabel: `${W('riskDifference')} (%, ${interval})`, bareLabels: { xLabel: `${W('riskDifference')} (%)` }, yLabel: '', numeric: true } });
  }
  return figuresOf;
}
