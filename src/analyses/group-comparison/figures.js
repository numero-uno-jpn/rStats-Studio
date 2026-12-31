import { isOrderedWords } from '../../services/data-definitions.js';
import { columnOf, groupFigures, isNumber, isPresent, madeColumn, rowsOf } from '../figures-shared.js';

function inputs(record) {
  const { options = {} } = record;
  const rows = rowsOf(record);
  const outcome = columnOf(record, options.outcomeVariable);
  const grouping = columnOf(record, options.groupVariable);
  return rows && outcome && grouping ? { rows, outcome, grouping } : null;
}

/** A range of the axis with room beside the first and last group. */
function padded(values) {
  const [min, max] = [values.reduce((a, b) => Math.min(a, b)), values.reduce((a, b) => Math.max(a, b))];
  const room = (max - min || 1) * 0.08;
  return { xMin: min - room, xMax: max + room };
}

/** The figures of a one-way ANOVA. The group means are those of rStats.js. */
export function anovaFigures(record, { T }) {
  const input = inputs(record);
  if (!input) return [];
  const { rows, outcome, grouping } = input;
  const { pairwise = [], groupSummary, confLevel } = record.result;
  const shared = groupFigures({ T, ...input, confLevel, brackets: { pairs: pairwise, adjusted: true, needsPostHoc: !pairwise.length } });
  const meanOf = new Map(groupSummary.map(({ group, mean }) => [group, mean]));
  const residual = madeColumn('__residual', T('residual'));
  const fitted = madeColumn('__fitted', T('fitted'));
  const residuals = rows.filter((row) => isNumber(row[outcome.name]) && isPresent(row[grouping.name]) && meanOf.has(String(row[grouping.name])))
    .map((row) => { const mean = meanOf.get(String(row[grouping.name])); return { __rowId: row.__rowId, __fitted: mean, __residual: Number(row[outcome.name]) - mean }; });
  return [shared.means, shared.box,
    { id: 'residualsQq', label: T('residualsQq'), kind: 'qq', rows: residuals, x: residual, options: {} },
    { id: 'residualsFitted', label: T('residualsFitted'), kind: 'scatter', rows: residuals, x: fitted, y: residual, options: { refY: 0, ...padded(residuals.map((row) => row.__fitted)) } }];
}

/** The figures of a rank test: the distributions; for an ordered category in words, the shares of its levels. */
export function nonparametricFigures(record, { T }) {
  const input = inputs(record);
  if (!input) return [];
  const { rows, outcome, grouping } = input;
  if (isOrderedWords(outcome)) {
    return [{ id: 'shares', label: T('shares'), kind: 'bar', rows: rows.filter((row) => isPresent(row[outcome.name]) && isPresent(row[grouping.name])), x: grouping, group: outcome, options: { barArrangement: 'percent', barSort: 'level' }, source: true }];
  }
  const { values, pairwise = [], groupSummary = [] } = record.result;
  const two = groupSummary.length === 2;
  const pairs = two ? [{ group1: groupSummary[0].group, group2: groupSummary[1].group, pValue: values.pValue }] : pairwise;
  const shared = groupFigures({ T, ...input, brackets: { pairs, adjusted: !two, needsPostHoc: !pairs.length } });
  return [
    { ...shared.box, options: { ...shared.box.options, violin: false } },
    { id: 'ecdf', label: T('ecdf'), kind: 'ecdf', rows: shared.box.rows, x: outcome, group: grouping, options: {}, source: true },
    shared.histogram,
  ];
}
