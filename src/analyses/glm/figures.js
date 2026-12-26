import { estimateText } from '../contingency/figures.js';
import { columnOf, isNumber, madeColumn, nameOf, pointSizeFor, rowsOf } from '../figures-shared.js';
import { subgroupFigure } from '../subgroup-output.js';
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
      payload: { layers: { rows: lines, reference: ratio ? 1 : 0, log: Boolean(ratio) }, xLabel: lines.some(({ lower }) => Number.isFinite(lower)) ? `${label} (${interval})` : label, yLabel: '', numeric: true } });
  }
  if (ratio) found.push(...subgroupFigure(record, { T, W, locale, ratio: W(ratio), confLevel: Number(options.glmConfidence ?? 0.95) }));
  const { grouped } = record.result;
  const binary = /^(quasi)?binomial$/.test(fit.family) && (Boolean(grouped) || fit.y?.every((value) => value === 0 || value === 1));
  const total = grouped && columnOf(record, grouped.totals);

  // One numeric predictor (v2 ~ v1): the fitted mean and its interval, computed on the scale of the link.
  const simple = /^\s*v(\d+)\s*~\s*v(\d+)\s*$/.exec(String(fit.formula ?? ''));
  const position = (n) => Object.entries(record.inputSnapshot?.dataset?.columnPositions ?? {}).find(([, at]) => at === Number(n))?.[0]
    ?? (record.inputSnapshot?.dataset?.columnPositions ? null : record.inputSnapshot?.dataset?.variables?.[n - 1]?.id);
  const [y, x] = simple ? [columnOf(record, position(simple[1])), columnOf(record, position(simple[2]))] : [];
  const rowsUsed = simple && x && y && ['number', 'integer'].includes(x.type) ? rowsOf(record)?.filter((row) => isNumber(row[x.name]) && row[y.name] !== null && row[y.name] !== undefined && row[y.name] !== '' && (!total || Number(row[total.name]) > 0)) : null;
  if (rowsUsed?.length && rowsUsed.length === fit.y?.length && !options.glmOffset && (!options.glmWeights || grouped) && !record.result.robust && ['logit', 'log', 'identity'].includes(fit.link)) {
    found.push({ id: binary ? 'probability' : 'fittedCurve', label: T(binary ? 'probability' : 'fittedCurve'), kind: 'scatter', options: { trend: true, band: true, pointSize: pointSizeFor(rowsUsed.length), opacity: 0.8 },
      payload: ({ core }) => {
        const xs = rowsUsed.map((row) => Number(row[x.name]));
        const [min, max] = [xs.reduce((a, b) => Math.min(a, b)), xs.reduce((a, b) => Math.max(a, b))];
        const grid = Array.from({ length: 80 }, (_, index) => min + ((max - min) * index) / 79);
        const { fit: line, seFit } = core.glmPredict(fit, { newdata: { [`v${simple[2]}`]: grid } });
        const mean = { logit: (value) => core.plogis(value), log: Math.exp, identity: (value) => value }[fit.link];
        const z = core.qnorm(0.975);
        return { needsNumericX: true, xLabel: nameOf(x), yLabel: binary ? T('probability') : nameOf(y), xField: 'x', yField: 'y',
          layers: { valid: xs.map((value, index) => ({ x: value, y: fit.y[index] })), bands: grid.map((value, index) => ({ x: value, fit: mean(line[index]), confLower: mean(line[index] - z * seFit[index]), confUpper: mean(line[index] + z * seFit[index]) })) } };
      }, note: T('curveNote') });
  }
  if (binary && !grouped && new Set(fit.y).size === 2) {
    found.push({ id: 'roc', label: T('roc'), kind: 'roc', height: 420, options: {}, rows: fit.y.map((value, index) => ({ __outcome: value, __fitted: fit.fittedValues[index] })), x: madeColumn('__outcome', T('value')), y: madeColumn('__fitted', T('fittedValue')),
      context: { aucInFigure: true, responseLevels: ['0', '1'], positiveLevel: '1', rocDirection: 'higher' }, note: T('rocNote') });
  }
  return found;
}
const result95 = (options, W) => W('ci', { level: Number((100 * Number(options.glmConfidence ?? 0.95)).toFixed(2)) });
