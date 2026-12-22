// The purposes of the wizard, in the order of its first card. "other" leads to analyses the wizard has no questions for.
import { T, choice, columnOf, isBlank, nameOf, scaleKey, scalesOf, undecided, valuesOf } from './flow.js';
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
  const levels = [...new Set(values.map(Number))].sort((a, b) => a - b);
  return {
    id: 'scale', about: [variable.id], title: T('testWizardScaleTitle', { name: nameOf(variable) }),
    data: { type: 'table', head: ['n (%)'], rows: levels.map((level) => { const count = values.filter((value) => Number(value) === level).length; return { label: String(level), cells: [{ count, percent: (100 * count) / values.length }] }; }) },
    items: [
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
  const scales = scalesOf(answers);
  return Object.keys(scales).length ? { ...dataset, variables: dataset.variables.map((variable) => (scales[variable.id] ? { ...variable, role: scales[variable.id] } : variable)) } : dataset;
}

/** The cards of a flow, with the question what the numbers of a column stand for after the choice of that column. */
export function flowSteps(flow, ctx) {
  const { dataset, answers } = ctx;
  let steps = flow.steps({ ...ctx, dataset: withScales(dataset, answers) });
  for (const key of flow.scales ?? []) {
    const variable = columnOf(dataset, answers[key]);
    const at = steps.findIndex((step) => step.items?.some((item) => item.key === key));
    if (at < 0 || !undecided(dataset, variable)) continue;
    const scale = answers[scaleKey(variable)];
    const asked = [...steps.slice(0, at + 1), scaleStep(dataset, variable)];
    if (!scale) return asked;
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
