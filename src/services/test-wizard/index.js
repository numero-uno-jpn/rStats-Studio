// The purposes of the wizard, in the order of its first card. "other" leads to analyses the wizard has no questions for.
import { PEOPLE, T, choice, columnOf, definitionsOf, isBlank, isNumeric, levelsKey, nameOf, orderStep, scaleKey, undecided, valuesOf } from './flow.js';
import { orderedLevels } from '../data-definitions.js';
import { groupsFlow } from './groups.js';
import { oneSampleFlow } from './one-sample.js';
import { equivalenceFlow } from './equivalence.js';
import { relationshipFlow } from './relationship.js';
import { regressionFlow } from './regression.js';
import { survivalFlow } from './survival.js';
import { agreementFlow } from './agreement.js';
import { diagnosticFlow } from './diagnostic.js';
import { metaFlow } from './meta.js';
import { planningFlow } from './planning.js';

export const flows = [groupsFlow, oneSampleFlow, equivalenceFlow, relationshipFlow, regressionFlow, survivalFlow, agreementFlow, diagnosticFlow, metaFlow, planningFlow];
export const flowOf = (purpose) => flows.find((flow) => flow.id === purpose) ?? null;

/** The other analyses that can be opened directly: [section, words key]. */
export const OTHER_ANALYSES = [
  ['descriptives', 'testWizardOther.describe'], ['multivariate', 'testWizardOther.multivariate'], ['arima', 'testWizardOther.forecast'],
  ['decomposition', 'testWizardOther.season'], ['quality-control', 'testWizardOther.quality'], ['network-meta', 'testWizardOther.network'], ['rs:weightit', 'testWizardOther.weights'],
];
const purposeStep = () => ({
  id: 'purpose', title: T('testWizardPurposeTitle'),
  items: [{ ...choice('purpose', T('testWizardPurposeQuestion'), [...flows.map((flow) => flow.id), 'other'].map((id) => ({ value: id, label: T('testWizardPurpose.' + id), help: T('testWizardPurposeHelp.' + id) }))), columns: true }],
});

function scaleStep(dataset, variable) {
  const values = valuesOf(dataset, variable).filter((value) => !isBlank(value));
  const levels = orderedLevels(variable, values);
  const words = !isNumeric(variable);
  return {
    id: 'scale', about: [variable.id], title: T('testWizardScaleTitle', { name: nameOf(variable) }),
    data: { type: 'table', head: ['n (%)'], rows: levels.map((level) => { const count = values.filter((value) => String(value) === level).length; return { label: level, cells: [{ count, percent: (100 * count) / values.length }] }; }) },
    items: words ? [
      choice(scaleKey(variable), T('testWizardScaleWordsQuestion'), [
        { value: 'ordinal', label: T('testWizardScaleWordsOrder'), help: T('testWizardScaleWordsOrderHelp') },
        { value: 'nominal', label: T('testWizardScaleWordsNames'), help: T('testWizardScaleWordsNamesHelp') },
      ]),
    ] : [
      choice(scaleKey(variable), T('agreementMeaningQuestion'), [
        { value: 'continuous', label: T('testWizardScaleAmount'), help: T('testWizardScaleAmountHelp') },
        { value: 'ordinal', label: T('agreementMeaningSteps'), help: T('agreementMeaningStepsHelp') },
        { value: 'nominal', label: T('agreementMeaningNames'), help: T('agreementMeaningNamesHelp') },
      ]),
      { type: 'note', text: T('testWizardScaleNote') },
    ],
  };
}

/** The columns with the levels answered in the wizard; an analysis is opened after they are set in the data. */
export function withScales(dataset, answers) {
  const definitions = definitionsOf(answers);
  return Object.keys(definitions).length ? { ...dataset, variables: dataset.variables.map((variable) => (definitions[variable.id] ? { ...variable, ...definitions[variable.id], ...(answers[PEOPLE] === variable.id ? { asPeople: true } : {}) } : variable)) } : dataset;
}

// Columns read as text although most of their cells are numbers ("<0.01" among them): said where columns are chosen.
const mixed = new WeakMap();
function mixedNote(dataset) {
  if (!mixed.has(dataset.rows)) {
    const found = dataset.variables.filter((variable) => !isNumeric(variable) && variable.role !== 'id').flatMap((variable) => {
      const values = valuesOf(dataset, variable).filter((value) => !isBlank(value));
      const odd = values.filter((value) => !Number.isFinite(Number(value)));
      return odd.length && odd.length < values.length / 2 ? [{ variable, example: String(odd[0]) }] : [];
    });
    mixed.set(dataset.rows, found);
  }
  const found = mixed.get(dataset.rows).filter(({ variable }) => dataset.variables.some((item) => item.id === variable.id));
  return found.length ? [{ type: 'note', text: T('testWizardMixedNumbers', { names: { list: found.slice(0, 5).map(({ variable }) => nameOf(variable)), more: found.length > 5 }, example: found[0].example }) }] : [];
}

/** The cards of a flow, with the question what the numbers of a column stand for after the choice of that column. */
export function flowSteps(flow, ctx) {
  const { dataset, answers } = ctx;
  let steps = flow.steps({ ...ctx, dataset: withScales(dataset, answers) });
  const first = steps.findIndex((step) => step.items?.some((item) => ['column', 'several'].includes(item.type)));
  if (first >= 0) steps = steps.map((step, i) => (i === first ? { ...step, items: [...step.items, ...mixedNote(dataset)] } : step));
  for (const [key, id] of (flow.scales ?? []).flatMap((name) => [answers[name] ?? []].flat().map((value) => [name, value]))) {
    const variable = columnOf(dataset, id);
    let at = steps.findIndex((step) => step.items?.some((item) => item.key === key));
    // After the cards about the columns chosen before it on the same card.
    while (at >= 0 && ['scale', 'levels'].includes(steps[at + 1]?.id)) at += 1;
    if (at < 0 || !variable) continue;
    // More columns than the flow takes: it stays at their card, which says so.
    if (Array.isArray(answers[key]) && steps.length === at + 1 && steps[at].items.some((item) => item.key === key && item.type === 'several')) continue;
    const scale = answers[scaleKey(variable)];
    const ordered = flow.words && !isNumeric(variable) && (scale ?? variable.role) === 'ordinal' && new Set(valuesOf(dataset, variable).filter((value) => !isBlank(value)).map(String)).size > 2;
    if (!undecided(dataset, variable, flow.words)) {
      if (!ordered) continue;
      const card = orderStep(withScales(dataset, answers), variable);
      if (!answers[levelsKey(variable)]) return [...steps.slice(0, at + 1), card];
      steps = [...steps.slice(0, at + 1), card, ...steps.slice(at + 1)];
      continue;
    }
    const asked = [...steps.slice(0, at + 1), scaleStep(dataset, variable)];
    if (!scale) return asked;
    if (ordered) {
      asked.push(orderStep(withScales(dataset, answers), variable));
      if (!answers[levelsKey(variable)]) return asked;
    }
    if (scale === 'nominal' && flow.noCodes) return [...asked, { id: 'stop', items: [{ type: 'note', text: T('testWizardScaleNoCodes') }], go: [{ label: T('testWizardPurpose.groups'), purpose: 'groups', answers: { outcome: variable.id } }] }];
    steps = [...asked, ...steps.slice(at + 1)];
  }
  return steps;
}

/** The cards for the present answers, the purpose first. */
export function wizardSteps(ctx) {
  const { purpose } = ctx.answers;
  const steps = [purposeStep()];
  if (purpose === 'other') steps.push({ id: 'stop', title: T('testWizardOtherTitle'), items: [], open: OTHER_ANALYSES.map(([section, key]) => ({ label: T(key), analysis: { section } })) });
  const flow = flowOf(purpose);
  return flow ? [...steps, ...flowSteps(flow, ctx)] : steps;
}
