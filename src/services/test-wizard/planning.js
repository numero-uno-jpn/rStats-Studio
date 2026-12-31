// Purpose "how many people does a study need?": no data are used. Three questions lead to one of the designs below; each
// asks only for the values it needs and has one rStats.js function that gives the number of people.
import { T, choice } from './flow.js';

// The exact McNemar calculation tries one number of pairs after another; above this size the approximation is used.
const EXACT_PAIRS = 500;
const percent = (value) => value / 100;
const whole = (value) => Math.max(2, Math.ceil(value - 1e-9));

const amount = (key, label = key, help = null) => ({ type: 'number', key, label: T('planningInput.' + label), ...(help ? { help: T('planningHelp.' + help) } : {}), above: 0 });
const share = (key, label = key, help = null) => ({ ...amount(key, label, help), below: 100 });

/**
 * A design: { items, problem?(answers) → text or null, solve(answers, tests) → { test, n, fn, values, ... } }.
 *   n       people per group ('groups' of them), or in all when there is one group; before rounding
 *   shown   what the opened screen shows: 'perGroup' | 'groupSizes' | 'total' | 'rounded'
 *   lines, limits  further texts;  rough  whether the approximation behind it is rough at this size
 */
const samePercents = (answers) => (answers.share1 === answers.share2 ? T('planningSamePercents') : null);
const DESIGNS = {
  'two-mean-difference': {
    items: [amount('difference', 'difference', 'difference'), amount('sd', 'sd', 'sd')],
    solve: ({ difference, sd, power }, t) => ({ test: 'means', n: t.powerTTest({ delta: difference, sd, power }).n, groups: 2, shown: 'perGroup', fn: 'powerTTest', values: { 'options.delta': difference, 'options.sd': sd, 'options.power': power, 'options.type': 'two.sample', 'options.alternative': 'two.sided' }, limits: ['planningLimitSd'] }),
  },
  'two-share-difference': {
    items: [share('share1', 'shareOld', 'shareOld'), share('share2', 'shareNew', 'difference')],
    problem: samePercents,
    solve: ({ share1, share2, power }, t) => {
      const [p1, p2] = [percent(share1), percent(share2)];
      const { n } = t.powerPropTest({ p1, p2, power });
      return { test: 'shares', n, groups: 2, shown: 'perGroup', fn: 'powerPropTest', values: { 'options.p1': p1, 'options.p2': p2, 'options.power': power, 'options.alternative': 'two.sided' }, rough: n * Math.min(p1, 1 - p1, p2, 1 - p2) < 5 };
    },
  },
  'two-mean-same': meanMargin('same'),
  'two-mean-notWorse': meanMargin('notWorse'),
  'two-share-same': shareMargin('same'),
  'two-share-notWorse': shareMargin('notWorse'),
  'two-time': {
    items: [share('share1', 'eventOld', 'eventOld'), share('share2', 'eventNew', 'difference')],
    problem: samePercents,
    solve: ({ share1, share2, power }, t) => {
      const [pC, pE] = [percent(share1), percent(share2)];
      // With a constant ratio of the hazards, it is the ratio of the logarithms of the shares without the event.
      const ratio = Math.log(1 - pE) / Math.log(1 - pC);
      const { nE, nC } = t.ssizeCT(power, 1, pE, pC, ratio);
      return { test: 'time', n: Math.max(nE, nC), groups: 2, shown: 'groupSizes', fn: 'ssizeCT', values: { power, k: 1, pE, pC, RR: ratio }, lines: [T('planningLineHazard', { ratio })], limits: ['planningLimitTime'], rough: Math.min(nE * pE, nC * pC) < 10 };
    },
  },
  'more-mean': {
    items: [{ type: 'number', key: 'groupCount', label: T('planningInput.groupCount'), min: 3, max: 20, integer: true }, amount('difference', 'range', 'difference'), amount('sd', 'sd', 'sd')],
    solve: ({ groupCount, difference, sd, power }, t) => {
      // Cohen's f when only the highest and the lowest mean differ and the others lie in the middle.
      const f = difference / sd / Math.sqrt(2 * groupCount);
      return { test: 'anova', n: t.pwrAnovaTest({ k: groupCount, f, power }).n, groups: groupCount, shown: 'perGroup', fn: 'pwrAnovaTest', values: { 'options.k': groupCount, 'options.f': f, 'options.power': power }, lines: [T('planningLineAnova', { f })], limits: ['planningLimitAnovaEqual', 'planningLimitAnova'] };
    },
  },
  'paired-mean': {
    items: [amount('difference', 'change', 'difference'), amount('sd', 'sdChange', 'sdChange')],
    solve: ({ difference, sd, power }, t) => ({ test: 'paired-mean', n: t.powerTTest({ delta: difference, sd, power, type: 'paired' }).n, groups: 1, twice: true, shown: 'total', fn: 'powerTTest', values: { 'options.delta': difference, 'options.sd': sd, 'options.power': power, 'options.type': 'paired', 'options.alternative': 'two.sided' }, limits: ['testWizardLimitTime'] }),
  },
  'paired-share': {
    items: [{ ...share('gained'), help: T('planningHelp.gained') }, share('lost', 'lost', 'lost')],
    problem: ({ gained, lost }) => (gained === lost ? T('planningSameChanges') : gained + lost > 100 ? T('planningTooManyChanges') : null),
    solve: ({ gained, lost, power }, t) => {
      const [pb, pc] = [percent(gained), percent(lost)];
      const values = { alpha: 0.05, beta: 1 - power, psai: pb / pc, paid: pb + pc };
      const n = t.mcnemarSampleSize(values.alpha, values.beta, values.psai, values.paid);
      if (!(n <= EXACT_PAIRS)) return { test: 'paired-share-large', n, groups: 1, twice: true, shown: 'total', fn: 'mcnemarSampleSize', values, limits: ['testWizardLimitTime'] };
      return { test: 'paired-share', n: t.ssizePaired2x2(pb, pc, power).npairs, groups: 1, twice: true, shown: 'pairs', fn: 'ssizePaired2x2', values: { pb, pc, power }, limits: ['testWizardLimitTime'] };
    },
  },
  relation: {
    items: [{ type: 'number', key: 'correlation', label: T('planningInput.correlation'), help: T('planningHelp.correlation'), above: 0, max: 0.95 }],
    solve: ({ correlation, power }, t) => ({ test: 'correlation', n: Math.max(4, t.pwrRTest({ r: correlation, power }).n), groups: 1, shown: 'total', fn: 'pwrRTest', values: { 'options.r': correlation, 'options.power': power, 'options.alternative': 'two.sided' }, limits: ['planningLimitLinear'] }),
  },
  'estimate-mean': {
    precision: true,
    items: [amount('sd', 'sd', 'sd'), amount('halfWidth', 'halfWidth', 'halfWidth')],
    solve: ({ sd, halfWidth }, t) => {
      const n = t.epiSssimpleestc(0, sd, halfWidth, { error: 'absolute' });
      // With an absolute width the mean itself does not enter the formula.
      return { test: 'estimate-mean', n, groups: 1, shown: 'rounded', fn: 'epiSssimpleestc', values: { xbar: 0, sigma: sd, epsilon: halfWidth, 'options.error': 'absolute', 'options.confLevel': 0.95 }, lines: [T('planningLineMeanZero')], limits: ['planningLimitSample'], rough: n < 30 };
    },
  },
  'estimate-share': {
    precision: true,
    items: [share('share1', 'shareExpected', 'shareExpected'), share('halfWidth', 'halfWidthPoints', 'halfWidthPoints')],
    solve: ({ share1, halfWidth }, t) => {
      const [Py, epsilon] = [percent(share1), percent(halfWidth)];
      const n = t.epiSssimpleestb(Py, epsilon, { error: 'absolute' });
      return { test: 'estimate-share', n, groups: 1, shown: 'rounded', fn: 'epiSssimpleestb', values: { Py, epsilon, 'options.error': 'absolute', 'options.confLevel': 0.95 }, limits: ['planningLimitSample'], rough: n * Math.min(Py, 1 - Py) < 5 };
    },
  },
};

// "The same" and "not worse", planned for two groups that are truly equal: the direction that is good does not matter then.
function meanMargin(goal) {
  const [fn, alpha] = goal === 'same' ? ['epiSsequc', 0.05] : ['epiSsninfc', 0.025];
  return {
    items: [amount('margin', 'margin', 'margin'), amount('sd', 'sd', 'sd')],
    solve: ({ margin, sd, power }, t) => {
      const { nTreatUnrounded: n } = t[fn](0, 0, sd, margin, { power, alpha });
      return { test: goal === 'same' ? 'means-same' : 'means-not-worse', n, groups: 2, shown: 'groupSizes', fn, values: { treat: 0, control: 0, sigma: sd, delta: margin, 'options.power': power, 'options.alpha': alpha }, lines: [T('planningLineMeansZero')], limits: ['planningLimitEqual'], rough: n < 30 };
    },
  };
}
function shareMargin(goal) {
  const [fn, alpha] = goal === 'same' ? ['epiSsequb', 0.05] : ['epiSsninfb', 0.025];
  return {
    items: [share('share1', 'shareBoth', 'shareExpected'), share('margin', 'marginPoints', 'margin')],
    solve: ({ share1, margin, power }, t) => {
      const [p, delta] = [percent(share1), percent(margin)];
      const { nTreatUnrounded: n } = t[fn](p, p, delta, { power, alpha });
      return { test: goal === 'same' ? 'shares-same' : 'shares-not-worse', n, groups: 2, shown: 'groupSizes', fn, values: { treat: p, control: p, delta, 'options.power': power, 'options.alpha': alpha }, limits: ['planningLimitEqual'], rough: n * Math.min(p, 1 - p) < 5 };
    },
  };
}

const options = (prefix, values) => values.map((value) => ({ value, label: T(`${prefix}.${value}`), help: T(`${prefix}Help.${value}`) }));

function designOf({ aim, measure, goal }) {
  if (aim === 'relation') return 'relation';
  if (aim === 'more') return 'more-mean';
  if (!measure) return null;
  if (aim === 'two' && measure !== 'time') return goal ? `two-${measure}-${goal}` : null;
  return `${aim}-${measure}`;
}

function resultStep(design, answers, solved) {
  const { precision } = DESIGNS[design];
  const { test, fn, values, groups, shown, twice, rough } = solved;
  const n = whole(solved.n);
  const enrolled = whole(n / (1 - percent(answers.dropout)));
  const people = (count) => (groups > 1 ? T('planningPeopleGroups', { count, groups, total: count * groups }) : T(twice ? 'planningPeopleTwice' : 'planningPeople', { count }));
  const goal = /-(same|notWorse)$/.exec(design)?.[1];
  return {
    id: 'result', test: 'planning-' + test,
    reasons: [T('planningNeeded', { people: people(n) }), ...(answers.dropout > 0 ? [T('planningEnrol', { dropout: answers.dropout, people: people(enrolled) })] : [])],
    lines: [T('planningReason.' + test), ...(solved.lines ?? []), T('planningShown.' + shown, { count: n, total: n * groups })],
    limits: [...(rough ? [T('planningLimitRough')] : []), ...(solved.limits ?? []).map((key) => T(key)), T(precision ? 'planningLimitGuessPrecision' : 'planningLimitGuess'), ...(precision ? [] : [T('planningLimitPosthoc')])],
    note: T(precision ? 'planningNotePrecision' : goal === 'same' ? 'planningNoteSame' : goal ? 'planningNoteNotWorse' : 'planningNoteDifference'),
    options: { sound: ['planning-' + test], discouraged: [] },
    open: () => ({ section: 'rs:' + fn, key: 'sig-01', example: { values } }),
  };
}

const INPUTS = ['groupCount', 'share1', 'share2', 'gained', 'lost', 'correlation', 'difference', 'margin', 'sd', 'halfWidth'];

export const planningFlow = {
  id: 'planning',
  keys: ['aim', 'measure', 'goal', ...INPUTS, 'power', 'dropout'],
  // The values rest on the question of the study, not on each other.
  after: { aim: ['measure', 'goal', ...INPUTS], measure: ['goal', ...INPUTS], goal: ['share1', 'share2'], ...Object.fromEntries([...INPUTS, 'power', 'dropout'].map((key) => [key, []])) },
  steps({ answers, rs }) {
    const { aim, measure, goal } = answers;
    const steps = [{ id: 'aim', title: T('planningAimTitle'), items: [choice('aim', T('planningAimQuestion'), options('planningAim', ['two', 'more', 'paired', 'relation', 'estimate']))] }];
    if (!aim) return steps;
    if (['two', 'paired', 'estimate'].includes(aim)) {
      steps.push({ id: 'measure', title: T('planningMeasureTitle'), items: [choice('measure', T('planningMeasureQuestion'), options('planningMeasure', aim === 'two' ? ['mean', 'share', 'time'] : ['mean', 'share']))] });
      if (!measure) return steps;
    }
    if (aim === 'two' && measure !== 'time') {
      steps.push({ id: 'goal', title: T('equivalenceGoalTitle'), items: [choice('goal', T('planningGoalQuestion'), [
        { value: 'difference', label: T('planningGoalDifference'), help: T('planningGoalDifferenceHelp') },
        { value: 'same', label: T('equivalenceGoalSame'), help: T('equivalenceGoalSameHelp') },
        { value: 'notWorse', label: T('equivalenceGoalNotWorse'), help: T('equivalenceGoalNotWorseHelp') },
      ])] });
      if (!goal) return steps;
    }
    const name = designOf(answers);
    const design = DESIGNS[name];
    // The values come up one after another on one card.
    const open = design.items.findIndex((item) => answers[item.key] === undefined);
    const problem = open < 0 ? design.problem?.(answers) : null;
    const items = open < 0 ? design.items : design.items.slice(0, open + 1);
    steps.push({ id: 'values', title: T('planningValuesTitle'), items: [{ type: 'note', text: T('planningValuesNote') }, ...items, ...(problem ? [{ type: 'seen', warning: true, status: true, lines: [problem] }] : [])] });
    if (open >= 0 || problem) return steps;

    const dropout = { type: 'number', key: 'dropout', label: T('planningDropout'), help: T('planningDropoutHelp'), min: 0, max: 90 };
    const power = choice('power', T('planningPowerQuestion'), [{ value: 0.8, label: T('planningPower80') }, { value: 0.9, label: T('planningPower90') }]);
    steps.push({ id: 'conduct', title: T('planningConductTitle'), items: design.precision ? [dropout] : [power, ...(answers.power ? [dropout] : [])] });
    if ((!design.precision && !answers.power) || answers.dropout === undefined) return steps;

    let solved = null;
    // An extreme value has no solution in the search for n.
    try { solved = design.solve(answers, rs.tests); } catch { /* said on the card below */ }
    if (!solved || !Number.isFinite(solved.n) || !(solved.n > 0)) return [...steps, { id: 'stop', title: T('planningStopTitle'), items: [{ type: 'note', text: T('planningStopValues') }] }];
    return [...steps, resultStep(name, answers, solved)];
  },
};
