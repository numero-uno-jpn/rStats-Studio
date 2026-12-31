import test from 'node:test';
import assert from 'node:assert/strict';
import { wizardTextWriter } from '../src/i18n/test-wizard.js';
import { planningTexts } from '../src/i18n/test-wizard/planning.js';
import { planningFlow } from '../src/services/test-wizard/planning.js';
import { cardsFor, explore, flowAreas, runOpened } from './helpers/wizard-harness.js';

const empty = { variables: [], rows: [] };
const last = (rs, answers) => cardsFor(planningFlow, empty, rs, { dropout: 0, power: 0.8, ...answers }).at(-1);
const run = async (rs, answers) => { const step = last(rs, answers); return (await runOpened(step.open(step.test), empty)).values; };
const numberOf = (step) => step.reasons.map((reason) => reason.params.people.params);

test('the words: 8 languages, the same parameters', () => {
  for (const [key, list] of Object.entries(planningTexts)) {
    assert.equal(list.length, 8, key);
    const params = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of list) { assert.ok(text.trim(), key); assert.equal(params(text), params(list[0]), `${key}: ${text}`); }
  }
});

test('without any data every way ends in a number of people, and the calculations run', async () => {
  const rs = await flowAreas(planningFlow);
  const { results, stops, opened } = explore(planningFlow, empty, rs, { numbers: { groupCount: [3], share1: [30], share2: [20], gained: [20], lost: [5], correlation: [0.3], difference: [5], margin: [5], sd: [10], halfWidth: [4], dropout: [0, 10] } });
  assert.deepEqual([...results.keys()].sort(), ['means', 'shares', 'means-same', 'means-not-worse', 'shares-same', 'shares-not-worse', 'time', 'anova', 'paired-mean', 'paired-share', 'correlation', 'estimate-mean', 'estimate-share'].map((name) => 'planning-' + name).sort());
  assert.equal(stops.length, 0);
  for (const [name, analysis] of opened) assert.ok((await runOpened(analysis, empty)).values, name);
});

test('the numbers are those of rStats.js and agree with the opened analysis', async () => {
  const rs = await flowAreas(planningFlow);
  const t = rs.tests;
  const cases = [
    // Textbook values: d = 0.5 needs 64 per group; r = 0.3 needs 85.
    [{ aim: 'two', measure: 'mean', goal: 'difference', difference: 5, sd: 10 }, 64, (v) => v.n, t.powerTTest({ delta: 0.5, power: 0.8 }).n],
    [{ aim: 'two', measure: 'share', goal: 'difference', share1: 30, share2: 20 }, 294, (v) => v.n, t.powerPropTest({ p1: 0.3, p2: 0.2, power: 0.8 }).n],
    [{ aim: 'two', measure: 'mean', goal: 'same', margin: 5, sd: 10 }, 69, (v) => v.nTreat, Math.ceil(t.twoSampleMeanEquivalence(0.05, 0.2, 10, 1, 5, 0))],
    [{ aim: 'two', measure: 'mean', goal: 'notWorse', margin: 5, sd: 10 }, 63, (v) => v.nTreat, Math.ceil(t.twoSampleMeanNis(0.025, 0.2, 10, 1, -5, 0))],
    [{ aim: 'two', measure: 'share', goal: 'same', share1: 80, margin: 10 }, 275, (v) => v.nControl, Math.ceil(t.twoSampleProportionEquivalence(0.05, 0.2, 0.8, 0.8, 1, 0, 0.1))],
    [{ aim: 'two', measure: 'share', goal: 'notWorse', share1: 80, margin: 10 }, 252, (v) => v.nControl, Math.ceil(t.twoSampleProportionNis(0.025, 0.2, 0.8, 0.8, 1, 0, -0.1))],
    [{ aim: 'two', measure: 'time', share1: 30, share2: 20 }, 296, (v) => v.nE, t.ssizeCT(0.8, 1, 0.2, 0.3, Math.log(0.8) / Math.log(0.7)).nE],
    [{ aim: 'paired', measure: 'mean', difference: 5, sd: 10 }, 34, (v) => v.n, t.powerTTest({ delta: 5, sd: 10, power: 0.8, type: 'paired' }).n],
    [{ aim: 'paired', measure: 'share', gained: 20, lost: 10 }, 249, (v) => v.npairs, t.ssizePaired2x2(0.2, 0.1, 0.8).npairs],
    [{ aim: 'paired', measure: 'share', gained: 9, lost: 10 }, 14911, (v) => v, t.mcnemarSampleSize(0.05, 0.2, 0.9, 0.19)],
    [{ aim: 'relation', correlation: 0.3 }, 85, (v) => v.n, t.pwrRTest({ r: 0.3, power: 0.8 }).n],
    [{ aim: 'estimate', measure: 'mean', sd: 12, halfWidth: 3 }, 62, (v) => v, 62],
    [{ aim: 'estimate', measure: 'share', share1: 20, halfWidth: 5 }, 246, (v) => v, 246],
  ];
  for (const [answers, count, read, expected] of cases) {
    const shown = read(await run(rs, answers));
    assert.ok(Math.abs(shown - expected) <= 1e-6 * expected, `${JSON.stringify(answers)}: ${shown} ≠ ${expected}`);
    assert.equal(numberOf(last(rs, answers))[0].count, count, JSON.stringify(answers));
    assert.equal(Math.ceil(shown - 1e-9), count, JSON.stringify(answers));
  }
  // The planned size has the planned power, and Cohen's f is that of the means lowest, middle, highest.
  assert.ok(t.powerTTest({ n: 64, delta: 5, sd: 10 }).power >= 0.8);
  const anova = await run(rs, { aim: 'more', groupCount: 4, difference: 6, sd: 10 });
  const means = [-3, 0, 0, 3];
  assert.ok(Math.abs(anova.f - Math.sqrt(means.reduce((sum, value) => sum + value * value, 0) / 4) / 10) < 1e-12);
  assert.ok(Math.abs(anova.n - t.powerAnovaTest({ groups: 4, betweenVar: 6, withinVar: 100, power: 0.8 }).n) < 1e-3);
});

test('dropouts, per group and in all; the words', async () => {
  const rs = await flowAreas(planningFlow);
  const step = last(rs, { aim: 'two', measure: 'mean', goal: 'difference', difference: 5, sd: 10, dropout: 10 });
  assert.deepEqual(numberOf(step), [{ count: 64, groups: 2, total: 128 }, { count: 72, groups: 2, total: 144 }]);
  const write = wizardTextWriter('ja');
  assert.match(write(step.reasons[1]), /1 群 72 人、2 群の合計で 144 人/);
  assert.match(write(step.lines), /1 群あたり/);
  assert.match(write(step.limits), /終わった研究の結果から検出力/);
  assert.equal(numberOf(last(rs, { aim: 'relation', correlation: 0.3 })).length, 1);
});

test('values without a solution are explained and can be corrected', async () => {
  const rs = await flowAreas(planningFlow);
  const same = last(rs, { aim: 'two', measure: 'share', goal: 'difference', share1: 30, share2: 30 });
  assert.equal(same.id, 'values');
  assert.equal(same.items.at(-1).lines[0].key, 'planningSamePercents');
  assert.equal(last(rs, { aim: 'paired', measure: 'share', gained: 10, lost: 10 }).items.at(-1).lines[0].key, 'planningSameChanges');
  assert.equal(last(rs, { aim: 'paired', measure: 'share', gained: 70, lost: 40 }).items.at(-1).lines[0].key, 'planningTooManyChanges');
  assert.equal(last(rs, { aim: 'more', groupCount: 3, difference: 1000, sd: 1 }).id, 'stop');
  assert.equal(last(rs, { aim: 'more', groupCount: 3, difference: 1e-9, sd: 1 }).id, 'stop');
  // Extreme values: a number or an explanation, nothing thrown.
  const extremes = { groupCount: [3, 20], share1: [0.001, 99.999], share2: [0.002, 50], gained: [0.01, 99], lost: [0.02, 1], correlation: [0.0001, 0.95], difference: [1e-9, 1e9], margin: [1e-6, 99], sd: [1e-9, 1e9], halfWidth: [1e-6, 99], dropout: [90] };
  for (const [name, analysis] of explore(planningFlow, empty, rs, { numbers: extremes }).opened) assert.ok((await runOpened(analysis, empty)).values !== undefined, name);
});

test('not worse and the same: the difference expected in truth, the level and unequal groups', async () => {
  const rs = await flowAreas(planningFlow);
  const t = rs.tests;
  const base = { aim: 'two', measure: 'mean', goal: 'notWorse', margin: 5, sd: 10 };
  const each = (step) => numberOf(step)[0];
  assert.equal(each(last(rs, base)).count, 63);
  // Worse by 2 needs far more people, better by 2 fewer.
  assert.equal(each(last(rs, { ...base, trueWorse: 2 })).count, 175);
  assert.equal(each(last(rs, { ...base, trueWorse: -2 })).count, 33);
  assert.equal(each(last(rs, { ...base, goal: 'same', trueDifference: 2 })).count, each(last(rs, { ...base, goal: 'same', trueDifference: -2 })).count);
  // Expected as large as the margin: no number of people is enough.
  assert.equal(last(rs, { ...base, trueWorse: 5 }).items.at(-1).lines[0].key, 'planningTrueTooLarge');
  assert.equal(last(rs, { ...base, goal: 'same', trueDifference: -6 }).items.at(-1).lines[0].key, 'planningTrueTooLarge');
  const shares = { aim: 'two', measure: 'share', goal: 'notWorse', share1: 80, margin: 10 };
  assert.equal(each(last(rs, { ...shares, trueWorse: 5 })).count, 1091);
  assert.equal(last(rs, { ...shares, share1: 98, trueWorse: -5 }).items.at(-1).lines[0].key, 'planningShareRange');
  // Two to one: the sizes of rStats.js, and the opened analysis has the same.
  const { usual, fresh, total } = each(last(rs, { ...base, ratio: 2 }));
  const unequal = t.epiSsninfc(0, 0, 10, 5, { power: 0.8, alpha: 0.025, r: 2 });
  assert.deepEqual([usual, fresh, total], [unequal.nControl, unequal.nTreat, unequal.nControl + unequal.nTreat]);
  const opened = await run(rs, { ...base, ratio: 2, trueWorse: 1, alpha: 1 });
  const expected = t.epiSsninfc(-1, 0, 10, 5, { power: 0.8, alpha: 0.01, r: 2 });
  assert.deepEqual([opened.nTreat, opened.nControl], [expected.nTreat, expected.nControl]);
  const events = await run(rs, { aim: 'two', measure: 'time', share1: 30, share2: 20, ratio: 2, alpha: 1 });
  assert.deepEqual([events.nE, events.nC], [604, 302]);
});

test('the level of the test enters every calculation, and the values used are listed', async () => {
  const rs = await flowAreas(planningFlow);
  const write = wizardTextWriter('en');
  const designs = [
    { aim: 'two', measure: 'mean', goal: 'difference', difference: 5, sd: 10 }, { aim: 'two', measure: 'share', goal: 'difference', share1: 30, share2: 20 },
    { aim: 'two', measure: 'mean', goal: 'same', margin: 5, sd: 10 }, { aim: 'two', measure: 'share', goal: 'notWorse', share1: 80, margin: 10 },
    { aim: 'two', measure: 'time', share1: 30, share2: 20 }, { aim: 'more', groupCount: 4, difference: 6, sd: 10 }, { aim: 'paired', measure: 'mean', difference: 5, sd: 10 },
    { aim: 'paired', measure: 'share', gained: 20, lost: 10 }, { aim: 'paired', measure: 'share', gained: 9, lost: 10 }, { aim: 'relation', correlation: 0.3 },
  ];
  for (const design of designs) {
    const [usual, strict] = [last(rs, design), last(rs, { ...design, alpha: 1 })];
    assert.ok(numberOf(strict)[0].count > numberOf(usual)[0].count, JSON.stringify(design));
    assert.match(write(strict.note), /1%/);
    const used = strict.used.map(({ label, value }) => `${write(label)}: ${write(value)}`);
    assert.ok(used.includes('Power (%): 80'));
    assert.ok(used.some((text) => /level.*: 1$/i.test(text)));
    for (const value of Object.values(design)) if (typeof value === 'number') assert.ok(strict.used.some((item) => item.value === value), JSON.stringify(design));
    // The analysis that opens has the same number.
    const values = await run(rs, { ...design, alpha: 1 });
    const n = typeof values === 'number' ? values : values.n ?? values.npairs ?? Math.max(values.nE ?? 0, values.nC ?? 0, values.nTreat ?? 0, values.nControl ?? 0);
    assert.equal(Math.ceil(n - 1e-9), numberOf(strict)[0].count, JSON.stringify(design));
  }
  // A field with an impossible number holds the result back; another goal starts with its own usual level.
  assert.equal(last(rs, { ...designs[0], alpha: null }).id, 'conduct');
  assert.equal(last(rs, { ...designs[2], trueDifference: null }).id, 'values');
  assert.ok(planningFlow.after.goal.includes('alpha'));
});
