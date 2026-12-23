// The figures of the generated analyses that compare groups or repeated measurements (analyses/figures-shared.js), read
// from the form state kept in the options: options.generatedForms[section] { overloadId, values, slots }.
import { columnOf, groupFigures, isNumber, isPresent, madeColumn, nameOf, pointSizeFor, rowsOf } from '../analyses/figures-shared.js';
import { pairedFigures } from '../analyses/ttests/figures.js';

const isCategory = (variable) => ['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text'].includes(variable.type);
const MEDIANS = { summaryStat: 'median', summaryInterval: 'iqr' };

/** Subjects measured at several times (or under several conditions): one value for each subject at each time. */
function repeatedFigure({ T, rows, subject, outcome, x, group, options = {} }) {
  const used = rows.filter((row) => isNumber(row[outcome.name]) && [subject, x, group].filter(Boolean).every((column) => isPresent(row[column.name])));
  return {
    id: 'repeated', label: T('repeated'), kind: 'summary', x, y: outcome, group, xCategorical: true, note: T('repeatedNote'),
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

function factorialFigures({ T, record, rows, outcome, factors }) {
  const [x, group] = factors;
  const { residuals, fittedValues } = record.result.values;
  const found = [];
  if (x) {
    const used = rows.filter((row) => isNumber(row[outcome.name]) && [x, group].filter(Boolean).every((column) => isPresent(row[column.name])));
    const pointSize = pointSizeFor(used.length / 4);
    found.push(
      { id: group ? 'interaction' : 'means', label: T(group ? 'interaction' : 'means'), kind: 'summary', rows: used, x, y: outcome, group, xCategorical: true, source: true, options: { summaryElement: group ? 'line' : 'point', summaryPoints: !group, pointSize: pointSize + 1 } },
      { id: 'box', label: T('box'), kind: 'box', rows: used, y: outcome, ...(group ? { x, group, xCategorical: true } : { group: x }), source: true, options: { boxPoints: 'all', pointSize, legend: Boolean(group) } },
    );
  }
  if (Array.isArray(residuals) && residuals.length === fittedValues?.length) {
    const points = residuals.map((residual, index) => ({ __residual: residual, __fitted: fittedValues[index] }));
    const residual = madeColumn('__residual', T('residual'));
    found.push(
      { id: 'residualsQq', label: T('residualsQq'), kind: 'qq', rows: points, x: residual, options: { pointSize: pointSizeFor(points.length) } },
      { id: 'residualsFitted', label: T('residualsFitted'), kind: 'scatter', rows: points, x: madeColumn('__fitted', T('fittedValue')), y: residual, options: { refY: 0, pointSize: pointSizeFor(points.length) } },
    );
  }
  return found;
}

const MADE = {
  aovEz({ T, rows, column, columns }) {
    const [subject, outcome] = [column('options.id'), column('options.dv')];
    const [within, between] = [columns('options.within'), columns('options.between')];
    if (!subject || !outcome) return [];
    if (!within.length) return between.length ? factorialFigures({ T, record: { result: { values: {} } }, rows, outcome, factors: between }) : [];
    return [repeatedFigure({ T, rows, subject, outcome, x: within[0], group: between[0] ?? within[1] })];
  },
  aov({ T, record, rows, slot }) {
    const [outcome] = slot('response');
    return outcome ? factorialFigures({ T, record, rows, outcome, factors: slot('predictors').filter(isCategory) }) : [];
  },
  friedmanTest({ T, rows, columns, slot }) {
    const measured = columns('y');
    if (measured.length > 1) {
      const [lines] = pairedFigures({ T, rows, columns: measured });
      return [{ ...lines, options: { ...lines.options, ...MEDIANS } }];
    }
    const [[outcome], [x], [subject]] = [slot('response'), slot('group'), slot('block')];
    return outcome && x && subject ? [{ ...repeatedFigure({ T, rows, subject, outcome, x, options: MEDIANS }), note: undefined }] : [];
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
    const groups = [...new Set(box.rows.map((row) => String(row[grouping.name])))];
    return [{ ...box, options: { ...box.options, violin: false }, ...(groups.length === 2 ? { pairs: [{ group1: groups[0], group2: groups[1], pValue }] } : {}) }, histogram];
  },
};
MADE.quadeTest = MADE.friedmanTest;

export function generatedFigures(record, { T }) {
  const make = MADE[record.section?.slice(3)];
  const state = record.options?.generatedForms?.[record.section];
  const rows = make && state && !state.formula ? rowsOf(record) : null;
  if (!rows) return [];
  const find = (ids) => [ids].flat().filter(Boolean).map((id) => columnOf(record, id)).filter(Boolean);
  return make({
    T, record, rows, state,
    column: (path) => find(state.values?.[path]?.column)[0],
    columns: (path) => find(state.values?.[path]?.columns),
    slot: (name) => find(state.slots?.[name]),
  });
}
