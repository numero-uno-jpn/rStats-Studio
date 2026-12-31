// Purpose "compare one group with a fixed value": a one-sample t-test, the signed-rank test, or the exact binomial test.
import { orderedLevels } from '../data-definitions.js';
import { meansOf } from '../group-choices.js';
import { T, centreFrom, choice, columnOf, columnsOf, describeShape, isBlank, isNumeric, kindOf, nameOf, natureStep, sampleOf, leftOut, unitStep, unsureReason, valuesOf } from './flow.js';

export const oneSampleFlow = {
  id: 'one-sample',
  scales: ['outcome'],
  noCodes: true,
  keys: ['outcome', 'unit', 'belief', 'level', 'reference'],
  after: { outcome: ['belief', 'level', 'reference'], unit: [], belief: [], level: ['reference'], reference: [] },
  steps({ dataset, answers, rs }) {
    // Ordered words have no value to compare with.
    const options = columnsOf(dataset, ['continuous', 'ordinal', 'binary']).filter(({ variable, kind }) => kind !== 'ordinal' || isNumeric(variable));
    const steps = [{ id: 'outcome', title: T('testWizardOutcomeTitle'), items: [{ type: 'column', key: 'outcome', legend: T('testWizardOutcomeQuestion'), options, empty: T('testWizardNoColumns') }] }];
    const outcome = columnOf(dataset, answers.outcome);
    if (!outcome) return steps;
    const name = nameOf(outcome);
    const values = valuesOf(dataset, outcome);
    const kind = kindOf(outcome, values);
    const used = dataset.rows.filter((row) => !isBlank(row[outcome.name]));
    steps.push(unitStep(dataset, used, leftOut(dataset, used)));
    if (!answers.unit) return steps;
    if (answers.unit === 'many') return [...steps, { id: 'stop', items: [{ type: 'note', text: T('testWizardStopManyOne') }] }];

    if (kind === 'binary') {
      const levels = orderedLevels(outcome, values);
      const known = values.filter((value) => !isBlank(value)).map(String);
      const counts = levels.map((level) => known.filter((value) => value === level).length);
      const data = { type: 'table', head: ['n (%)'], rows: levels.map((level, i) => ({ label: level, cells: [{ count: counts[i], percent: (100 * counts[i]) / known.length }] })) };
      steps.push({
        id: 'reference', title: name, data,
        items: [
          choice('level', T('oneSampleLevel'), levels.map((level) => ({ value: level, label: level }))),
          ...(answers.level === undefined ? [] : [{ type: 'number', key: 'reference', label: T('oneSampleReferencePercent', { level: answers.level }), help: T('oneSampleReferenceHelp'), above: 0, below: 100 }]),
        ],
      });
      if (answers.reference === undefined) return steps;
      return [...steps, {
        id: 'result', test: 'binom', data, reasons: [T('oneSampleReasonBinom')], limits: [T('oneSampleLimitReference'), T('oneSampleLimitNoGroup')], options: { sound: ['binom'], discouraged: [] },
        open: () => ({ section: 'frequencies', settings: { frequencyVariable: outcome.id, frequencyGoodness: 'none', frequencyTestLevel: answers.level, frequencyTestProportion: answers.reference / 100 } }),
      }];
    }

    const sample = sampleOf(rs, name, values);
    const shape = describeShape(rs, [sample.values]);
    if (kind === 'continuous') {
      steps.push(natureStep({ name, groups: [sample], shape }));
      if (!answers.belief) return steps;
    }
    const centre = kind === 'ordinal' ? 'median' : centreFrom(answers.belief, shape);
    const data = { type: 'histogram', name, groups: [sample], centres: [centre] };
    steps.push({ id: 'reference', title: T('oneSampleReferenceTitle'), data, items: [{ type: 'number', key: 'reference', label: T('oneSampleReference', { name }), help: T('oneSampleReferenceHelp') }] });
    if (answers.reference === undefined) return steps;
    const test = centre === 'mean' ? 'one-sample-t' : 'one-sample-signed-rank';
    const chosen = answers.test ?? test;
    return [...steps, {
      id: 'result', test, data,
      reasons: [...(kind === 'continuous' ? unsureReason(answers.belief, shape) : []), T(centre === 'mean' ? 'oneSampleReasonT' : 'oneSampleReasonSignedRank')],
      limits: [...(chosen === 'one-sample-signed-rank' ? [T('oneSampleLimitSignedRank')] : []), T('oneSampleLimitReference'), T('oneSampleLimitNoGroup')],
      // A score on steps has no mean to compare.
      options: { sound: kind === 'ordinal' ? [test] : [test, test === 'one-sample-t' ? 'one-sample-signed-rank' : 'one-sample-t'], discouraged: [] },
      open: (item) => (item === 'one-sample-t'
        ? { section: 'one-sample', settings: { compareBy: meansOf([outcome]), outcomeVariable: outcome.id, ttestMu: answers.reference, ttestAlternative: 'two.sided', ttestConfidence: 0.95 } }
        : { section: 'rs:wilcoxTest', key: 'sig-01', example: { columns: { x: outcome.name }, values: { 'options.mu': answers.reference, 'options.confInt': true } } }),
    }];
  },
};
