// What the purposes of the wizard (UI specification §31) have in common. A flow is one purpose: pure functions from the
// answers and the data to the cards; components/TestWizard.vue draws them and knows no statistics.
//
// Flow: { id, areas?, keys, after?, steps(ctx) }
//   areas  further rStats.js entry points it needs besides 'tests' and 'descriptive' (ctx.rs[area])
//   keys   its answers in the order they are asked. Changing one takes back the later ones; `after` ({ key: [keys] })
//          says otherwise where a later answer does not rest on an earlier one.
//   columns the keys whose answers are columns that must differ
//   scales the keys of questions for a column whose numbers must be known as an amount, steps or codes
//          (index.js asks); noCodes: true when codes without an order cannot be used
//   words: true when an order of categories in words matters too: whether there is one, and which, is asked
//   steps  ctx = { dataset, answers, rs } → the cards, up to the first with an open question, or to a result or a stop.
//          It is called again after each answer: no state, no text in a language, nothing thrown for odd data.
// Text: T('key', { params }) for words (i18n/test-wizard/), a plain string for names from the data, a list for several
//   sentences. Params can be texts and numbers (written in the person's language).
// Step: { id, title, data?, items }
//   data   a figure of components/WizardFigure.vue: everything needed to answer is on the card itself
//   items  { type: 'choice', key, legend, options: [{ value, label, help? }] }      one of a few
//          { type: 'column', key, legend, options: [{ variable, kind }], empty }     one column, with small figures
//          { type: 'several', key, legend, options: [variable], empty }              any number of columns
//          { type: 'select', key, label, options: [{ value, label }], empty }        one from a longer list
//          { type: 'number', key, label, help?, min?, max?, integer?, above?, initial? }  a number (above: greater than); with
//            `initial` (and optional: true) that number stands there until another is entered: null while it is not a possible one
//          { type: 'seen', lines: [text], warning? }                                 what the data show
//          { type: 'order', key, legend, levels: [text] }                               categories to put in order and confirm
//          { type: 'note', text }  { type: 'counts', text }                          an explanation; small print
// Result: { id: 'result', test, reasons, used?, lines?, limits, note?, data?, options: { sound, discouraged }, against, open }
//   used   the values that a calculation rests on: [{ label, value }]
//   test   the recommended one; answers.test the one chosen instead. against(test) → text or null; open(test) → analysis
//   (names: 'testWizardTest.<test>' or 'tableOneTest.<test>')
// Stop: { id: 'stop', title?, items, open?: [{ label, analysis }], go?: [{ label, purpose, answers }] }
//   never without a way on: the reason, and what to do or open instead.
// Analysis: { section, settings } (names of analysis options), { section: 'rs:<fn>', key, example } (as the examples of
//   the generated forms: { columns, slots, values, levels } by column name), or { section } alone.
import { BELIEFS, choiceFor, describeShape, recommendSummary } from '../table-one-wizard.js';
import { orderedLevels } from '../data-definitions.js';
import { LEVELS } from './kept-answers.js';
import { columnOf, distinct, distinctOf, isBlank, isNumeric, kindOf, outcomeChoices, repeatedIds, sampleOf, valuesOf } from '../test-wizard.js';

/**
 * Several rows per person: on to the purpose "regression", with the outcome, the factor and (when known) the column of the
 * person. It asks who a row belongs to and chooses the model for repeated rows. [] where it has none.
 */
export function severalRowsGo(dataset, outcome, factor, rows) {
  if (kindOf(outcome, rows.map((row) => row[outcome.name])) === 'nominal') return [];
  const ids = repeatedIds(dataset, rows);
  return [{ label: T('testWizardSeveralGo'), purpose: 'regression', answers: { outcome: outcome.id, unit: 'many', ...(ids?.people ? { person: ids.column.id } : {}), factors: [factor.id] } }];
}

export { columnOf, describeShape, distinct, isBlank, isNumeric, kindOf, outcomeChoices, repeatedIds, sampleOf, valuesOf };

export const T = (key, params) => ({ key, ...(params ? { params } : {}) });
export const nameOf = (variable) => variable?.label || variable?.name || '';
export const choice = (key, legend, options) => ({ type: 'choice', key, legend, options });

// What the numbers of a column stand for. A column of few different whole numbers is taken for categories on import; where
// that decides the method (flow.scales: the keys of such questions), the wizard asks (index.js). The answer is a fact about
// the column, kept as 'scale.<id>' over changes of the other answers.
const SCALE = 'scale.';
export const scaleKey = (variable) => SCALE + variable.id;
// The confirmed order of its categories ('levels.<id>'), and the column that says who a row belongs to ('people').
export const levelsKey = (variable) => LEVELS + variable.id;
export const PEOPLE = 'people';
const isScaleKey = (key) => key.startsWith(SCALE);
/** Facts about the columns: they stay when another answer or the purpose changes, and are written to the data. */
export const isFactKey = (key) => isScaleKey(key) || key.startsWith(LEVELS) || key === PEOPLE;
/** Numbers taken for categories although there are more than two of them. */
export const undecided = (dataset, variable, words = false) => Boolean(variable) && (words || isNumeric(variable)) && kindOf(variable, distinctOf(dataset, variable)) === 'nominal';
/** The answered facts as changes of the definitions: { id: { role?, levels? } }. */
export function definitionsOf(answers) {
  const definitions = {};
  for (const [key, value] of Object.entries(answers)) {
    if (value === undefined) continue;
    if (isScaleKey(key)) (definitions[key.slice(SCALE.length)] ??= {}).role = value;
    else if (key.startsWith(LEVELS)) (definitions[key.slice(LEVELS.length)] ??= {}).levels = value;
    else if (key === PEOPLE) (definitions[value] ??= {}).role = 'id';
  }
  return definitions;
}
/** The question for the order of the categories of a column; answered with the list itself. */
export const orderItem = (dataset, variable, rows = dataset.rows) => ({ type: 'order', key: levelsKey(variable), legend: nameOf(variable), levels: orderedLevels(variable, rows.map((row) => row[variable.name])) });
export const orderStep = (dataset, variable, rows) => ({ id: 'levels', about: [variable.id], title: T('testWizardOrderTitle', { name: nameOf(variable) }), items: [{ type: 'note', text: T('testWizardOrderHelp') }, orderItem(dataset, variable, rows)] });

/** The answers with one of them changed (undefined: taken back), and the later ones that rested on it gone. */
export function changeAnswer(flow, answers, key, value) {
  const next = { ...answers, [key]: value };
  if (value === undefined) delete next[key];
  if (key === 'test') return next;
  // Who a row belongs to was taken from the column of the people: it is asked again. Another column chosen there stays.
  if (key === PEOPLE && answers.person !== undefined && answers.person === answers[PEOPLE] && value !== answers[PEOPLE]) delete next.person;
  if (key.startsWith(LEVELS) || key === PEOPLE) { delete next.test; return next; }
  // The meaning of a column's numbers changes what rests on the choice of that column.
  const asked = isScaleKey(key) ? flow.keys.find((name) => [answers[name]].flat().includes(key.slice(SCALE.length))) : key;
  const later = flow.after?.[asked] ?? flow.keys.slice(flow.keys.indexOf(asked) + 1);
  for (const name of [...later, 'test']) delete next[name];
  // A column is not compared with itself.
  for (const name of flow.columns ?? []) if (name !== key && flow.columns.includes(key) && next[name] === value) delete next[name];
  return next;
}

/** The columns of some kinds: [{ variable, kind }]. Numbers taken for categories are offered wherever an order is enough. */
export const columnsOf = (dataset, kinds) => outcomeChoices(dataset).filter((item) => kinds.includes(item.kind) || (kinds.includes('ordinal') && item.kind === 'nominal' && isNumeric(item.variable)));

/** The line on the rows left out for an empty cell: [] for none. */
export const missingLine = (count) => (count > 0 ? [T('regressionSeeMissing', { count })] : []);

/** The line on the empty cells of the outcome in each group: [] for none. */
export function missingByGroup(dataset, outcome, group, levels) {
  const counts = levels.map((level) => dataset.rows.filter((row) => !isBlank(row[group.name]) && String(row[group.name]) === level && isBlank(row[outcome.name])).length);
  return counts.some(Boolean) ? [T('testWizardMissingByGroup', { name: nameOf(outcome), groups: levels.map((level, i) => `${level}: ${counts[i]}`).join(' · ') })] : [];
}

/** How many rows are left out besides the `used` ones; wholly empty rows are nobody. */
export const leftOut = (dataset, used) => dataset.rows.filter((row) => dataset.variables.some((variable) => !isBlank(row[variable.name]))).length - used.length;

/** The card asking whether each row is another person. `rows`: the rows that are used; `details`: lines on the rows left out. The answer: 'one' | 'many'. */
export function unitStep(dataset, rows, missing = 0, details = []) {
  const ids = repeatedIds(dataset, rows);
  // Without a column of identifiers: the columns that could be one, to be named here.
  const people = dataset.variables.filter((variable) => variable.asPeople || (!ids && variable.type !== 'number' && distinct(rows.map((row) => row[variable.name])) >= Math.max(5, rows.length / 20)));
  return {
    id: 'unit', title: T('testWizardUnitTitle'),
    items: [
      { type: 'seen', warning: Boolean(ids?.people), lines: [T('testWizardRowsUsed', { count: rows.length }), ...missingLine(missing), ...details, !ids ? T('testWizardIdsNone') : ids.people ? T('testWizardIdsRepeated', { name: nameOf(ids.column), people: ids.people, rows: ids.rows }) : T('testWizardIdsUnique', { name: nameOf(ids.column) })] },
      ...(people.length ? [{ type: 'select', key: PEOPLE, optional: true, label: T('testWizardPeopleColumn'), options: people.map((variable) => ({ value: variable.id, label: nameOf(variable) })) }] : []),
      choice('unit', T('testWizardUnitQuestion'), [{ value: 'one', label: T('testWizardUnitOne') }, { value: 'many', label: T('testWizardUnitMany') }]),
    ],
  };
}

/** What a histogram shows, in words, from describeShape. */
export function shapeLines(shape) {
  if (!shape) return [];
  const right = shape.side === 'right';
  const form = { symmetric: 'SeeSymmetric', slight: right ? 'SeeSlightRight' : 'SeeSlightLeft', clear: right ? 'SeeRight' : 'SeeLeft', unclear: 'SeeUnclear' }[shape.form];
  return [
    T('tableOneWizard' + form),
    ...(shape.outliers.length ? [T('tableOneWizardSeeOutliers', { count: shape.outliers.length, values: { list: shape.outliers.slice(0, 5), more: shape.outliers.length > 5 } })] : []),
    ...(shape.small && shape.form !== 'unclear' ? [T('tableOneWizardSeeSmall', { n: shape.smallest })] : []),
  ];
}

/** The card about the nature of numbers: histograms, what they show, and what distribution is expected ('belief'). */
export function natureStep({ name, groups, shape, question = 'tableOneWizardBeliefQuestion' }) {
  const seen = shape?.form === 'symmetric' && !shape.outliers.length;
  const words = { symmetric: seen ? 'SymmetricSeen' : 'SymmetricAnyway', skewed: 'Skewed', score: 'Score', unsure: 'Unsure' };
  return {
    id: 'nature', title: name, data: { type: 'histogram', name, groups },
    items: [
      { type: 'seen', lines: shapeLines(shape) },
      choice('belief', T(question), BELIEFS.map((belief) => ({ value: belief, label: T('tableOneWizardBelief' + words[belief]) }))),
    ],
  };
}
/** 'mean' | 'median' from the answer to that card, or null while it is open. */
export const centreFrom = (belief, shape) => (belief === 'unsure' ? recommendSummary(shape).summary : choiceFor({ belief }));
/** The sentence that explains the recommendation taken with "not sure", as a list of none or one. */
export const unsureReason = (belief, shape) => (belief === 'unsure' ? [T(recommendSummary(shape).reason)] : []);
