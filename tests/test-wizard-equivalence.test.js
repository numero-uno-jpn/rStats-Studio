import test from 'node:test';
import assert from 'node:assert/strict';
import { equivalenceTexts } from '../src/i18n/test-wizard/equivalence.js';
import { equivalenceFlow, notWorseTest } from '../src/services/test-wizard/equivalence.js';
import { cardsFor, explore, flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

// "b" lies about 1 above "a"; "after" about 1 above "before".
const rows = Array.from({ length: 120 }, (_, i) => {
  const base = 20 + Math.sin(i * 1.7) * 2;
  return {
    pid: i + 1, arm: 'ab'[i % 2], dose: 'xyz'[i % 3], score: base + (i % 2) + Math.sin(i * 2.9), before: base, after: base + 1 + Math.sin(i * 2.3) * 1.5, change: Math.sin(i) * 3,
    cured: (i * 7) % 10 < (i % 2 ? 7 : 6) ? 'yes' : 'no', ok1: i % 5 ? 1 : 0, ok2: (i * 3) % 7 ? 1 : 0,
  };
});
rows[3].score = null;
rows[4].after = null;
const dataset = {
  rows,
  variables: [variable('pid', 'integer', 'id'), variable('arm', 'factor', 'nominal', ['a', 'b']), variable('dose', 'factor', 'nominal'), variable('score', 'number', 'continuous'), variable('before', 'number', 'continuous'), variable('after', 'number', 'continuous'),
    variable('change', 'number', 'continuous'), variable('cured', 'factor', 'nominal', ['yes', 'no']), variable('ok1', 'integer', 'nominal'), variable('ok2', 'integer', 'nominal')],
};
const of = (name, arm) => rows.filter((row) => !arm || row.arm === arm).map((row) => row[name]).filter((value) => value !== null);
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const last = (rs, answers) => cardsFor(equivalenceFlow, dataset, rs, answers).at(-1);
const run = (rs, answers, name) => { const step = last(rs, answers); return runOpened(step.open(name ?? step.test), dataset); };
const groups = { outcome: 'v-score', design: 'groups', group: 'v-arm', unit: 'one', belief: 'symmetric' };
const pairs = { outcome: 'v-before', design: 'repeated', second: 'v-after', unit: 'one', belief: 'symmetric', scale: 'difference' };

test('the words: 8 languages, the same parameters', () => {
  for (const [key, list] of Object.entries(equivalenceTexts)) {
    assert.equal(list.length, 8, key);
    const params = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of list) { assert.ok(text.trim(), key); assert.equal(params(text), params(list[0]), `${key}: ${text}`); }
  }
});

test('every way ends well, all methods are reached, and every analysis runs', async () => {
  const rs = await flowAreas(equivalenceFlow);
  const { results, stops, opened } = explore(equivalenceFlow, dataset, rs, { numbers: { margin: [2], ratio: [1.25] }, columns: { outcome: ['score', 'before', 'cured', 'ok1'], group: ['arm'], second: ['after', 'change', 'ok2'] } });
  const names = ['welch', 'rank', 'paired-t', 'paired-rank', 'shares'];
  assert.deepEqual([...results.keys()].sort(), [...names.map((name) => 'equivalence-' + name), 'equivalence-ratio', ...names.map((name) => 'noninferiority-' + name)].sort());
  assert.ok(stops.length);
  for (const [name, analysis] of opened) assert.ok((await runOpened(analysis, dataset)).values !== undefined, name);
  // The ordinary tests of the four designs.
  for (const answers of [{ ...groups, goal: 'same', margin: 2 }, { ...pairs, goal: 'same', margin: 2 }, { ...groups, outcome: 'v-cured', goal: 'same', margin: 10 }, { ...pairs, outcome: 'v-ok1', second: 'v-ok2', goal: 'same', margin: 10 }]) assert.ok((await run(rs, answers, 'equivalence-ordinary')).values);
});

test('equivalence: the values are those of the two one-sided tests', async () => {
  const rs = await flowAreas(equivalenceFlow);
  const [a, b] = [of('score', 'a'), of('score', 'b')];
  const welch = (await run(rs, { ...groups, goal: 'same', margin: 2 })).values;
  const tost = rs.tests.tTOST(a, b, { eqb: 2 });
  welch.confInt.forEach((end, i) => close(end, tost.raw.confInt[i]));
  // The interval lies inside the margin exactly when the TOST is significant.
  for (const margin of [0.5, 0.9, 1.2, 1.5, 1.8, 2.5]) assert.equal(Math.max(...welch.confInt.map(Math.abs)) < margin, rs.tests.tTOST(a, b, { eqb: margin }).pValue < 0.05);
  const [before, after] = ['before', 'after'].map((name) => rows.map((row) => row[name] ?? NaN));
  close((await run(rs, { ...pairs, goal: 'same', margin: 2 })).values.pValue, rs.tests.tTOST(before, after, { eqb: 2, paired: true }).pValue);
  close((await run(rs, { ...pairs, belief: 'skewed', goal: 'same', margin: 2 })).values.pValue, rs.tests.wilcoxTOST(before, after, { eqb: 2, paired: true }).pValue);
  close((await run(rs, { ...pairs, goal: 'same', scale: 'ratio', ratio: 1.25 })).values.pValue, rs.tests.logTOST(before, after, { eqb: 1.25, paired: true }).pValue);
  const cured = (arm) => rows.filter((row) => row.arm === arm && row.cured === 'yes').length;
  close((await run(rs, { ...groups, outcome: 'v-cured', goal: 'same', margin: 15 })).values.pValue, rs.tests.binomDiffEquivalenceTest(cured('a'), 60, cured('b'), 60, { margin: 0.15 }).pValue);
});

test('not worse: all four combinations of the good direction and the new side, on data', async () => {
  const rs = await flowAreas(equivalenceFlow);
  assert.deepEqual(notWorseTest({ better: 'high', newerFirst: true, margin: 2 }), { mu: -2, alternative: 'greater', above: true });
  assert.deepEqual(notWorseTest({ better: 'low', newerFirst: true, margin: 2 }), { mu: 2, alternative: 'less', above: false });
  assert.deepEqual(notWorseTest({ better: 'high', newerFirst: false, margin: 2 }), { mu: 2, alternative: 'less', above: false });
  assert.deepEqual(notWorseTest({ better: 'low', newerFirst: false, margin: 2 }), { mu: -2, alternative: 'greater', above: true });
  const sides = { a: of('score', 'a'), b: of('score', 'b') };
  const complete = rows.filter((row) => row.after !== null);
  for (const belief of ['symmetric', 'skewed']) for (const better of ['high', 'low']) {
    for (const [newer, older] of [['a', 'b'], ['b', 'a']]) {
      // The new side turned so that high is good: it must lie above the old one less the margin.
      const sign = better === 'high' ? 1 : -1;
      const turned = (name) => sides[name].map((value) => sign * value);
      const expected = belief === 'symmetric' ? rs.tests.tTest(turned(newer), turned(older), { mu: -0.5, alternative: 'greater' }) : rs.tests.wilcoxTest(turned(newer), turned(older), { mu: -0.5, alternative: 'greater' });
      const { values } = await run(rs, { ...groups, belief, goal: 'notWorse', better, newer, margin: 0.5 });
      assert.ok(Math.abs(values.pValue - expected.pValue) < 1e-6, [belief, better, newer].join());
      // "b" is higher by about 1: with a margin of 0.5 only the good side is shown not to be worse.
      const good = (newer === 'b') === (better === 'high');
      assert.equal(values.pValue < 0.025, good);
      assert.equal(sign * (mean(sides[newer]) - mean(sides[older])) > 0, good);
    }
    for (const [newer, older] of [['before', 'after'], ['after', 'before']]) {
      const sign = better === 'high' ? 1 : -1;
      const turned = (name) => complete.map((row) => sign * row[name]);
      const options = { mu: -0.5, alternative: 'greater', paired: true };
      const expected = belief === 'symmetric' ? rs.tests.tTest(turned(newer), turned(older), options) : rs.tests.wilcoxTest(turned(newer), turned(older), options);
      const { values } = await run(rs, { ...pairs, belief, goal: 'notWorse', better, newer: 'v-' + newer, margin: 0.5 });
      assert.ok(Math.abs(values.pValue - expected.pValue) < 1e-6, [belief, better, newer].join());
      assert.equal(values.pValue < 0.025, (newer === 'after') === (better === 'high'));
    }
  }
});

test('not worse, shares: new − old, whatever the order of the groups; the words name the right end', async () => {
  const rs = await flowAreas(equivalenceFlow);
  const count = (arm, level) => rows.filter((row) => row.arm === arm && row.cured === level).length;
  for (const [newer, older] of [['a', 'b'], ['b', 'a']]) for (const [level, better] of [['yes', 'high'], ['no', 'low']]) {
    const answers = { ...groups, outcome: 'v-cured', goal: 'notWorse', level, better, newer, margin: 10 };
    const { values } = await run(rs, answers);
    assert.deepEqual(values.confInt, rs.tests.binomDiffCI(count(newer, level), 60, count(older, level), 60, { method: 'mn' }).confInt);
    const [line] = last(rs, answers).lines;
    assert.equal(line.key, better === 'high' ? 'equivalenceLineShareAbove' : 'equivalenceLineShareBelow');
    assert.deepEqual([line.params.newer, line.params.older, line.params.limit], [newer, older, better === 'high' ? -0.1 : 0.1]);
  }
  // Counting the cured (good) or the others (bad) gives the same answer.
  const [cured, not] = await Promise.all([['yes', 'high'], ['no', 'low']].map(([level, better]) => run(rs, { ...groups, outcome: 'v-cured', goal: 'notWorse', level, better, newer: 'b', margin: 10 })));
  close(cured.values.confInt[0], -not.values.confInt[1]);
  // The same people: the shares of 1.
  const paired = await run(rs, { ...pairs, outcome: 'v-ok1', second: 'v-ok2', goal: 'notWorse', better: 'high', newer: 'v-ok2', margin: 10 });
  close(paired.values.pValue, rs.tests.tTest(of('ok2'), of('ok1'), { paired: true, mu: -0.1, alternative: 'greater' }).pValue);
});

test('the margin is asked before the shape, with no figure; three groups are explained', async () => {
  const rs = await flowAreas(equivalenceFlow);
  const steps = cardsFor(equivalenceFlow, dataset, rs, { ...groups, goal: 'same', margin: 2 });
  assert.deepEqual(steps.map((step) => step.id), ['outcome', 'design', 'unit', 'goal', 'margin', 'nature', 'result']);
  assert.equal(steps[4].data, undefined);
  const design = cardsFor(equivalenceFlow, dataset, rs, { outcome: 'v-score', design: 'groups' }).at(-1);
  assert.deepEqual(design.items.find((item) => item.key === 'group').options.map((option) => option.label).includes('dose'), false);
  assert.ok(design.items.some((item) => item.type === 'note' && item.text.params.names.list.includes('dose')));
});

test('odd data: nothing is thrown, and no way is a dead end', async () => {
  const rs = await flowAreas(equivalenceFlow);
  const variables = [variable('g', 'text', 'nominal'), variable('x', 'number', 'continuous'), variable('y', 'number', 'continuous'), variable('w', 'text', 'nominal'), variable('z', 'text', 'nominal')];
  const make = (length, row) => ({ variables, rows: Array.from({ length }, (_, i) => row(i)) });
  const sets = [
    { variables: [], rows: [] }, make(0, () => ({})), make(5, () => ({ g: null, x: null, y: null, w: null, z: null })), make(5, () => ({ g: 'a', x: 1, y: 1, w: 'p', z: 'p' })),
    make(3, (i) => ({ g: 'ab'[i % 2], x: i, y: i, w: 'pq'[i % 2], z: 'pq'[i % 2] })), make(12, (i) => ({ g: i < 10 ? 'a' : 'b', x: i < 10 ? i : null, y: i + 1, w: 'pq'[i % 2], z: 'qp'[i % 2] })),
    make(12, (i) => ({ g: 'ab'[i % 2], x: i % 3 ? 1 : 0, y: i % 4 ? 1 : 0, w: 'pq'[i % 2], z: 'pq'[(i >> 1) % 2] })), make(12, (i) => ({ g: 'ab'[i % 2], x: [0, 0, 1, 2][i % 4], y: -i, w: 'p', z: null })),
  ];
  for (const data of sets) {
    const { opened } = explore(equivalenceFlow, data, rs, { numbers: { margin: [2], ratio: [1.2] } });
    for (const [name, analysis] of opened) assert.ok((await runOpened(analysis, data)).values !== undefined, name);
  }
});
