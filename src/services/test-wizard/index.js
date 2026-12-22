// The purposes of the wizard, in the order of its first card. "other" leads to analyses the wizard has no questions for.
import { T, choice } from './flow.js';
import { groupsFlow } from './groups.js';
import { oneSampleFlow } from './one-sample.js';

export const flows = [groupsFlow, oneSampleFlow];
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

/** The cards for the present answers, the purpose first. */
export function wizardSteps(ctx) {
  const { purpose } = ctx.answers;
  const steps = [purposeStep()];
  if (purpose === 'other') steps.push({ id: 'stop', title: T('testWizardOtherTitle'), items: [], open: OTHER_ANALYSES.map(([section, key]) => ({ label: T(key), analysis: { section } })) });
  const flow = flowOf(purpose);
  return flow ? [...steps, ...flow.steps(ctx)] : steps;
}
