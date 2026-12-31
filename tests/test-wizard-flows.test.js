import test from 'node:test';
import assert from 'node:assert/strict';
import { testWizardTexts, wizardTextFiles, wizardTextWriter } from '../src/i18n/test-wizard.js';
import { changeAnswer, T } from '../src/services/test-wizard/flow.js';
import { flowOf, flows, flowSteps, OTHER_ANALYSES, wizardSteps } from '../src/services/test-wizard/index.js';
import { analysisModuleFor } from '../src/analyses/registry.js';
import { groupsFlow } from '../src/services/test-wizard/groups.js';
import { equivalenceFlow } from '../src/services/test-wizard/equivalence.js';
import { oneSampleFlow } from '../src/services/test-wizard/one-sample.js';
import { explore, flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

const rows = Array.from({ length: 48 }, (_, i) => ({ pid: i + 1, arm: 'abc'[i % 3], sex: i % 2 ? 'm' : 'f', x: 20 + Math.sin(i * 1.7) * 3 + (i % 3), y: 21 + Math.sin(i * 2.3) * 3, grade: 1 + (i * 7) % 5, cured: (i * 7) % 5 < 2 ? 'yes' : 'no' }));
const dataset = { rows, variables: [variable('pid', 'integer', 'id'), variable('arm', 'factor', 'nominal', ['a', 'b', 'c']), variable('sex', 'factor', 'nominal', ['f', 'm']), variable('x', 'number', 'continuous'), variable('y', 'number', 'continuous'), variable('grade', 'integer', 'ordinal'), variable('cured', 'factor', 'nominal', ['yes', 'no'])] };
const column = (name) => rows.map((row) => row[name]);

test('the words: 8 languages each, no key in two files, every purpose named', () => {
  assert.equal(wizardTextFiles.reduce((sum, file) => sum + Object.keys(file).length, 0), Object.keys(testWizardTexts).length);
  for (const [key, list] of Object.entries(testWizardTexts)) {
    assert.equal(list.length, 8, key);
    const params = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of list) { assert.ok(text.trim(), key); assert.equal(params(text), params(list[0]), `${key}: ${text}`); }
    assert.equal(new Set([list[0], list[1]]).size, 2, key + ' is not translated into Japanese');
  }
  const purposes = wizardSteps({ dataset, answers: {}, rs: {} })[0].items[0].options;
  assert.deepEqual(purposes.map((item) => item.value), [...flows.map((flow) => flow.id), 'other']);
  for (const item of purposes) for (const text of [item.label, item.help]) assert.ok(testWizardTexts[text.key], text.key);
  for (const [section, key] of OTHER_ANALYSES) { assert.ok(analysisModuleFor(section), section); assert.ok(testWizardTexts[key], key); }
  assert.equal(wizardTextWriter('de')(T('tableOneWizardSeeSmall', { n: 1234.5678 })).includes('1.235'), true);
});

test('the rows left out for an empty cell are counted, by group too; empty rows are nobody', async () => {
  const rs = await flowAreas(oneSampleFlow);
  const some = { ...dataset, rows: [...rows.map((row, i) => ({ ...row, x: i % 3 === 0 && i < 9 ? null : row.x, arm: i === 1 ? '' : row.arm })), {}] };
  const seen = (flow, answers) => flow.steps({ dataset: some, rs, answers }).find((step) => step.id === 'unit').items[0].lines;
  const counts = (lines) => [lines[0].params.count, lines.find(({ key }) => key === 'regressionSeeMissing')?.params.count];
  assert.deepEqual(counts(seen(oneSampleFlow, { outcome: 'v-x' })), [45, 3]);
  const groups = seen(groupsFlow, { outcome: 'v-x', design: 'groups', group: 'v-arm' });
  assert.deepEqual(counts(groups), [44, 4]);
  assert.equal(groups.find(({ key }) => key === 'testWizardMissingByGroup').params.groups, 'a: 3 · b: 0 · c: 0');
  assert.deepEqual(counts(seen(groupsFlow, { outcome: 'v-x', design: 'repeated', repeated: ['v-y'] })), [45, 3]);
  assert.deepEqual(counts(seen(equivalenceFlow, { outcome: 'v-x', design: 'groups', group: 'v-sex' })), [45, 3]);
  // Nothing missing: no line.
  assert.equal(oneSampleFlow.steps({ dataset, rs, answers: { outcome: 'v-x' } }).find((step) => step.id === 'unit').items[0].lines.some(({ key }) => key === 'regressionSeeMissing'), false);
});

test('changing an answer takes back the later ones', () => {
  const flow = { keys: ['a', 'b', 'c'], after: { b: [] } };
  assert.deepEqual(changeAnswer(flow, { a: 1, b: 2, c: 3, test: 't' }, 'a', 5), { a: 5 });
  assert.deepEqual(changeAnswer(flow, { a: 1, b: 2, c: 3, test: 't' }, 'b', 5), { a: 1, b: 5, c: 3 });
  assert.deepEqual(changeAnswer(flow, { a: 1, b: 2, c: 3 }, 'test', 't'), { a: 1, b: 2, c: 3, test: 't' });
  assert.deepEqual(changeAnswer(flow, { a: 1, b: 2, c: 3 }, 'c', undefined), { a: 1, b: 2 });
});

test('one group and a fixed value: every way ends well and runs; the values are those of rStats.js', async () => {
  const rs = await flowAreas(oneSampleFlow);
  const { results, opened } = explore(oneSampleFlow, dataset, rs, { numbers: { reference: [30] }, columns: { outcome: ['x', 'grade', 'cured'] } });
  assert.deepEqual([...results.keys()].sort(), ['binom', 'one-sample-signed-rank', 'one-sample-t']);
  const answers = { outcome: 'v-x', unit: 'one', belief: 'symmetric', reference: 20 };
  const open = (test, rest = {}) => runOpened(oneSampleFlow.steps({ dataset, rs, answers: { ...answers, ...rest } }).at(-1).open(test), dataset);
  assert.equal((await open('one-sample-t')).values.pValue, rs.tests.tTest(column('x'), { mu: 20 }).pValue);
  assert.equal((await open('one-sample-signed-rank')).values.pValue, rs.tests.wilcoxTest(column('x'), { mu: 20 }).pValue);
  const cured = column('cured').filter((value) => value === 'yes').length;
  const binom = await open('binom', { outcome: 'v-cured', level: 'yes', reference: 25 });
  // R: binom.test(19, 48, 0.25)
  assert.equal(cured, 19);
  assert.ok(Math.abs(binom.proportionTest.values.pValue - 0.0286553923224) < 1e-10);
  assert.match(binom.text, /binomial/i);
  assert.ok(opened.size);
});

test('groups: every way ends well; each group against the control runs with the control first', async () => {
  const rs = await flowAreas(groupsFlow);
  const { results, opened } = explore(groupsFlow, dataset, rs, { columns: { outcome: ['x', 'grade', 'cured'], group: ['arm', 'sex'] }, several: { repeated: [['y'], ['y']] } });
  for (const name of ['welch-t', 'welch-anova', 'dunnett', 'brunner-munzel', 'kruskal-wallis', 'dunn-control', 'jonckheere', 'n-1-chisq', 'chisq', 'cochran-armitage', 'paired-t', 'signed-rank']) assert.ok(results.has(name), name);
  for (const [name, analysis] of opened) assert.ok((await runOpened(analysis, dataset)).values, name);
  const answers = { outcome: 'v-x', design: 'groups', group: 'v-arm', unit: 'one', belief: 'symmetric', pairs: 'control', control: 'b' };
  const analysis = groupsFlow.steps({ dataset, rs, answers }).at(-1).open('dunnett');
  assert.equal(analysis.settings.controlGroup, 'b');
  const { control } = await runOpened(analysis, dataset);
  const direct = rs.tests.dunnettTest(column('x'), column('arm'), { alternative: 'two.sided', levels: { g: ['b', 'a', 'c'] } });
  assert.deepEqual(control.pairs.map(({ group1, group2 }) => [group1, group2]), [['b', 'a'], ['b', 'c']]);
  assert.deepEqual(control.pairs.map(({ pValue }) => pValue), direct.pValue.map(([p]) => p));
});

test('numbers with few different values: the wizard asks what they stand for, and goes by the answer', async () => {
  const dataset = {
    rows: Array.from({ length: 60 }, (_, i) => ({ falls: (i * 7) % 5, later: (i * 11) % 4, sex: i % 2 ? 'm' : 'f', age: 40 + ((i * 13) % 37) })),
    variables: [variable('falls', 'integer', 'nominal'), variable('later', 'integer', 'nominal'), variable('sex', 'factor', 'nominal', ['f', 'm']), variable('age', 'integer', 'continuous')],
  };
  const last = async (purpose, answers) => flowSteps(flowOf(purpose), { dataset, answers, rs: await flowAreas(flowOf(purpose)) }).at(-1);
  const regression = { outcome: 'v-falls', unit: 'one', factors: ['v-sex', 'v-age'] };
  assert.equal((await last('regression', regression)).id, 'scale');
  assert.equal((await last('regression', { ...regression, 'scale.v-falls': 'continuous' })).id, 'measure');
  assert.equal((await last('regression', { ...regression, 'scale.v-falls': 'continuous', measure: 'count', exposure: 'same' })).test, 'quasi-poisson');
  assert.equal((await last('regression', { ...regression, 'scale.v-falls': 'nominal' })).test, 'multinomial');
  // One group: codes cannot be compared with a value; the way on is another purpose.
  const stop = await last('one-sample', { outcome: 'v-falls', 'scale.v-falls': 'nominal' });
  assert.deepEqual([stop.id, stop.go[0].purpose], ['stop', 'groups']);
  // The other measurement may have few different numbers as well.
  const repeated = (await last('groups', { outcome: 'v-falls', 'scale.v-falls': 'continuous', design: 'repeated' })).items.find((item) => item.key === 'repeated');
  assert.ok(repeated.options.some((one) => one.name === 'later'));
  // Another answer takes back what rested on it, and only that.
  assert.deepEqual(changeAnswer(flowOf('regression'), { ...regression, 'scale.v-falls': 'continuous', measure: 'count' }, 'scale.v-falls', 'ordinal'), { outcome: 'v-falls', unit: 'one', 'scale.v-falls': 'ordinal' });
});

test('another column of the people: the person taken from the one before is asked again, one chosen apart stays', () => {
  const flow = { keys: ['outcome', 'unit', 'person', 'factors'], after: { person: [] } };
  const answers = { people: 'a', unit: 'many', person: 'a', factors: ['x'], test: 't' };
  assert.deepEqual(changeAnswer(flow, answers, 'people', 'b'), { people: 'b', unit: 'many', factors: ['x'] });
  assert.deepEqual(changeAnswer(flow, answers, 'people', 'a'), { people: 'a', unit: 'many', person: 'a', factors: ['x'] });
  assert.deepEqual(changeAnswer(flow, { ...answers, person: 'c' }, 'people', 'b'), { people: 'b', unit: 'many', person: 'c', factors: ['x'] });
});
