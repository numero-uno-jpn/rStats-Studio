// The figures of the generated analyses that compare groups or repeated measurements (analyses/figures-shared.js), read
// from the form state kept in the options: options.generatedForms[section] { overloadId, values, slots }.
import { categoryColumn, columnOf, groupFigures, isNumber, isPresent, madeColumn, nameOf, pointSizeFor, rowsOf } from '../analyses/figures-shared.js';
import { percent } from '../analyses/table-shared.js';
import { columnNames } from '../charts/chart-names.js';
import { orderedLevels } from '../services/data-definitions.js';
import { pairedFigures } from '../analyses/ttests/figures.js';
import { bindingFor } from './catalog.js';
import { formulaNames, overloadBinding } from './form-state.js';
import { isByHand } from './model-parts.js';
import { RESULT_FIGURE_FUNCTIONS, residualFigures, resultFigures } from './result-figures.js';

const isCategory = (variable) => ['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text'].includes(variable.type);
const MEDIANS = { summaryStat: 'median', summaryInterval: 'iqr' };

/** Subjects measured at several times (or under several conditions): one value for each subject at each time. */
function repeatedFigure({ T, locale, rows, subject, outcome, x, group, options = {} }) {
  const used = rows.filter((row) => isNumber(row[outcome.name]) && [subject, x, group].filter(Boolean).every((column) => isPresent(row[column.name])));
  return {
    id: 'repeated', label: T('repeated'), kind: 'summary', x, y: outcome, group, xCategorical: true, note: T('repeatedNote'),
    noteFor: ({ summaryInterval, ciLevel }) => (summaryInterval === 'ci' ? T('repeatedNote', { level: percent(Number(ciLevel), locale) }) : T('repeatedPlain')),
    // Several values of a subject in one cell (another factor crosses them) count once, by their mean.
    rows: ({ core }) => {
      const cells = new Map();
      for (const row of used) {
        const key = JSON.stringify([row[subject.name], row[x.name], group ? row[group.name] : null]);
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(row);
      }
      return [...cells.values()].map((same) => ({ ...same[0], ...(same.length > 1 ? { [outcome.name]: core.mean(same.map((row) => Number(row[outcome.name]))) } : {}) }));
    },
    options: { subjectBy: subject.name, pointSize: 4, dodge: 0.1, ...options },
  };
}

/** `others`: the model's covariates; a row without one of them is not in the fit, and so not in its figures. */
function factorialFigures({ T, record, rows, outcome, factors, others = [] }) {
  const [x, group] = factors;
  const { residuals, fittedValues } = record.result.values;
  const found = [];
  if (x) {
    const used = rows.filter((row) => isNumber(row[outcome.name]) && [...factors, ...others].every((column) => isPresent(row[column.name])));
    const pointSize = pointSizeFor(used.length / 4);
    found.push(
      { id: group ? 'interaction' : 'means', label: T(group ? 'interaction' : 'means'), kind: 'summary', rows: used, x, y: outcome, group, xCategorical: true, source: true, options: { summaryElement: group ? 'line' : 'point', summaryPoints: !group, pointSize: pointSize + 1 } },
      { id: 'box', label: T('box'), kind: 'box', rows: used, y: outcome, ...(group ? { x, group, xCategorical: true } : { group: x }), source: true, options: { boxPoints: 'all', pointSize, legend: Boolean(group) } },
    );
  }
  return [...found, ...residualFigures({ T, residuals, fitted: fittedValues }).reverse()];
}

/** The rows a model used, by its own record of the rows it left out (a subject without all of its measurements goes whole). */
function rowsInModel(rows, { dataUsage } = {}) {
  const dropped = dataUsage?.nInput === rows.length ? dataUsage.dropped ?? [] : [];
  if (dropped.some((item) => item.rows?.length !== item.count)) return rows;
  const out = new Set(dropped.flatMap((item) => item.rows));
  return rows.filter((_, index) => !out.has(index));
}

const MADE = {
  aovEz({ T, locale, record, rows: given, column, columns }) {
    const rows = rowsInModel(given, record.result.values);
    const [subject, outcome] = [column('options.id'), column('options.dv')];
    const [within, between] = [columns('options.within'), columns('options.between')];
    if (!subject || !outcome) return [];
    if (!within.length) return between.length ? factorialFigures({ T, record: { result: { values: {} } }, rows, outcome, factors: between }) : [];
    return [repeatedFigure({ T, locale, rows, subject, outcome, x: within[0], group: between[0] ?? within[1] })];
  },
  aov({ T, record, rows, slot }) {
    const [outcome] = slot('response');
    return outcome ? factorialFigures({ T, record, rows, outcome, factors: slot('predictors').filter(isCategory), others: slot('predictors').filter((column) => !isCategory(column)) }) : [];
  },
  friedmanTest({ T, rows, columns, slot }) {
    const measured = columns('y');
    if (measured.length > 1) {
      const [lines] = pairedFigures({ T, rows, columns: measured });
      return [{ ...lines, options: { ...lines.options, ...MEDIANS } }];
    }
    const [[outcome], [x], [subject]] = [slot('response'), slot('group'), slot('block')];
    return outcome && x && subject ? [{ ...repeatedFigure({ T, rows, subject, outcome, x, options: MEDIANS }), note: undefined, noteFor: undefined }] : [];
  },
  wilcoxTest({ T, record, rows, state, column, slot }) {
    const { pValue } = record.result.values;
    const [first, second] = [column('x'), column('y')];
    if (first && second && state.values?.['options.paired']) {
      return pairedFigures({ T, rows, columns: [first, second], pValue }).map((figure) => (figure.id === 'paired' ? { ...figure, options: { ...figure.options, ...MEDIANS } } : figure));
    }
    const [[outcome], [grouping]] = [slot('response'), slot('group')];
    if (!outcome || !grouping) return [];
    const { box, histogram } = groupFigures({ T, rows, outcome, grouping });
    const groups = orderedLevels(grouping, box.rows.map((row) => row[grouping.name]));
    return [{ ...box, options: { ...box.options, violin: false }, ...(groups.length === 2 ? { pairs: [{ group1: groups[0], group2: groups[1], pValue }] } : {}) }, histogram];
  },
};
MADE.quadeTest = MADE.friedmanTest;

const LEVEL_OF_MEANS = new Set(['tTest', 'zTest']);
/** An outcome by groups, or two columns of values: means first, or the box plot for tests of ranks. */
function compared(ranks) {
  return ({ T, fn, rows, state, column, slot, value }) => {
    // Of the other tests the level is not that of a mean: of all comparisons together, of a ratio of variances, of equivalence.
    const confLevel = LEVEL_OF_MEANS.has(fn) ? value?.confLevel : undefined;
    const outcome = slot('response')[0] ?? column('x') ?? column('y');
    const grouping = slot('group')[0] ?? column('g') ?? column('group');
    const order = ({ means, box, histogram, qq }) => (ranks ? [box, histogram] : [means, box, histogram, qq]);
    if (outcome && grouping) return order(groupFigures({ T, rows, outcome, grouping, confLevel }));
    const [x, y] = [column('x'), column('y')];
    if (!x) return [];
    if (y && state.values?.['options.paired']) return pairedFigures({ T, rows, columns: [x, y], confLevel });
    const columns = [x, y].filter(Boolean);
    const names = columnNames(columns);
    const long = columns.flatMap((item, i) => rows.filter((row) => isNumber(row[item.name])).map((row) => ({ __value: Number(row[item.name]), __column: names[i] })));
    const made = groupFigures({ T, confLevel, rows: long, outcome: madeColumn('__value', columns.length > 1 ? T('value') : nameOf(x)), grouping: categoryColumn('__column', T('measurement'), names) });
    return order(made).map((figure) => ({ ...figure, source: false }));
  };
}
for (const fn of ['tTest', 'onewayTest', 'leveneTest', 'bartlettTest', 'varTest', 'pairwiseTTest', 'tukeyTest', 'gamesHowellTest', 'dunnettTest', 'glhtDunnett', 'scheffeTest', 'scheffePostHoc', 'tamhaneT2Test', 'williamsTest', 'cohensD', 'hedgesG', 'tTOST', 'tost', 'zTest', 'TukeyHSD']) MADE[fn] ??= compared(false);
for (const fn of ['kruskalTest', 'jonckheereTest', 'moodTest', 'flignerTest', 'ansariTest', 'dunnTest', 'dscfAllPairsTest', 'kwAllPairsDunnTest', 'kwAllPairsNemenyiTest', 'kwAllPairsConoverTest', 'kwManyOneDunnTest', 'kwManyOneConoverTest', 'manyOneUTest', 'shirleyWilliamsTest', 'pairwiseWilcoxTest', 'brunnerMunzelTest', 'wilcoxTOST', 'ksTest', 'ranktest']) MADE[fn] ??= compared(true);
/** The functions with a figure of either kind (docs/CHART_COVERAGE.ja.md). */
export const FIGURE_FUNCTIONS = [...new Set([...Object.keys(MADE), ...RESULT_FIGURE_FUNCTIONS])];

function writtenByHand(record, state) {
  const { dataset } = record.inputSnapshot ?? {};
  const overload = overloadBinding(bindingFor(record.section), state.overloadId);
  return !overload?.formula || !dataset || isByHand(state, overload, formulaNames(dataset.allVariables ?? dataset.variables), dataset);
}

export function generatedFigures(record, { T, W, t, locale }) {
  const fn = record.section?.slice(3);
  const make = Object.hasOwn(MADE, fn) ? MADE[fn] : null;
  const state = record.options?.generatedForms?.[record.section];
  if (!state) return [];
  const rows = rowsOf(record);
  const find = (ids) => [ids].flat().filter(Boolean).map((id) => columnOf(record, id)).filter(Boolean);
  const input = {
    T, W, t, locale, fn, record, rows, state, value: record.result.values,
    column: (path) => find(state.values?.[path]?.column)[0],
    columns: (path) => find(state.values?.[path]?.columns),
    slot: (name) => find(state.slots?.[name]),
  };
  // A formula the user wrote is not taken apart, so its columns are not known here.
  const groups = make && rows && !(state.formula && writtenByHand(record, state)) ? make(input) : [];
  const chosen = Object.values(state.values ?? {}).flatMap((item) => find(item?.columns ?? item?.column ?? []));
  return [...resultFigures({ ...input, columns: [...new Set(chosen)] }), ...groups];
}
