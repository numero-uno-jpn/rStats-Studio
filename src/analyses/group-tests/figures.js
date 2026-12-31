// The figures of the three analyses of groups: those of ttests/ and group-comparison/, and for three or more measurements
// the lines of the subjects.
import { isOrderedWords } from '../../services/data-definitions.js';
import { categoryColumn, columnOf, isPresent, rowsOf } from '../figures-shared.js';
import { anovaFigures, nonparametricFigures } from '../group-comparison/figures.js';
import { figures as ttestFigures, pairedFigures } from '../ttests/figures.js';
import { columnNames } from '../../charts/chart-names.js';

export function groupsFigures(record, tools) {
  const { result } = record;
  if (result.testInfo) return ttestFigures(record, tools);
  const shown = result.control ? { ...record, result: { ...result, pairwise: result.control.pairs } } : record;
  const figures = (result.kind === 'anova' ? anovaFigures : nonparametricFigures)(shown, tools);
  // A trend is one answer about all groups: there are no pairs to ask for.
  return result.trend ? figures.map((figure) => ({ ...figure, needsPostHoc: false })) : figures;
}

export function oneSampleFigures(record, tools) {
  const { result, options = {} } = record;
  if (result.testInfo) return ttestFigures(record, tools);
  const shown = { ...record, result: { ...result, testInfo: { mode: 'oneSample' }, values: { nullValue: result.info.mu, confLevel: 0.95 } }, options };
  return ttestFigures(shown, tools).filter(({ id }) => id !== 'means');
}

export function repeatedFigures(record, tools) {
  const { T } = tools;
  const { result, options = {} } = record;
  const ids = options.repeatedVariables ?? [];
  if (result.testInfo) return ttestFigures({ ...record, options: { ...options, outcomeVariable: ids[0], pairedVariable: ids[1] } }, tools);
  const rows = rowsOf(record);
  const columns = ids.map((id) => columnOf(record, id));
  if (!rows || columns.some((column) => !column)) return [];
  if (columns.some(isOrderedWords)) {
    const names = columnNames(columns);
    const answer = { ...columns[0], id: '__answer', name: '__answer', label: T('value'), levels: result.info.outcomeLevels };
    const complete = rows.filter((row) => columns.every(({ name }) => isPresent(row[name])));
    return [{ id: 'shares', label: T('shares'), kind: 'bar', x: categoryColumn('__time', T('measurement'), names), group: answer, options: { barArrangement: 'percent', barSort: 'level' },
      rows: complete.flatMap((row) => columns.map(({ name }, i) => ({ __rowId: row.__rowId, __time: names[i], __answer: row[name] }))) }];
  }
  // By ranks the medians and quartiles, not the means.
  const byRank = result.kind === 'signed' || Boolean(result.friedman);
  const figures = pairedFigures({ T, rows, columns, confLevel: result.confLevel, nullValue: result.info.mu ?? 0, pValue: result.signed?.wilcoxon?.p });
  return byRank ? figures.map((figure) => (figure.id === 'paired' ? { ...figure, options: { ...figure.options, summaryStat: 'median', summaryInterval: 'iqr' } } : figure)) : figures;
}
