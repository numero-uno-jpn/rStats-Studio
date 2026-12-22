// What the purposes of the wizard (UI specification §31) have in common. A flow is one purpose: pure functions from the
// answers and the data to the cards; components/TestWizard.vue draws them and knows no statistics.
//
// Flow: { id, areas?, keys, after?, steps(ctx) }
//   areas  further rStats.js entry points it needs besides 'tests' and 'descriptive' (ctx.rs[area])
//   keys   its answers in the order they are asked. Changing one takes back the later ones; `after` ({ key: [keys] })
//          says otherwise where a later answer does not rest on an earlier one.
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
//          { type: 'number', key, label, help?, min?, max?, integer?, above? }       a number (above: greater than)
//          { type: 'seen', lines: [text], warning? }                                 what the data show
//          { type: 'note', text }  { type: 'counts', text }                          an explanation; small print
// Result: { id: 'result', test, reasons, lines?, limits, note?, data?, options: { sound, discouraged }, against, open }
//   test   the recommended one; answers.test the one chosen instead. against(test) → text or null; open(test) → analysis
//   (names: 'testWizardTest.<test>' or 'tableOneTest.<test>')
// Stop: { id: 'stop', title?, items, open?: [{ label, analysis }], go?: [{ label, purpose, answers }] }
//   never without a way on: the reason, and what to do or open instead.
// Analysis: { section, settings } (names of analysis options), { section: 'rs:<fn>', key, example } (as the examples of
//   the generated forms: { columns, slots, values, levels } by column name), or { section } alone.
import { BELIEFS, choiceFor, describeShape, recommendSummary } from '../table-one-wizard.js';
import { columnOf, distinct, isBlank, isNumeric, kindOf, outcomeChoices, repeatedIds, sampleOf, valuesOf } from '../test-wizard.js';

export { columnOf, describeShape, distinct, isBlank, isNumeric, kindOf, outcomeChoices, repeatedIds, sampleOf, valuesOf };

export const T = (key, params) => ({ key, ...(params ? { params } : {}) });
export const nameOf = (variable) => variable?.label || variable?.name || '';
export const choice = (key, legend, options) => ({ type: 'choice', key, legend, options });

/** The answers with one of them changed (undefined: taken back), and the later ones that rested on it gone. */
export function changeAnswer(flow, answers, key, value) {
  const next = { ...answers, [key]: value };
  if (value === undefined) delete next[key];
  if (key === 'test') return next;
  const later = flow.after?.[key] ?? flow.keys.slice(flow.keys.indexOf(key) + 1);
  for (const name of [...later, 'test']) delete next[name];
  return next;
}

/** The columns of some kinds: [{ variable, kind }]. */
export const columnsOf = (dataset, kinds) => outcomeChoices(dataset).filter((item) => kinds.includes(item.kind));

/** The card asking whether each row is another person. `rows`: the rows that are used. The answer: 'one' | 'many'. */
export function unitStep(dataset, rows) {
  const ids = repeatedIds(dataset, rows);
  return {
    id: 'unit', title: T('testWizardUnitTitle'),
    items: [
      { type: 'seen', warning: Boolean(ids?.people), lines: [T('testWizardRowsUsed', { count: rows.length }), !ids ? T('testWizardIdsNone') : ids.people ? T('testWizardIdsRepeated', { name: nameOf(ids.column), people: ids.people, rows: ids.rows }) : T('testWizardIdsUnique', { name: nameOf(ids.column) })] },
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
