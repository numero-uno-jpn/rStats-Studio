// Purpose "how many people does a study need?": no data are used. Three questions lead to one of the designs below; each
// asks only for the values it needs and has one rStats.js function that gives the number of people.
import { T, choice } from './flow.js';

// The exact McNemar calculation tries one number of pairs after another; above this size the approximation is used.
const EXACT_PAIRS = 500;
const percent = (value) => value / 100;
const whole = (value) => Math.max(2, Math.ceil(value - 1e-9));

const amount = (key, label = key, help = null) => ({ type: 'number', key, label: T('planningInput.' + label), ...(help ? { help: T('planningHelp.' + help) } : {}), above: 0 });
// A value that may stay as it is: `initial` stands in the field and is used until another is entered (null: not a possible one).
const given = (answers, { key, initial }) => (answers[key] === undefined ? initial : answers[key]);
const signed = (key, help) => ({ type: 'number', key, label: T('planningInput.' + key), help: T('planningHelp.' + (help ?? key)), optional: true, initial: 0 });
const share = (key, label = key, help = null) => ({ ...amount(key, label, help), below: 100 });

/**
 * A design: { items, problem?(answers) → text or null, solve(answers, tests) → { test, n, fn, values, ... } }.
 *   n       people per group ('groups' of them), or in all when there is one group; before rounding
 *   sizes   [usual, new] where the two groups can differ in size (`ratio: true` in the design: new / usual)
 *   shown   what the opened screen shows: 'perGroup' | 'groupSizes' | 'total' | 'rounded'
 *   lines, limits  further texts;  rough  whether the approximation behind it is rough at this size
 */
const samePercents = (answers) => (answers.share1 === answers.share2 ? T('planningSamePercents') : null);
const DESIGNS = {
  'two-mean-difference': {
    items: [amount('difference', 'difference', 'difference'), amount('sd', 'sd', 'sd')],
    solve: ({ difference, sd, power, alpha }, t) => ({ test: 'means', n: t.powerTTest({ delta: difference, sd, power, sigLevel: alpha }).n, groups: 2, shown: 'perGroup', fn: 'powerTTest', values: { 'options.delta': difference, 'options.sd': sd, 'options.power': power, 'options.sigLevel': alpha, 'options.type': 'two.sample', 'options.alternative': 'two.sided' }, limits: ['planningLimitSd'] }),
  },
  'two-share-difference': {
    items: [share('share1', 'shareOld', 'shareOld'), share('share2', 'shareNew', 'difference')],
    problem: samePercents,
    solve: ({ share1, share2, power, alpha }, t) => {
      const [p1, p2] = [percent(share1), percent(share2)];
      const { n } = t.powerPropTest({ p1, p2, power, sigLevel: alpha });
      return { test: 'shares', n, groups: 2, shown: 'perGroup', fn: 'powerPropTest', values: { 'options.p1': p1, 'options.p2': p2, 'options.power': power, 'options.sigLevel': alpha, 'options.alternative': 'two.sided' }, rough: n * Math.min(p1, 1 - p1, p2, 1 - p2) < 5 };
    },
  },
  'two-mean-same': meanMargin('same'),
  'two-mean-notWorse': meanMargin('notWorse'),
  'two-share-same': shareMargin('same'),
  'two-share-notWorse': shareMargin('notWorse'),
  'two-time': {
    ratio: true,
    items: [share('share1', 'eventOld', 'eventOld'), share('share2', 'eventNew', 'difference')],
    problem: samePercents,
    solve: ({ share1, share2, power, alpha, ratio: k }, t) => {
      const [pC, pE] = [percent(share1), percent(share2)];
      // With a constant ratio of the hazards, it is the ratio of the logarithms of the shares without the event.
      const ratio = Math.log(1 - pE) / Math.log(1 - pC);
      const { nE, nC } = t.ssizeCT(power, k, pE, pC, ratio, { alpha });
      return { test: 'time', sizes: [nC, nE], groups: 2, shown: 'groupSizes', fn: 'ssizeCT', values: { power, k, pE, pC, RR: ratio, 'options.alpha': alpha }, lines: [T('planningLineHazard', { ratio })], limits: ['planningLimitTime'], rough: Math.min(nE * pE, nC * pC) < 10 };
    },
  },
  'more-mean': {
    items: [{ type: 'number', key: 'groupCount', label: T('planningInput.groupCount'), min: 3, max: 20, integer: true }, amount('difference', 'range', 'difference'), amount('sd', 'sd', 'sd')],
    solve: ({ groupCount, difference, sd, power, alpha }, t) => {
      // Cohen's f when only the highest and the lowest mean differ and the others lie in the middle.
      const f = difference / sd / Math.sqrt(2 * groupCount);
      return { test: 'anova', n: t.pwrAnovaTest({ k: groupCount, f, power, sigLevel: alpha }).n, groups: groupCount, shown: 'perGroup', fn: 'pwrAnovaTest', values: { 'options.k': groupCount, 'options.f': f, 'options.power': power, 'options.sigLevel': alpha }, lines: [T('planningLineAnova', { f })], limits: ['planningLimitAnovaEqual', 'planningLimitAnova'] };
    },
  },
  'paired-mean': {
    items: [amount('difference', 'change', 'difference'), amount('sd', 'sdChange', 'sdChange')],
    solve: ({ difference, sd, power, alpha }, t) => ({ test: 'paired-mean', n: t.powerTTest({ delta: difference, sd, power, sigLevel: alpha, type: 'paired' }).n, groups: 1, twice: true, shown: 'total', fn: 'powerTTest', values: { 'options.delta': difference, 'options.sd': sd, 'options.power': power, 'options.sigLevel': alpha, 'options.type': 'paired', 'options.alternative': 'two.sided' }, limits: ['testWizardLimitTime'] }),
  },
  'paired-share': {
    items: [{ ...share('gained'), help: T('planningHelp.gained') }, share('lost', 'lost', 'lost')],
    problem: ({ gained, lost }) => (gained === lost ? T('planningSameChanges') : gained + lost > 100 ? T('planningTooManyChanges') : null),
    solve: ({ gained, lost, power, alpha }, t) => {
      const [pb, pc] = [percent(gained), percent(lost)];
      const values = { alpha, beta: 1 - power, psai: pb / pc, paid: pb + pc };
      const n = t.mcnemarSampleSize(values.alpha, values.beta, values.psai, values.paid);
      if (!(n <= EXACT_PAIRS)) return { test: 'paired-share-large', n, groups: 1, twice: true, shown: 'total', fn: 'mcnemarSampleSize', values, limits: ['testWizardLimitTime'] };
      return { test: 'paired-share', n: t.ssizePaired2x2(pb, pc, power, { sigLevel: alpha }).npairs, groups: 1, twice: true, shown: 'pairs', fn: 'ssizePaired2x2', values: { pb, pc, power, 'options.sigLevel': alpha }, limits: ['testWizardLimitTime'] };
    },
  },
  relation: {
    items: [{ type: 'number', key: 'correlation', label: T('planningInput.correlation'), help: T('planningHelp.correlation'), above: 0, max: 0.95 }],
    solve: ({ correlation, power, alpha }, t) => ({ test: 'correlation', n: Math.max(4, t.pwrRTest({ r: correlation, power, sigLevel: alpha }).n), groups: 1, shown: 'total', fn: 'pwrRTest', values: { 'options.r': correlation, 'options.power': power, 'options.sigLevel': alpha, 'options.alternative': 'two.sided' }, limits: ['planningLimitLinear'] }),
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

// "The same" and "not worse". The difference expected in truth is that of the new one from the usual one; for "not worse" it is
// asked as how much worse, so that the direction that is good is known. A mean can be good or bad when high: only the difference counts.
function trueItem(goal) { return signed(goal === 'same' ? 'trueDifference' : 'trueWorse'); }
// Never −0: it is shown.
function trueGap(goal, answers) { return (goal === 'same' ? given(answers, trueItem(goal)) : -given(answers, trueItem(goal))) || 0; }
function outsideMargin(goal, answers) { return (goal === 'same' ? Math.abs(trueGap(goal, answers)) : -trueGap(goal, answers)) >= answers.margin ? T('planningTrueTooLarge') : null; }
function meanMargin(goal) {
  const fn = goal === 'same' ? 'epiSsequc' : 'epiSsninfc';
  return {
    ratio: true,
    items: [amount('margin', 'margin', 'margin'), amount('sd', 'sd', 'sd'), trueItem(goal)],
    problem: (answers) => outsideMargin(goal, answers),
    solve: ({ margin, sd, power, alpha, ratio, ...rest }, t) => {
      const gap = trueGap(goal, rest);
      const { nTreatUnrounded, nControlUnrounded } = t[fn](gap, 0, sd, margin, { power, alpha, r: ratio });
      return { test: goal === 'same' ? 'means-same' : 'means-not-worse', sizes: [nControlUnrounded, nTreatUnrounded], groups: 2, shown: 'groupSizes', fn, values: { treat: gap, control: 0, sigma: sd, delta: margin, 'options.power': power, 'options.alpha': alpha, 'options.r': ratio }, lines: [T('planningLineMeansZero', { gap })], limits: gap ? [] : ['planningLimitEqual'], rough: Math.min(nTreatUnrounded, nControlUnrounded) < 30 };
    },
  };
}
function shareMargin(goal) {
  const fn = goal === 'same' ? 'epiSsequb' : 'epiSsninfb';
  const newShare = (answers) => answers.share1 + trueGap(goal, answers);
  return {
    ratio: true,
    items: [share('share1', 'shareOld', goal === 'same' ? 'shareExpected' : 'shareGood'), share('margin', 'marginPoints', 'margin'), trueItem(goal)],
    problem: (answers) => outsideMargin(goal, answers) ?? (newShare(answers) > 0 && newShare(answers) < 100 ? null : T('planningShareRange')),
    solve: ({ power, alpha, ratio, ...answers }, t) => {
      const [control, treat, delta] = [answers.share1, newShare(answers), answers.margin].map(percent);
      const { nTreatUnrounded, nControlUnrounded } = t[fn](treat, control, delta, { power, alpha, r: ratio });
      return { test: goal === 'same' ? 'shares-same' : 'shares-not-worse', sizes: [nControlUnrounded, nTreatUnrounded], groups: 2, shown: 'groupSizes', fn, values: { treat, control, delta, 'options.power': power, 'options.alpha': alpha, 'options.r': ratio }, limits: treat === control ? ['planningLimitEqual'] : [], rough: Math.min(nControlUnrounded * Math.min(control, 1 - control), nTreatUnrounded * Math.min(treat, 1 - treat)) < 5 };
    },
  };
}

// The level of the test in percent, per one-sided test for "the same" and "not worse"; how many people the new group has for each of the usual one.
const alphaItem = (goal) => {
  const [name, initial] = { same: ['alphaSame', 5], notWorse: ['alphaOneSided', 2.5] }[goal] ?? ['alpha', 5];
  return { type: 'number', key: 'alpha', label: T('planningInput.' + name), help: T('planningHelp.alpha', { usual: initial }), above: 0, below: 50, optional: true, initial };
};
const RATIO = { type: 'number', key: 'ratio', label: T('planningInput.ratio'), help: T('planningHelp.ratio'), min: 0.1, max: 10, optional: true, initial: 1 };
const DROPOUT = { type: 'number', key: 'dropout', label: T('planningDropout'), help: T('planningDropoutHelp'), min: 0, max: 90 };
const goalOf = (name) => /-(same|notWorse)$/.exec(name)?.[1];

const options = (prefix, values) => values.map((value) => ({ value, label: T(`${prefix}.${value}`), help: T(`${prefix}Help.${value}`) }));

function designOf({ aim, measure, goal }) {
  if (aim === 'relation') return 'relation';
  if (aim === 'more') return 'more-mean';
  if (!measure) return null;
  if (aim === 'two' && measure !== 'time') return goal ? `two-${measure}-${goal}` : null;
  return `${aim}-${measure}`;
}

function resultStep(design, answers, solved, asked) {
  const { precision } = DESIGNS[design];
  const { test, fn, values, groups, shown, twice, rough, sizes } = solved;
  // Groups of the same size: one number for each.
  const [usual, fresh] = (sizes ?? [solved.n, solved.n]).map(whole);
  const equal = !sizes || answers.ratio === 1;
  const n = Math.max(usual, fresh);
  const enrolled = (count) => whole(count / (1 - percent(answers.dropout)));
  const people = (count) => (groups > 1 ? T('planningPeopleGroups', { count, groups, total: count * groups }) : T(twice ? 'planningPeopleTwice' : 'planningPeople', { count }));
  const both = (first, second) => (equal ? people(Math.max(first, second)) : T('planningPeopleUnequal', { usual: first, fresh: second, total: first + second }));
  const goal = goalOf(design);
  const alpha = answers.alpha;
  return {
    id: 'result', test: 'planning-' + test,
    reasons: [T('planningNeeded', { people: both(usual, fresh) }), ...(answers.dropout > 0 ? [T('planningEnrol', { dropout: answers.dropout, people: both(enrolled(usual), enrolled(fresh)) })] : [])],
    // What a paper has to state about the calculation.
    used: [...asked.map((item) => ({ label: item.label, value: answers[item.key] })), ...(precision ? [] : [{ label: T('planningUsedPower'), value: 100 * answers.power }])],
    lines: [T('planningReason.' + test), ...(solved.lines ?? []), T('planningShown.' + shown, { count: equal ? n : { list: [fresh, usual] }, total: equal ? n * groups : usual + fresh })],
    limits: [...(rough ? [T('planningLimitRough')] : []), ...(solved.limits ?? []).map((key) => T(key)), T(precision ? 'planningLimitGuessPrecision' : 'planningLimitGuess'), ...(precision ? [] : [T('planningLimitPosthoc')])],
    note: precision ? T('planningNotePrecision') : T(goal === 'same' ? 'planningNoteSame' : goal ? 'planningNoteNotWorse' : 'planningNoteDifference', goal ? { alpha, level: 100 - 2 * alpha } : { alpha }),
    options: { sound: ['planning-' + test], discouraged: [] },
    open: () => ({ section: 'rs:' + fn, key: 'sig-01', example: { values } }),
  };
}

const INPUTS = ['groupCount', 'share1', 'share2', 'gained', 'lost', 'correlation', 'difference', 'margin', 'sd', 'halfWidth', 'trueDifference', 'trueWorse'];

export const planningFlow = {
  id: 'planning',
  keys: ['aim', 'measure', 'goal', ...INPUTS, 'power', 'dropout', 'alpha', 'ratio'],
  // The values rest on the question of the study, not on each other.
  after: { aim: ['measure', 'goal', ...INPUTS, 'alpha', 'ratio'], measure: ['goal', ...INPUTS, 'alpha'], goal: ['share1', 'share2', 'trueDifference', 'trueWorse', 'alpha'], ...Object.fromEntries([...INPUTS, 'power', 'dropout', 'alpha', 'ratio'].map((key) => [key, []])) },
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
    const open = design.items.findIndex((item) => (given(answers, item) ?? null) === null);
    const problem = open < 0 ? design.problem?.(answers) : null;
    const items = open < 0 ? design.items : design.items.slice(0, open + 1);
    steps.push({ id: 'values', title: T('planningValuesTitle'), items: [{ type: 'note', text: T('planningValuesNote') }, ...items, ...(problem ? [{ type: 'seen', warning: true, status: true, lines: [problem] }] : [])] });
    if (open >= 0 || problem) return steps;

    const power = choice('power', T('planningPowerQuestion'), [{ value: 0.8, label: T('planningPower80') }, { value: 0.9, label: T('planningPower90') }]);
    const conduct = design.precision ? [DROPOUT] : [DROPOUT, alphaItem(goalOf(name)), ...(design.ratio ? [RATIO] : [])];
    steps.push({ id: 'conduct', title: T('planningConductTitle'), items: design.precision ? conduct : [power, ...(answers.power ? conduct : [])] });
    if ((!design.precision && !answers.power) || conduct.some((item) => (given(answers, item) ?? null) === null)) return steps;
    const asked = [...design.items, ...conduct];
    const complete = { ...answers, ...Object.fromEntries(asked.map((item) => [item.key, given(answers, item)])) };

    let solved = null;
    // An extreme value has no solution in the search for n.
    try { solved = design.solve({ ...complete, alpha: percent(complete.alpha) }, rs.tests); } catch { /* said on the card below */ }
    if (!solved || !(solved.sizes ?? [solved.n]).every((n) => Number.isFinite(n) && n > 0)) return [...steps, { id: 'stop', title: T('planningStopTitle'), items: [{ type: 'note', text: T('planningStopValues') }] }];
    return [...steps, resultStep(name, complete, solved, asked)];
  },
};
