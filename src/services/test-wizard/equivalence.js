// Purpose "equally good, or not worse": two groups or two measurements of the same people, numbers or two values.
// Equivalence: two one-sided tests at 5%, the same as a 90% interval inside the margins. Not worse: one one-sided test at
// 2.5%, the same as one end of a 95% interval. The margin is asked before the shape of the data is shown, on a card
// without data, since it must not come from them.
import { crossTable } from '../contingency.js';
import { orderedLevels } from '../data-definitions.js';
import { meansOf } from '../group-choices.js';
import { constant, groupChoices, repeatedChoices } from '../test-wizard.js';
import { T, centreFrom, choice, columnOf, columnsOf, describeShape, distinct, isBlank, isNumeric, kindOf, nameOf, natureStep, sampleOf, scaleKey, leftOut, missingByGroup, unitStep, unsureReason, valuesOf } from './flow.js';

// Steps are offered so that the card can say what to do with them.
const KINDS = ['continuous', 'binary', 'ordinal'];
const stop = (text) => ({ id: 'stop', items: [{ type: 'note', text }] });
const generated = (fn, columns, values) => ({ section: 'rs:' + fn, key: 'sig-01', example: { ...(columns ? { columns } : {}), values } });


function designStep(dataset, answers, outcome) {
  const items = [choice('design', nameOf(outcome), [
    { value: 'groups', label: T('testWizardGroups'), help: T('testWizardGroupsHelp') },
    { value: 'repeated', label: T('testWizardRepeated'), help: T('testWizardRepeatedHelp') },
    { value: 'unsure', label: T('testWizardDesignUnsure') },
  ])];
  if (answers.design === 'unsure') items.push({ type: 'seen', lines: [T('testWizardDesignGuide')], status: true });
  if (answers.design === 'groups') {
    const columns = groupChoices(dataset, outcome.id);
    const two = columns.filter((variable) => distinct(valuesOf(dataset, variable)) === 2);
    const more = columns.filter((variable) => !two.includes(variable)).map(nameOf);
    const narrow = T('equivalenceMoreGroups', { names: { list: more.slice(0, 5), more: more.length > 5 } });
    items.push({ type: 'select', key: 'group', label: T('testWizardGroupColumn'), options: two.map((variable) => ({ value: variable.id, label: nameOf(variable) })), empty: more.length ? narrow : T('equivalenceNoGroups') });
    if (two.length && more.length) items.push({ type: 'note', text: narrow });
  }
  if (answers.design === 'repeated') items.push({ type: 'select', key: 'second', label: T('equivalenceSecond', { name: nameOf(outcome) }), options: repeatedChoices(dataset, outcome.id).map((variable) => ({ value: variable.id, label: nameOf(variable) })), empty: T('testWizardNoRepeated') });
  return { id: 'design', title: T('testWizardDesignTitle'), items };
}

/**
 * The two sides that are compared: { sides: [{ value, label }], rows, samples, differences, shape, table, problem }.
 * `sides` are in the order the analysis subtracts them (first − second).
 */
function pairOf(dataset, answers, rs, outcome, kind) {
  if (answers.design === 'groups') {
    const group = groupChoices(dataset, outcome.id).find((variable) => variable.id === answers.group);
    const levels = group ? orderedLevels(group, valuesOf(dataset, group)) : [];
    if (levels.length !== 2) return null;
    const rows = dataset.rows.filter((row) => !isBlank(row[group.name]) && !isBlank(row[outcome.name]));
    const pair = { group, rows, sides: levels.map((level) => ({ value: level, label: level })) };
    const members = levels.map((level) => rows.filter((row) => String(row[group.name]) === level));
    if (members.some((list) => list.length < 2)) return { ...pair, problem: 'testWizardTooFew' };
    if (kind === 'binary') return { ...pair, table: crossTable(outcome, group, rows) };
    const samples = levels.map((level, i) => sampleOf(rs, level, members[i].map((row) => row[outcome.name])));
    // Rows without the value are left out: how many, on the card.
    samples.forEach((sample) => { sample.cell.missing = dataset.rows.filter((row) => String(row[group.name]) === sample.label && isBlank(row[outcome.name])).length; });
    if (samples.some((sample) => sample.values.length < 2)) return { ...pair, problem: 'testWizardTooFew' };
    if (samples.every((sample) => constant(sample.values))) return { ...pair, problem: 'equivalenceConstant' };
    return { ...pair, samples, shape: describeShape(rs, samples.map((sample) => sample.values)) };
  }
  const second = answers.design === 'repeated' ? repeatedChoices(dataset, outcome.id).find((variable) => variable.id === answers.second) : null;
  if (!second) return null;
  const rows = dataset.rows.filter((row) => !isBlank(row[outcome.name]) && !isBlank(row[second.name]));
  const pair = { rows, sides: [outcome, second].map((column) => ({ value: column.id, label: nameOf(column), column })) };
  if (rows.length < 2) return { ...pair, problem: 'testWizardTooFewPairs' };
  if (kind === 'binary') {
    // A share of two measurements of the same people is compared through the 0s and 1s themselves.
    if (![outcome, second].every((column) => isNumeric(column) && valuesOf(dataset, column).every((value) => isBlank(value) || ['0', '1'].includes(String(value))))) return { ...pair, problem: 'equivalenceZeroOne' };
    pair.table = crossTable(outcome, second, rows, { square: true });
  }
  const differences = sampleOf(rs, `${nameOf(outcome)} − ${nameOf(second)}`, rows.map((row) => Number(row[outcome.name]) - Number(row[second.name])));
  differences.cell.missing = dataset.rows.length - rows.length;
  if (differences.values.length < 2) return { ...pair, problem: 'testWizardTooFewPairs' };
  if (constant(differences.values)) return { ...pair, problem: kind === 'binary' ? 'testWizardNoChange' : 'testWizardSameDifferences' };
  return { ...pair, differences, shape: describeShape(rs, [differences.values]), positive: rows.every((row) => Number(row[outcome.name]) > 0 && Number(row[second.name]) > 0) };
}

/** Counts: by group with shares, or before × after. */
function tableOf(pair, outcome) {
  const { table, group } = pair;
  if (!table) return undefined;
  if (!group) return { type: 'table', head: table.columns.map((level) => `${pair.sides[1].label}: ${level}`), rows: table.rows.map((level, i) => ({ label: `${nameOf(outcome)}: ${level}`, cells: table.counts[i].map((count) => ({ count })) })) };
  const totals = table.columns.map((_, j) => table.counts.reduce((sum, row) => sum + row[j], 0));
  return { type: 'table', caption: T('testWizardTableShares', { row: nameOf(outcome), column: nameOf(group) }), head: table.columns, rows: table.rows.map((level, i) => ({ label: level, cells: table.counts[i].map((count, j) => ({ count, percent: (100 * count) / totals[j] })) })) };
}

function goalStep(answers, pair, outcome, kind) {
  const items = [choice('goal', T('equivalenceGoalQuestion'), [
    { value: 'same', label: T('equivalenceGoalSame'), help: T('equivalenceGoalSameHelp') },
    { value: 'notWorse', label: T('equivalenceGoalNotWorse'), help: T('equivalenceGoalNotWorseHelp') },
  ])];
  if (answers.goal === 'notWorse') {
    if (kind === 'continuous') items.push(choice('better', T('equivalenceBetterNumber', { name: nameOf(outcome) }), [{ value: 'high', label: T('equivalenceBetterHigh') }, { value: 'low', label: T('equivalenceBetterLow') }]));
    else {
      // The paired analysis takes the mean of 0 and 1: the share of 1.
      const counted = pair.group ? answers.level : '1';
      if (pair.group) items.push(choice('level', T('oneSampleLevel'), pair.table.rows.map((level) => ({ value: level, label: level }))));
      if (counted !== undefined) items.push(choice('better', T('equivalenceBetterShare', { level: counted }), [{ value: 'high', label: T('equivalenceShareGood') }, { value: 'low', label: T('equivalenceShareBad') }]));
    }
    if (answers.better) items.push(choice('newer', T('equivalenceNewer'), pair.sides.map(({ value, label }) => ({ value, label }))));
  }
  return { id: 'goal', title: T('equivalenceGoalTitle'), data: tableOf(pair, outcome), items };
}
const goalAnswered = (answers, pair) => answers.goal === 'same' || (answers.goal === 'notWorse' && Boolean(answers.better) && pair.sides.some((side) => side.value === answers.newer));

function marginStep(answers, asksScale, outcome, kind) {
  const items = [];
  if (asksScale) items.push(choice('scale', T('equivalenceScale'), [{ value: 'difference', label: T('equivalenceScaleDifference') }, { value: 'ratio', label: T('equivalenceScaleRatio'), help: T('equivalenceScaleRatioHelp') }]));
  if (!asksScale || answers.scale) {
    items.push(asksScale && answers.scale === 'ratio'
      ? { type: 'number', key: 'ratio', label: T('equivalenceRatio'), help: T('equivalenceRatioHelp'), above: 1 }
      : { type: 'number', key: 'margin', label: kind === 'binary' ? T('equivalenceMarginShare') : T('equivalenceMarginNumber', { name: nameOf(outcome) }), help: T('equivalenceMarginHelp'), above: 0, ...(kind === 'binary' ? { below: 100 } : {}) });
  }
  return { id: 'margin', title: T('equivalenceMarginTitle'), items };
}

/**
 * "Not worse" as a one-sided test of first − second: { mu, alternative, above }. With high values good, new − old must
 * be above −margin; with low values good, below +margin; both turn round when the new one is subtracted.
 */
export function notWorseTest({ better, newerFirst, margin }) {
  const above = (better === 'high') === newerFirst;
  return { mu: above ? -margin : margin, alternative: above ? 'greater' : 'less', above };
}

function resultStep(answers, pair, outcome, kind, centre) {
  const { group, sides } = pair;
  const same = answers.goal === 'same';
  const binary = kind === 'binary';
  const ratio = answers.scale === 'ratio' && pair.asksScale;
  // Shares are entered in percentage points and compared as proportions.
  const margin = binary ? answers.margin / 100 : answers.margin;
  const newer = sides.find((side) => side.value === answers.newer);
  const older = sides.find((side) => side !== newer);
  const prefix = same ? 'equivalence' : 'noninferiority';
  const byMean = group ? 'welch' : 'paired-t';
  const byRank = group ? 'rank' : 'paired-rank';
  const kindOfTest = ratio ? 'ratio' : binary && group ? 'shares' : centre === 'median' ? byRank : byMean;
  const test = `${prefix}-${kindOfTest}`;
  const others = binary || ratio ? [] : [`${prefix}-${kindOfTest === byMean ? byRank : byMean}`];
  const chosen = answers.test ?? test;
  const ordinary = chosen === 'equivalence-ordinary';

  // Groups are subtracted in the order of their levels, columns in the order given here: the new one first.
  const first = !same && !group ? newer : sides[0];
  const last = sides.find((side) => side !== first);
  const oneSided = same ? null : notWorseTest({ better: answers.better, newerFirst: first === newer, margin });
  // The binomial analysis takes counts, so the new one always comes first there.
  const level = same ? pair.table?.rows[0] : answers.level;
  const countOf = (side) => { const j = pair.table.columns.indexOf(side.value); return [pair.table.counts[pair.table.rows.indexOf(level)][j], pair.table.counts.reduce((sum, row) => sum + row[j], 0)]; };

  function open(item) {
    const pairNames = { x: first.column?.name, y: last.column?.name };
    const groups = { outcomeVariable: outcome.id, groupVariable: group?.id };
    const means = { compareBy: meansOf([outcome, first.column, last.column].filter(Boolean)), groupsGoal: 'pairs', controlGroup: '' };
    const paired = { repeatedVariables: [first.column?.id, last.column?.id] };
    const name = item.replace(/^(equivalence|noninferiority)-/, '');
    const sided = same ? { ttestMu: 0, ttestAlternative: 'two.sided', ttestConfidence: 0.9 } : { ttestMu: oneSided.mu, ttestAlternative: oneSided.alternative, ttestConfidence: 0.975 };
    switch (name) {
      case 'welch': return { section: 'groups', settings: { ...means, ...groups, ...sided, method: 'welch' } };
      case 'rank': return { section: 'groups', settings: { ...means, compareBy: 'rank', ...groups, nonparametricTwoGroupTest: 'wilcoxon', nonparametricMu: sided.ttestMu, nonparametricAlternative: sided.ttestAlternative, nonparametricConfInt: true, nonparametricConfLevel: sided.ttestConfidence, nonparametricExact: 'auto', nonparametricCorrect: 'true' } };
      case 'paired-t': return same ? generated('tost', pairNames, { 'options.epsilon': margin, 'options.paired': true }) : { section: 'repeated', settings: { ...means, ...paired, ...sided } };
      case 'paired-rank': return same
        ? generated('wilcoxTOST', pairNames, { 'options.eqb': margin, 'options.paired': true })
        : generated('wilcoxTest', pairNames, { 'options.paired': true, 'options.mu': oneSided.mu, 'options.alternative': oneSided.alternative, 'options.confInt': true, 'options.confLevel': 0.975 });
      case 'ratio': return generated('logTOST', pairNames, { 'options.eqb': answers.ratio, 'options.paired': true });
      case 'shares': {
        const [x1, n1] = countOf(same ? sides[0] : newer);
        const [x2, n2] = countOf(same ? sides[1] : older);
        return same ? generated('binomDiffEquivalenceTest', null, { x1, n1, x2, n2, 'options.margin': margin }) : generated('binomDiffCI', null, { x1, n1, x2, n2, 'options.method': 'mn', 'options.confLevel': 0.95 });
      }
      default: {
        if (binary) return group ? { section: 'contingency', settings: { contingencyRowVariable: outcome.id, contingencyColumnVariable: group.id, contingencyTest: 'n-1-chisq', contingencyStrataVariable: '' } } : generated('mcnemarTest', pairNames, {});
        const plain = { ttestMu: 0, ttestAlternative: 'two.sided', ttestConfidence: 0.95 };
        return group ? { section: 'groups', settings: { ...means, ...groups, ...plain, method: 'welch' } } : { section: 'repeated', settings: { ...means, ...paired, ...plain } };
      }
    }
  }

  function lines() {
    if (ordinary) return [];
    const about = { first: first.label, second: last.label };
    // Shares appear in the output as proportions: 10 points are 0.1.
    const points = binary ? [T('equivalenceLinePoints', { points: answers.margin, margin })] : [];
    if (same) {
      if (ratio) return [T('equivalenceLineRatio', { ...about, low: 1 / answers.ratio, high: answers.ratio }), T('equivalenceLineNotShown')];
      const how = !group || binary ? T('equivalenceLineTost', { low: -margin, high: margin }) : T('equivalenceLineInterval', { ...about, low: -margin, high: margin });
      return [...(binary && group ? [T('equivalenceLineCounted', { level })] : []), how, ...(!group && !/rank$/.test(chosen) ? [T('equivalenceLinePairedInterval')] : []), ...points, T('equivalenceLineNotShown')];
    }
    if (binary && group) return [T(answers.better === 'high' ? 'equivalenceLineShareAbove' : 'equivalenceLineShareBelow', { level, newer: newer.label, older: older.label, limit: answers.better === 'high' ? -margin : margin }), ...points, T('equivalenceLineNotWorseOpen')];
    return [T(oneSided.above ? 'equivalenceLineAbove' : 'equivalenceLineBelow', { ...about, newer: newer.label, limit: oneSided.mu }), ...points, T('equivalenceLineNotWorseOpen')];
  }

  const reason = ratio ? 'Ratio' : binary ? (group ? (same ? 'Shares' : 'SharesInterval') : 'PairedShares') : centre === 'median' ? (group ? 'Rank' : 'PairedRank') : (group ? 'Mean' : 'PairedMean');
  const rank = /rank$/.test(chosen);
  return {
    id: 'result', test,
    data: tableOf(pair, outcome) ?? { type: 'histogram', name: pair.differences?.label ?? nameOf(outcome), groups: pair.differences ? [pair.differences] : pair.samples, centres: ratio ? [] : [centre] },
    reasons: [...(!binary && !ratio ? unsureReason(answers.belief, pair.shape) : []), T('equivalenceReason' + reason)],
    lines: lines(),
    limits: [
      ...(ratio ? [T('equivalenceLimitCrossover')] : []), ...(binary && !group ? [T('equivalenceLimitPairedShares')] : []), ...(rank ? [T(group ? 'equivalenceLimitRank' : 'testWizardLimitSignedRank')] : []),
      T('equivalenceLimitNoDifference'), T(group ? 'equivalenceLimitPopulations' : 'testWizardLimitTime'),
    ],
    note: ordinary ? undefined : T(same ? 'equivalenceNoteSame' : 'equivalenceNoteNotWorse'),
    options: { sound: [test, ...others], discouraged: ['equivalence-ordinary'] },
    against: (item) => (item === 'equivalence-ordinary' ? T('equivalenceAgainstOrdinary') : null),
    open,
  };
}

export const equivalenceFlow = {
  id: 'equivalence',
  scales: ['outcome'],
  noCodes: true,
  keys: ['outcome', 'design', 'group', 'second', 'unit', 'goal', 'level', 'better', 'newer', 'scale', 'margin', 'ratio', 'belief'],
  after: {
    outcome: ['second', 'level', 'better', 'newer', 'scale', 'margin', 'ratio', 'belief'], design: ['newer', 'scale', 'belief'], group: ['newer', 'belief'], second: ['newer', 'scale', 'belief'],
    unit: [], goal: [], level: ['better'], better: [], newer: [], scale: [], margin: [], ratio: [], belief: [],
  },
  steps({ dataset, answers, rs }) {
    const steps = [{ id: 'outcome', title: T('testWizardOutcomeTitle'), items: [{ type: 'column', key: 'outcome', legend: T('equivalenceOutcomeQuestion'), options: columnsOf(dataset, KINDS).filter(({ variable, kind }) => kind === 'binary' || isNumeric(variable)), empty: T('equivalenceNoColumns') }] }];
    const outcome = columnOf(dataset, answers.outcome);
    if (!outcome) return steps;
    const kind = kindOf(outcome, valuesOf(dataset, outcome));
    if (!KINDS.includes(kind)) return steps;
    if (kind === 'ordinal') return [...steps, { ...stop(T('equivalenceStopSteps')), go: [{ label: T('equivalenceAsAmount'), purpose: 'equivalence', answers: { outcome: outcome.id, [scaleKey(outcome)]: 'continuous' } }] }];
    steps.push(designStep(dataset, answers, outcome));
    const pair = pairOf(dataset, answers, rs, outcome, kind);
    if (!pair) return steps;
    if (pair.problem) return [...steps, stop(T(pair.problem))];
    steps.push(unitStep(dataset, pair.rows, leftOut(dataset, pair.rows), pair.group ? missingByGroup(dataset, outcome, pair.group, pair.sides.map(({ value }) => value)) : []));
    if (!answers.unit) return steps;
    if (answers.unit === 'many') return [...steps, stop(T('testWizardStopManyOne'))];
    steps.push(goalStep(answers, pair, outcome, kind));
    if (!goalAnswered(answers, pair)) return steps;
    // Ratios are for amounts above 0; an analysis of them exists for two measurements of the same people.
    pair.asksScale = answers.goal === 'same' && kind === 'continuous' && !pair.group && pair.positive;
    steps.push(marginStep(answers, pair.asksScale, outcome, kind));
    const ratio = pair.asksScale && answers.scale === 'ratio';
    if ((pair.asksScale && !answers.scale) || (ratio ? answers.ratio : answers.margin) === undefined) return steps;
    if (kind === 'continuous' && !ratio) {
      steps.push(natureStep({ name: pair.differences?.label ?? nameOf(outcome), groups: pair.differences ? [pair.differences] : pair.samples, shape: pair.shape, question: pair.differences ? 'testWizardDifferenceQuestion' : undefined }));
      if (!answers.belief) return steps;
    }
    const centre = kind === 'continuous' && !ratio ? centreFrom(answers.belief, pair.shape) : 'mean';
    return [...steps, resultStep(answers, pair, outcome, kind, centre)];
  },
};
