import { percent } from '../table-shared.js';
import { estimateText } from '../contingency/figures.js';
import { columnOf, isNumber, madeColumn, nameOf, pointSizeFor, rowsOf } from '../figures-shared.js';
import { subgroupFigure } from '../subgroup-output.js';
import { columnsIn } from '../../services/result-names.js';
import { NAME } from '../../services/formula-words.js';
import { glmTables, ratioOf } from './table.js';

/** The figures of a generalized linear model: its ratios (or coefficients), the fitted curve of one predictor, the ROC curve. */
export function figures(record, { T, W, t, locale }) {
  const { options = {}, result: { fit } } = record;
  const [{ rows }] = glmTables(record, { T: W, t });
  const ratio = ratioOf(fit, options.glmOffset);
  const found = [];
  const lines = rows.filter((row) => (ratio ? Number.isFinite(row.ratio) : Number.isFinite(row.estimate) && row.name !== W('intercept')))
    .map((row) => {
      const [estimate, limits] = ratio ? [row.ratio, row.ratioLimits] : [row.estimate, row.limits];
      const item = { name: row.name, estimate, lower: limits?.[0], upper: limits?.[1] };
      return { ...item, text: estimateText(item) };
    });
  if (lines.length) {
    const label = ratio ? W(ratio) : t('estimate');
    const interval = result95(options, W);
    found.push({ id: 'coefficients', label: ratio ? label : T('coefficients'), kind: 'estimates', height: Math.max(220, 90 + 52 * lines.length), options: {},
      payload: { layers: { rows: lines, reference: ratio ? 1 : 0, log: Boolean(ratio) }, xLabel: lines.some(({ lower }) => Number.isFinite(lower)) ? `${label} (${interval})` : label, bareLabels: { xLabel: label }, yLabel: '', numeric: true } });
  }
  if (ratio) found.push(...subgroupFigure(record, { T, W, locale, ratio: W(ratio), confLevel: Number(options.glmConfidence ?? 0.95) }));
  const { grouped } = record.result;
  const binary = /^(quasi)?binomial$/.test(fit.family) && (Boolean(grouped) || fit.y?.every((value) => value === 0 || value === 1));
  const total = grouped && columnOf(record, grouped.totals);

  const given = Number(options.glmConfidence ?? 0.95);
  const bandLevel = given > 0 && given < 1 ? given : 0.95;
  // One numeric predictor (outcome ~ predictor): the fitted mean and its interval, computed on the scale of the link.
  const simple = new RegExp(`^\\s*(${NAME})\\s*~\\s*(${NAME})\\s*$`, 'u').exec(String(fit.formula ?? ''));
  const columns = columnsIn(record);
  const [y, x] = simple ? [simple[1], simple[2]].map((name) => columnOf(record, columns.get(name)?.id)) : [];
  const rowsUsed = simple && x && y && ['number', 'integer'].includes(x.type) ? rowsOf(record)?.filter((row) => isNumber(row[x.name]) && row[y.name] !== null && row[y.name] !== undefined && row[y.name] !== '' && (!total || Number(row[total.name]) > 0)) : null;
  if (rowsUsed?.length && rowsUsed.length === fit.y?.length && !options.glmOffset && (!options.glmWeights || grouped) && !record.result.robust && ['logit', 'log', 'identity'].includes(fit.link)) {
    found.push({ id: binary ? 'probability' : 'fittedCurve', label: T(binary ? 'probability' : 'fittedCurve'), kind: 'scatter', options: { trend: true, band: true, pointSize: pointSizeFor(rowsUsed.length), opacity: 0.8 },
      payload: ({ core }) => {
        const xs = rowsUsed.map((row) => Number(row[x.name]));
        const [min, max] = [xs.reduce((a, b) => Math.min(a, b)), xs.reduce((a, b) => Math.max(a, b))];
        const grid = Array.from({ length: 80 }, (_, index) => min + ((max - min) * index) / 79);
        const { fit: line, seFit } = core.glmPredict(fit, { newdata: { [simple[2]]: grid } });
        const mean = { logit: (value) => core.plogis(value), log: Math.exp, identity: (value) => value }[fit.link];
        const z = core.qnorm((1 + bandLevel) / 2);
        return { needsNumericX: true, intervals: true, xLabel: nameOf(x), yLabel: binary ? T('probability') : nameOf(y), xField: 'x', yField: 'y',
          layers: { valid: xs.map((value, index) => ({ x: value, y: fit.y[index] })), bands: grid.map((value, index) => ({ x: value, fit: mean(line[index]), confLower: mean(line[index] - z * seFit[index]), confUpper: mean(line[index] + z * seFit[index]) })) } };
      }, note: T('curveNote', { level: percent(bandLevel, locale) }), noteFor: ({ showInterval }) => (showInterval ? T('curveNote', { level: percent(bandLevel, locale) }) : '') });
  }
  if (binary && !grouped && new Set(fit.y).size === 2) {
    found.push({ id: 'roc', label: T('roc'), kind: 'roc', height: 420, options: {}, rows: fit.y.map((value, index) => ({ __outcome: value, __fitted: fit.fittedValues[index] })), x: madeColumn('__outcome', T('value')), y: madeColumn('__fitted', T('fittedValue')),
      context: { aucInFigure: true, aucLevel: bandLevel, responseLevels: ['0', '1'], positiveLevel: '1', rocDirection: 'higher' }, note: T('rocNote') });
  }
  return found;
}
const result95 = (options, W) => W('ci', { level: Number((100 * Number(options.glmConfidence ?? 0.95)).toFixed(2)) });
