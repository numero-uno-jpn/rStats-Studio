// Purpose "compare groups or measurements" as a flow; its rules are in services/test-wizard.js.
import {
  analysisFor, centreOf, comparesPairs, groupChoices, limitsOf, outcomeChoices, recommendation, repeatedChoices, stopReason, wizardCards, wizardFacts, AFTER,
} from '../test-wizard.js';
import { T, choice, isNumeric, nameOf, natureStep, orderItem, missingByGroup, leftOut, severalRowsGo, unitStep, unsureReason, isBlank } from './flow.js';

const POST_HOC = { 'welch-anova': 'Games–Howell', anova: 'Tukey', 'kruskal-wallis': 'Dunn (Holm)' };

function tableFigure(facts, withNote) {
  const { table, expected } = facts;
  if (!table) return undefined;
  const repeated = facts.design === 'repeated';
  const totals = table.columns.map((_, j) => table.counts.reduce((sum, row) => sum + row[j], 0));
  return {
    type: 'table',
    ...(repeated ? {} : { caption: T('testWizardTableShares', { row: nameOf(facts.outcome), column: nameOf(facts.group) }) }),
    head: table.columns.map((column) => (repeated ? `${nameOf(facts.columns[1])}: ${column}` : column)),
    rows: table.rows.map((level, i) => ({
      label: repeated ? `${nameOf(facts.outcome)}: ${level}` : level,
      cells: table.counts[i].map((count, j) => ({ count, percent: repeated || !totals[j] ? null : (100 * count) / totals[j], small: withNote && !repeated && expected?.matrix[i]?.[j] < 5 })),
    })),
    note: withNote && !repeated && expected ? T(expected.small ? 'tableOneWizardSmallLegend' : 'tableOneWizardExpectedOk', { min: expected.min }) : null,
  };
}
const histogram = (facts, centres) => (facts.samples ? { type: 'histogram', name: nameOf(facts.outcome), groups: facts.samples, centres } : undefined);

function designStep(dataset, answers, facts) {
  const items = [choice('design', nameOf(facts.outcome), [
    { value: 'groups', label: T('testWizardGroups'), help: T('testWizardGroupsHelp') },
    { value: 'repeated', label: T('testWizardRepeated'), help: T('testWizardRepeatedHelp') },
    { value: 'unsure', label: T('testWizardDesignUnsure') },
  ])];
  if (answers.design === 'unsure') items.push({ type: 'seen', lines: [T('testWizardDesignGuide')], status: true });
  if (answers.design === 'groups') {
    items.push({ type: 'select', key: 'group', label: T('testWizardGroupColumn'), options: groupChoices(dataset, answers.outcome).map((variable) => ({ value: variable.id, label: nameOf(variable) })), empty: T('testWizardNoGroups') });
    if (facts.table || facts.samples) items.push({ type: 'counts', text: facts.groups.map((group, i) => `${group}: n = ${facts.samples ? facts.samples[i].cell.n : facts.table.counts.reduce((sum, row) => sum + row[i], 0)}`).join(' · ') });
  }
  if (answers.design === 'repeated') items.push({ type: 'note', text: T('testWizardRepeatedAll') }, { type: 'several', key: 'repeated', legend: T('testWizardRepeatedColumns', { name: nameOf(facts.outcome) }), options: repeatedChoices(dataset, answers.outcome), empty: T('testWizardNoRepeated') });
  return { id: 'design', title: T('testWizardDesignTitle'), items };
}

function resultStep(answers, facts) {
  const { test, reason, options, against } = recommendation(answers, facts);
  const chosen = answers.test ?? test;
  const centre = centreOf(answers, facts);
  const numbers = facts.differences ? { type: 'histogram', name: facts.differences.label, groups: [facts.differences], centres: centre ? [centre] : [] } : histogram(facts, centre ? [centre] : []);
  return {
    id: 'result', test, data: numbers ?? tableFigure(facts, true), options,
    reasons: [...(facts.kind === 'continuous' && centre ? unsureReason(answers.belief, facts.shape) : []), T(reason)],
    lines: comparesPairs(chosen, answers) ? [T('testWizardPairsLine', { name: POST_HOC[chosen] })] : [],
    limits: limitsOf(chosen, answers, facts).map((key) => T(key, { name: nameOf(facts.outcome) })),
    against: (name) => { const key = against(name); return key ? T(key) : null; },
    open: (name) => analysisFor(name, answers, facts),
  };
}

export const groupsFlow = {
  id: 'groups',
  scales: ['outcome'],
  words: true,
  keys: ['outcome', 'design', 'group', 'repeated', 'unit', 'belief', 'ordered', 'pairs', 'control'],
  after: AFTER,
  columns: ['outcome', 'group'],
  steps({ dataset, answers, rs }) {
    const facts = wizardFacts(dataset, answers, rs);
    const { outcome, design, group, repeated, ordered, pairs, control, belief } = answers;
    const centre = facts.kind ? centreOf(answers, facts) : null;
    // What a card rests on: when this changes, the card comes in anew.
    const about = [outcome, design, design === 'groups' ? group : (repeated ?? []).length > 1 ? 'more' : 'two'];
    const used = () => (facts.columns ? dataset.rows.filter((row) => facts.columns.every((column) => !isBlank(row[column.name]))) : dataset.rows.filter((row) => !isBlank(row[facts.group.name]) && !isBlank(row[facts.outcome.name])));
    const make = {
      outcome: () => ({ id: 'outcome', about: [], title: T('testWizardOutcomeTitle'), items: [{ type: 'column', key: 'outcome', legend: T('testWizardOutcomeQuestion'), options: outcomeChoices(dataset), empty: T('testWizardNoColumns') }] }),
      design: () => ({ ...designStep(dataset, answers, facts), about: [outcome] }),
      unit: () => ({ ...unitStep(dataset, used(), leftOut(dataset, used()), facts.group ? missingByGroup(dataset, facts.outcome, facts.group, facts.groups) : []), about }),
      nature: () => ({ ...natureStep({ name: facts.differences?.label ?? nameOf(facts.outcome), groups: facts.differences ? [facts.differences] : facts.samples, shape: facts.shape, question: facts.differences ? 'testWizardDifferenceQuestion' : undefined }), about }),
      order: () => ({
        id: 'order', about: [...about, centre], title: T('tableOneWizardGroupTitle', { name: nameOf(facts.group) }), data: histogram(facts, ['median']) ?? tableFigure(facts, false),
        items: [
          choice('ordered', T('tableOneWizardGroupQuestion'), [{ value: true, label: T('tableOneWizardYes') }, { value: false, label: T('tableOneWizardNo') }]),
          ...(ordered !== true ? [] : isNumeric(facts.group) ? [{ type: 'seen', status: true, lines: [T('testWizardOrderShown', { order: facts.groups.join(' → ') })] }] : [{ type: 'note', text: T('testWizardOrderHelp') }, orderItem(dataset, facts.group, used())]),
        ],
      }),
      pairs: () => ({
        id: 'pairs', about: [...about, centre, ordered], title: T('testWizardPairsTitle', { count: facts.groupCount }), data: histogram(facts, [centre]),
        items: [
          choice('pairs', facts.groups.join(' / '), [
            { value: 'all', label: T('testWizardPairsAll'), help: T('testWizardPairsAllHelp') },
            // Dunnett's and Dunn's tests need numbers.
            ...(facts.words ? [] : [{ value: 'control', label: T('testWizardPairsControl'), help: T('testWizardPairsControlHelp') }]),
            { value: 'overall', label: T('testWizardPairsOverall') },
          ]),
          ...(pairs === 'control' ? [{ type: 'select', key: 'control', label: T('testWizardControlGroup'), options: facts.groups.map((level) => ({ value: level, label: level })) }] : []),
        ],
      }),
      result: () => ({ ...resultStep(answers, facts), about: [...about, belief, ordered, pairs, control] }),
      stop: () => {
        const go = answers.unit === 'many' && facts.group ? severalRowsGo(dataset, facts.outcome, facts.group, dataset.rows.filter((row) => !isBlank(row[facts.outcome.name]) && !isBlank(row[facts.group.name]))) : [];
        return { id: 'stop', about, items: [{ type: 'note', text: T(answers.unit === 'many' && !go.length ? 'testWizardStopManyOne' : stopReason(answers, facts)) }], go };
      },
    };
    return wizardCards(answers, facts).map((card) => make[card]());
  },
};
