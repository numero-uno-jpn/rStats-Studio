// Purpose "are two things related": Pearson, Spearman, a curve, a trend test for ordered words, or the test of a table of
// two categories (the same as "compare groups" recommends). A number with a category is the comparison of groups itself.
import { toAnalysisData } from '../analysisData.js';
import { analysisFor, groupChoices, recommendation, wizardFacts } from '../test-wizard.js';
import { T, choice, columnsOf, distinct, isBlank, isNumeric, levelsKey, nameOf, orderItem, severalRowsGo, unitStep } from './flow.js';
import { typedLevels } from './regression.js';

const KINDS = ['continuous', 'ordinal', 'binary', 'nominal'];
const isWords = (item) => item.kind === 'ordinal' && !isNumeric(item.variable);
const isOrder = (item) => item.kind === 'continuous' || item.kind === 'ordinal';
// Words for what a scatter plot shows, not tests: below WEAK no direction is named.
const WEAK = 0.2;
const DRAWN = 1500;

function far(rs, values) {
  const { stats, out } = rs.descriptive.boxplotStats(values, { coef: 3 });
  // A box without height would make every other value distant.
  return stats[1] === stats[3] ? new Set() : new Set(out);
}

/**
 * What the scatter plot shows: { form, distant, line } with form 'up' | 'down' | 'none' | 'turn' (rises and then falls,
 * or the reverse), bent (steeper in one part), distant (points far from the others), line (the smooth curve, segments).
 */
export function describePattern(rs, x, y) {
  const pattern = { form: 'none', bent: false, distant: 0, line: [] };
  try {
    const { cor, lowess, sd } = rs.descriptive;
    const rho = cor(x, y, { method: 'spearman' });
    const smooth = lowess(x, y);
    const at = (i) => [smooth.x[i], smooth.y[i]];
    const last = x.length - 1;
    const marks = [...new Set(Array.from({ length: 41 }, (_, i) => Math.round((i * last) / 40)))];
    pattern.line = marks.slice(1).map((mark, i) => ({ from: at(marks[i]), to: at(mark) }));
    const heights = marks.map((mark) => smooth.y[mark]);
    const height = Math.max(...heights) - Math.min(...heights);
    const [first, end] = [heights[0], heights.at(-1)];
    const clear = height > 0.8 * sd(y) && x.length >= 20;
    // From end to end the curve gains less than half of its height: it turned on the way.
    if (clear && Math.abs(end - first) < 0.5 * height) pattern.form = 'turn';
    else if (Math.abs(rho) >= WEAK) pattern.form = rho > 0 ? 'up' : 'down';
    if (clear && pattern.form !== 'turn') {
      const chord = (value) => first + ((end - first) * (value - smooth.x[0])) / (smooth.x[last] - smooth.x[0]);
      pattern.bent = marks.some((mark) => Math.abs(smooth.y[mark] - chord(smooth.x[mark])) > 0.25 * height);
    }
    const [farX, farY] = [far(rs, x), far(rs, y)];
    pattern.distant = x.filter((value, i) => farX.has(value) || farY.has(y[i])).length;
  } catch { /* the points are shown without words about their shape */ }
  return pattern;
}

function patternLines(pattern, n) {
  const form = { up: 'relationshipSeeUp', down: 'relationshipSeeDown', none: 'relationshipSeeNone', turn: 'relationshipSeeTurn' }[pattern.form];
  return [
    T(form),
    ...(pattern.bent ? [T('relationshipSeeBent')] : []),
    ...(pattern.distant ? [T('relationshipSeeFar', { count: pattern.distant })] : []),
    ...(n < 20 ? [T('relationshipSeeFew', { n })] : []),
  ];
}

/** For "not sure": what the plot shows decides. */
const fromPattern = (pattern) => (pattern.form === 'turn' ? 'turn' : pattern.bent || pattern.distant ? 'monotone' : 'line');

const correlation = (method, first, second) => ({
  section: 'correlation',
  settings: { outcomeVariable: first.id, predictorVariable: second.id, correlationMethod: method, correlationAdjustVariables: [], correlationAlternative: 'two.sided', correlationConfidence: 0.95, correlationExact: 'auto', correlationContinuity: false },
});

function numberResult(dataset, first, second, test, reasons, data, x) {
  const curve = () => {
    const { keyFor } = toAnalysisData(dataset);
    const term = new Set(x).size >= 10 ? `ns(${keyFor(first.id)}, df = 3)` : `poly(${keyFor(first.id)}, 2)`;
    return {
      section: 'regression',
      settings: {
        regressionModelType: 'linear', outcomeVariable: second.id, predictorVariable: first.id, regressionFormula: `${keyFor(second.id)} ~ ${term}`, regressionConfidence: 0.95,
        regressionErrors: 'model', regressionWeights: '', regressionNaAction: 'omit', regressionIntercept: true, regressionContrasts: {}, regressionLevels: {}, regressionEmmEnabled: false,
      },
    };
  };
  const options = { pearson: { sound: ['pearson', 'spearman'], discouraged: [] }, spearman: { sound: ['spearman', 'kendall'], discouraged: ['pearson'] }, curve: { sound: ['curve'], discouraged: ['spearman', 'pearson'] } }[test];
  return {
    options, reasons, data, test,
    limits: (chosen) => [T('relationshipLimitCause'), T(chosen === 'curve' ? 'relationshipLimitCurve' : 'relationshipLimitRange'), T('relationshipLimitAgreement')],
    against: (name) => (options.discouraged.includes(name) ? T(test === 'curve' ? 'relationshipAgainstTurn' : 'relationshipAgainstPearson') : null),
    open: (name) => (name === 'curve' ? curve() : correlation(name, first, second)),
  };
}

export const relationshipFlow = {
  id: 'relationship',
  scales: ['first', 'second'],
  keys: ['first', 'second', 'unit', 'pattern', 'ordered'],
  after: { unit: [] },
  steps({ dataset, answers, rs }) {
    const columns = columnsOf(dataset, KINDS);
    const steps = [{ id: 'first', title: T('relationshipFirstTitle'), items: [{ type: 'column', key: 'first', legend: T('relationshipFirst'), options: columns, empty: T('testWizardNoColumns') }] }];
    const first = columns.find((item) => item.variable.id === answers.first);
    if (!first) return steps;
    const others = columns.filter((item) => item !== first);
    steps.push({ id: 'second', title: T('relationshipSecondTitle', { name: nameOf(first.variable) }), items: [{ type: 'column', key: 'second', legend: T('relationshipSecond'), options: others, empty: T('testWizardNoColumns') }] });
    const second = others.find((item) => item.variable.id === answers.second);
    if (!second) return steps;
    const pair = [first, second];
    const stop = (text, rest = {}) => [...steps, { id: 'stop', items: [{ type: 'note', text }], ...rest }];
    const tables = pair.every((item) => !isOrder(item));

    // A number or an order with a category: do the groups differ? The other purpose asks what that needs.
    if (!tables && pair.some((item) => !isOrder(item))) {
      const [outcome, group] = isOrder(first) ? pair : [second, first];
      const names = { outcome: nameOf(outcome.variable), group: nameOf(group.variable) };
      const listed = groupChoices(dataset, outcome.variable.id).some((variable) => variable.id === group.variable.id);
      if (!listed) return stop(T('relationshipGroupsRole', names));
      return stop(T('relationshipGroups', names), {
        title: T('relationshipGroupsTitle'),
        go: [{ label: T('relationshipGroupsGo'), purpose: 'groups', answers: { outcome: outcome.variable.id, design: 'groups', group: group.variable.id } }],
      });
    }

    const rows = dataset.rows.filter((row) => pair.every((item) => !isBlank(row[item.variable.name])));
    if (rows.length < 4) return stop(T('relationshipTooFew'));
    if (pair.some((item) => distinct(rows.map((row) => row[item.variable.name])) < 2)) return stop(T('testWizardOneValue'));
    steps.push(unitStep(dataset, rows, dataset.rows.filter((row) => pair.some((item) => !isBlank(row[item.variable.name]))).length - rows.length));
    if (!answers.unit) return steps;
    if (answers.unit === 'many') {
      // The more detailed of the two as the outcome.
      const rank = (item) => KINDS.indexOf(item.kind);
      const [outcome, factor] = rank(first) < rank(second) ? pair : [second, first];
      const go = severalRowsGo(dataset, outcome.variable, factor.variable, rows);
      return go.length ? stop(T('testWizardStopMany'), { go }) : stop(T('testWizardStopManyOne'));
    }
    const about = [answers.first, answers.second];

    if (tables) {
      // The share of a binary column among the categories of the other, as the comparison of groups has it.
      const [outcome, group] = second.kind === 'binary' && first.kind !== 'binary' ? [second, first] : pair;
      const facts = wizardFacts(dataset, { outcome: outcome.variable.id, design: 'groups', group: group.variable.id }, rs);
      if (facts.problem) return stop(T(facts.problem));
      const totals = facts.table.columns.map((_, j) => facts.table.counts.reduce((sum, row) => sum + row[j], 0));
      const data = {
        type: 'table', caption: T('testWizardTableShares', { row: nameOf(outcome.variable), column: nameOf(group.variable) }), head: facts.table.columns,
        rows: facts.table.rows.map((level, i) => ({ label: level, cells: facts.table.counts[i].map((count, j) => ({ count, percent: (100 * count) / totals[j], small: facts.expected?.matrix[i]?.[j] < 5 })) })),
        note: facts.expected ? T(facts.expected.small ? 'tableOneWizardSmallLegend' : 'tableOneWizardExpectedOk', { min: facts.expected.min }) : null,
      };
      if (outcome.kind === 'binary' && facts.groupCount >= 3) {
        steps.push({
          id: 'ordered', about, title: T('tableOneWizardGroupTitle', { name: nameOf(group.variable) }), data,
          items: [choice('ordered', T('tableOneWizardGroupQuestion'), [{ value: true, label: T('tableOneWizardYes') }, { value: false, label: T('tableOneWizardNo') }]),
            ...(answers.ordered !== true ? [] : isNumeric(group.variable) ? [{ type: 'seen', status: true, lines: [T('testWizardOrderShown', { order: facts.groups.join(' → ') })] }] : [{ type: 'note', text: T('testWizardOrderHelp') }, orderItem(dataset, group.variable, rows)])],
        });
        if (answers.ordered === undefined || (answers.ordered && !isNumeric(group.variable) && !answers[levelsKey(group.variable)])) return steps;
      }
      const given = { ordered: answers.ordered === true };
      const { test, reason, options, against } = recommendation(given, facts);
      const chosen = answers.test ?? test;
      return [...steps, {
        id: 'result', test, data, options, reasons: [T(reason)],
        limits: [T('relationshipLimitCause'), ...(chosen === 'cochran-armitage' ? [T('testWizardLimitTrend')] : []), T('relationshipLimitTable')],
        against: (name) => { const key = against(name); return key ? T(key) : null; },
        open: (name) => analysisFor(name, given, facts),
      }];
    }

    const words = pair.filter(isWords);
    if (words.length) {
      steps.push({
        id: 'order', about, title: T('relationshipOrderTitle'),
        items: [
          { type: 'note', text: T('testWizardOrderHelp') }, ...words.map((item) => orderItem(dataset, item.variable, rows)),
        ],
      });
      if (words.some((item) => !answers[levelsKey(item.variable)])) return steps;
      const both = words.length === 2;
      const test = both ? 'linear-by-linear' : 'jonckheere';
      const [group, number] = words[0] === first ? pair : [second, first];
      const facts = both ? wizardFacts(dataset, { outcome: first.variable.id, design: 'groups', group: second.variable.id }, rs) : null;
      return [...steps, {
        id: 'result', test, options: { sound: [test], discouraged: [] }, reasons: [T('relationshipReasonWords')],
        limits: [T('relationshipLimitCause'), T('testWizardLimitTrend'), T('relationshipLimitWords')],
        open: (name) => (both ? analysisFor(name, {}, facts) : { section: 'rs:jonckheereTest', key: 'sig-01', example: { columns: { x: number.variable.name, g: group.variable.name }, levels: { [group.variable.name]: typedLevels(group.variable, rows) } } }),
      }];
    }

    const [x, y] = pair.map((item) => rows.map((row) => Number(row[item.variable.name])));
    const pattern = describePattern(rs, x, y);
    const every = Math.ceil(x.length / DRAWN);
    const data = { type: 'scatter', xName: nameOf(first.variable), yName: nameOf(second.variable), points: x.map((value, i) => ({ x: value, y: y[i] })).filter((_, i) => i % every === 0), lines: pattern.line };
    if (pair.some((item) => item.kind === 'ordinal')) {
      const { limits, ...result } = numberResult(dataset, first.variable, second.variable, 'spearman', [T('relationshipReasonOrdinal')], data, x);
      return [...steps, { id: 'result', ...result, limits: limits(answers.test ?? 'spearman') }];
    }
    steps.push({
      id: 'pattern', about, title: T('relationshipPatternTitle'), data,
      items: [
        { type: 'seen', lines: patternLines(pattern, rows.length) },
        choice('pattern', T('relationshipPatternQuestion'), [
          { value: 'line', label: T('relationshipLine') }, { value: 'monotone', label: T('relationshipMonotone') },
          { value: 'turn', label: T('relationshipTurn') }, { value: 'unsure', label: T('tableOneWizardBeliefUnsure') },
        ]),
      ],
    });
    if (!answers.pattern) return steps;
    const unsure = answers.pattern === 'unsure';
    const shape = unsure ? fromPattern(pattern) : answers.pattern;
    const test = { line: 'pearson', monotone: 'spearman', turn: 'curve' }[shape];
    const why = { line: 'relationshipSeenLine', monotone: 'relationshipSeenMonotone', turn: 'relationshipSeenTurn' }[shape];
    const reason = { pearson: 'relationshipReasonPearson', spearman: 'relationshipReasonSpearman', curve: 'relationshipReasonCurve' }[test];
    const { limits, ...result } = numberResult(dataset, first.variable, second.variable, test, [...(unsure ? [T(why)] : []), T(reason)], data, x);
    return [...steps, { id: 'result', ...result, limits: limits(answers.test ?? test) }];
  },
};
