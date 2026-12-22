import test from 'node:test';
import assert from 'node:assert/strict';
import { metaTexts } from '../src/i18n/test-wizard/meta.js';
import { metaFlow } from '../src/services/test-wizard/meta.js';
import { explore, flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

const rows = Array.from({ length: 11 }, (_, i) => ({
  study: 'S' + (i + 1), n1: 30 + i * 5, m1: 10 + Math.sin(i), sd1: 2 + i / 10, n2: 32 + i * 4, m2: 9 + Math.cos(i * 2) / 2, sd2: 2.2, e1: i < 2 ? 0 : 3 + i, e2: i === 0 ? 0 : 6 + i,
  t1: 100 + i * 20, t2: 110 + i * 15, r: 0.3 + Math.sin(i) / 5, yi: Math.sin(i) / 4 + 0.2, sei: 0.1 + i / 50,
}));
const variables = [variable('study', 'text', 'nominal'), ...['n1', 'n2', 'e1', 'e2', 't1', 't2'].map((name) => variable(name, 'integer', 'continuous')), ...['m1', 'sd1', 'm2', 'sd2', 'r', 'yi', 'sei'].map((name) => variable(name, 'number', 'continuous'))];
const dataset = { rows, variables };
const column = (name, from = rows) => from.map((row) => row[name]);
const KINDS = {
  means: { mean1: 'm1', sd1: 'sd1', n1: 'n1', mean2: 'm2', sd2: 'sd2', n2: 'n2' }, counts: { event1: 'e1', n1: 'n1', event2: 'e2', n2: 'n2' }, rates: { event1: 'e1', time1: 't1', event2: 'e2', time2: 't2' },
  effect: { effect: 'yi', se: 'sei' }, mean: { mean: 'm1', sd: 'sd1', n: 'n1' }, proportion: { event: 'e1', n: 'n1' }, rate: { event: 'e1', time: 't1' }, correlation: { r: 'r', n: 'n1' },
};
const answersFor = (kind, rest) => ({ kind, ...Object.fromEntries(Object.entries(KINDS[kind]).map(([field, name]) => [field, 'v-' + name])), study: 'v-study', ...rest });
const last = (rs, answers, data = dataset) => metaFlow.steps({ dataset: data, rs, answers }).at(-1);
const HK = { methodRandomCi: 'HK', methodTau: 'REML' };

test('every way ends well, and every analysis it opens runs', async () => {
  const rs = await flowAreas(metaFlow);
  const kinds = { ...metaFlow, steps: (ctx) => metaFlow.steps(ctx) };
  const names = new Set();
  for (const [kind, fields] of Object.entries(KINDS)) {
    // Only the ways of this kind: its columns are the ones offered.
    const one = { ...kinds, steps: (ctx) => metaFlow.steps({ ...ctx, answers: { ...ctx.answers, kind } }) };
    const { results, opened } = explore(one, dataset, rs, { columns: Object.fromEntries(Object.entries(fields).map(([field, name]) => [field, [name]])) });
    [...opened.keys()].forEach((name) => names.add(name));
    assert.ok(results.size, kind);
    for (const [name, analysis] of opened) {
      const { text } = await runOpened(analysis, dataset).catch((error) => { throw new Error(`${kind} ${name}: ${error.message}`); });
      assert.match(text, /Random effects model/, name);
      assert.match(text, /CI of the random effects\s+HK/, name);
    }
  }
  assert.deepEqual([...names].sort(), ['meta-correlation', 'meta-freeman-tukey', 'meta-generic', 'meta-glmm', 'meta-ird', 'meta-irr', 'meta-logit', 'meta-md', 'meta-mean', 'meta-or', 'meta-rate', 'meta-rd', 'meta-rr', 'meta-smd']);
});

test('the analyses give the values of rStats.js', async () => {
  const rs = await flowAreas(metaFlow);
  const t = rs.tests;
  const [n1, m1, sd1, n2, m2, sd2, e1, e2, t1, t2] = ['n1', 'm1', 'sd1', 'n2', 'm2', 'sd2', 'e1', 'e2', 't1', 't2'].map((name) => column(name));
  const cases = [
    [answersFor('means', { measure: 'same' }), 'meta-md', () => t.metacont(n1, m1, sd1, n2, m2, sd2, { ...HK, sm: 'MD' })],
    [answersFor('means', { measure: 'different' }), 'meta-smd', () => t.metacont(n1, m1, sd1, n2, m2, sd2, { ...HK, sm: 'SMD' })],
    [answersFor('counts', { measure: 'followed' }), 'meta-rr', () => t.metabin(e1, n1, e2, n2, { ...HK, sm: 'RR' })],
    [answersFor('counts', { measure: 'case-control' }), 'meta-or', () => t.metabin(e1, n1, e2, n2, { ...HK, sm: 'OR' })],
    [answersFor('rates'), 'meta-irr', () => t.metainc(e1, t1, e2, t2, { ...HK, sm: 'IRR' })],
    [answersFor('proportion'), 'meta-glmm', () => t.metapropGlmm(e1, n1, { methodRandomCi: 'HK' })],
    [answersFor('rate'), 'meta-rate', () => t.metarate(e1, t1, HK)],
    [answersFor('mean'), 'meta-mean', () => t.metamean(n1, m1, sd1, HK)],
    [answersFor('correlation'), 'meta-correlation', () => t.metacor(column('r'), n1, HK)],
    [answersFor('effect', { measure: 'difference' }), 'meta-generic', () => t.metagen(column('yi'), column('sei'), HK)],
  ];
  for (const [answers, name, expected] of cases) {
    const step = last(rs, answers);
    assert.equal(step.test, name);
    const { values } = await runOpened(step.open(name), dataset);
    const wanted = expected();
    for (const key of ['TE.random', 'lower.random', 'upper.random']) assert.equal(values[key], wanted[key], `${name} ${key}`);
    assert.ok(Number.isFinite(values['TE.random']), name);
  }
  const logs = last(rs, answersFor('effect', { measure: 'log' })).open('meta-generic');
  assert.equal(logs.settings.metaExponentiate, true);
});

test('what the data show: few studies, zero events, impossible rows, a name twice', async () => {
  const rs = await flowAreas(metaFlow);
  const lines = (answers, data) => last(rs, answers, data).lines.map((line) => line.key);
  const counts = answersFor('counts', { measure: 'followed' });
  assert.deepEqual(lines(counts), ['metaStudies', 'metaZero', 'metaZeroBoth', 'metaNext']);
  assert.deepEqual(lines(counts, { rows: rows.slice(2, 5), variables }), ['metaStudies', 'metaFew', 'metaNextFew']);
  const wrong = last(rs, { ...counts, event1: 'v-n1', n1: 'v-e1' });
  assert.equal(wrong.id, 'columns');
  assert.equal(wrong.items.at(-1).lines.at(-1).key, 'metaImpossible.counts');
  assert.equal(last(rs, { ...counts, event1: 'v-n1' }).items.at(-1).lines[0].key, 'metaSameColumn');
  const twice = { rows: rows.map((row, i) => (i === 3 ? { ...row, study: 'S3' } : row)), variables };
  assert.equal(last(rs, counts, twice).id, 'repeated');
  assert.equal(last(rs, { ...counts, repeated: 'same' }, twice).id, 'stop');
  assert.equal(last(rs, { ...counts, repeated: 'different' }, twice).id, 'result');
  // A missing number leaves the study out, here and in the analysis.
  const missing = { rows: rows.map((row, i) => (i === 4 ? { ...row, e2: null } : row)), variables };
  const step = last(rs, { ...counts, test: 'meta-rd' }, missing);
  assert.equal(step.lines[0].params.count, 10);
  assert.equal((await runOpened(step.open('meta-rd'), missing)).values.k, 10);
});

test('odd data do not throw', async () => {
  const rs = await flowAreas(metaFlow);
  const blank = rows.map((row) => Object.fromEntries(Object.keys(row).map((key) => [key, null])));
  for (const data of [[], blank, rows.slice(0, 1), rows.map(() => ({ ...rows[0] })), rows.map((row) => ({ ...row, n1: 'x' }))]) {
    for (const kind of Object.keys(KINDS)) for (const measure of ['same', 'followed', 'log', 'unsure', undefined]) for (const repeated of ['different', undefined]) {
      assert.ok(metaFlow.steps({ dataset: { rows: data, variables }, rs, answers: answersFor(kind, { measure, repeated }) }).length);
    }
  }
  assert.equal(metaFlow.steps({ dataset: { rows: [], variables: [] }, rs, answers: { kind: 'means' } }).at(-1).id, 'columns');
});

test('the words: 8 languages with the same params, translated', () => {
  for (const [key, list] of Object.entries(metaTexts)) {
    assert.ok(key.startsWith('meta') || key.startsWith('testWizardTest.'), key);
    assert.equal(list.length, 8, key);
    const params = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of list) { assert.ok(text.trim(), key); assert.equal(params(text), params(list[0]), `${key}: ${text}`); }
    assert.notEqual(list[0], list[1], key);
    assert.doesNotMatch(list[1], /[（）：]/, key);
  }
});
