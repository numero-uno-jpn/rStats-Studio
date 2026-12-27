// What stood in the way of the typical tasks (e2e/typical-tasks.spec.js): methods the search did not find by their usual
// names, a yes or no outcome in words, and the comparisons after a mixed model.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lm } from '@numero-uno-jpn/rstats';
import { emmSummary, emmeans, pairs } from '@numero-uno-jpn/rstats/emmeans';
import { COMMON_SECTIONS, PLACES, SAME_AS } from '../src/data/analysis-areas.js';
import { SEARCH_WORDS } from '../src/data/search-words.js';
import { furtherResults } from '../src/generated/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { analysisItems } from '../src/services/analysis-list.js';
import { searchAnalyses } from '../src/services/analysis-search.js';
import { comparedFactors } from '../src/services/model-comparison.js';
import { runAnalysis } from './helpers/run-analysis.js';

const byExport = JSON.parse(readFileSync(new URL('../src/data/beginner-guides/by-export.json', import.meta.url)));

test('the usual names of the common methods find them among the first three, in every language', () => {
  const expected = {
    en: { 'mixed model': 'rs:lmer', 'one-way anova': 'groups', nonparametric: 'groups', friedman: 'repeated', 'paired t test': 'repeated', 'linear regression': 'regression', 'log-rank': 'survival', 'sample size': 'rs:powerTTest', 'repeated measures': 'rs:aovEz' },
    ja: { 重回帰: 'regression', ノンパラ: 'groups', ノンパラメトリック: 'groups', 分散分析: 'groups', 't 検定': 'groups', 対応のあるt検定: 'repeated', フリードマン検定: 'repeated', サンプルサイズ: 'rs:powerTTest', カッパ係数: 'rs:kappa2', コックス回帰: 'coxph', フィッシャーの正確検定: 'contingency', メタ分析: 'meta', 混合モデル: 'rs:lmer', ウィルコクソン: 'repeated', 'ウィルコクソンの順位和検定': 'groups', マンホイットニー: 'groups', クラスカルウォリス: 'groups', ダネット: 'groups', カイ二乗検定: 'contingency', ログランク検定: 'survival', 多重比較: 'groups', テューキー: 'groups' },
    zh: { t检验: 'groups', 卡方检验: 'contingency', 逻辑回归: 'glm' }, ko: { '로지스틱 회귀': 'glm', 표본크기: 'rs:powerTTest' },
    es: { 'regresión logística': 'glm', metaanálisis: 'meta' }, de: { Varianzanalyse: 'groups', Stichprobengröße: 'rs:powerTTest' },
    fr: { 'régression linéaire': 'regression', 'analyse de survie': 'survival' }, 'pt-BR': { 'teste t': 'groups', 'regressão logística': 'glm' },
  };
  for (const [locale, queries] of Object.entries(expected)) {
    // What the analyses of groups were called until 2026-12-27.
    const t = createTranslator(locale);
    for (const former of ['ttests', 'anova', 'nonparametric']) queries[t(former)] = 'groups';
    const items = analysisItems(locale, createTranslator(locale), byExport, new Map());
    for (const [query, id] of Object.entries(queries)) {
      const found = searchAnalyses(items, query).map((item) => item.id);
      assert.ok(found.slice(0, 3).includes(id), `${locale} ${query}: ${found.slice(0, 5)}`);
    }
  }
  const items = analysisItems('ja', createTranslator('ja'), byExport, new Map());
  assert.ok(searchAnalyses(items, 'サンプルサイズ').length > 20, 'the same as 標本サイズ');
  for (const id of SEARCH_WORDS.keys()) assert.ok(PLACES.has(id) && !SAME_AS.has(id), id);
  assert.ok(COMMON_SECTIONS.filter((id) => !SEARCH_WORDS.has(id)).length < 20);
});

const x = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const y = [0, 0, 1, 0, 1, 1, 0, 1, 0, 1];
const data = (values, type = 'text', role = 'nominal') => ({
  id: 'd', name: 'd', rows: x.map((value, i) => ({ x: value, d: values[i], other: i % 3 ? 'p' : 'q' })),
  variables: [{ id: 'v-x', name: 'x', type: 'number', role: 'continuous' }, { id: 'v-d', name: 'd', type, role }, { id: 'v-o', name: 'other', type: 'text', role: 'nominal' }],
});
const GLM = { glmFamily: 'binomial', glmLink: 'logit', glmResponseVariable: 'v-d', glmPredictorVariables: ['v-x'], glmFormula: 'd ~ x' };
const coefficients = async (dataset, settings) => (await runAnalysis('glm', dataset, { ...GLM, ...settings })).result;
const near = (a, b) => a.forEach((value, i) => assert.ok(Math.abs(value - b[i]) < 1e-9, `${value} ${b[i]}`));

test('a yes or no outcome: words and codes give the model of 1 and 0, for the value chosen', async () => {
  const usual = await coefficients(data(y, 'integer'), { glmEventValue: '1' });
  assert.equal(usual.event, undefined);
  assert.equal(usual.fit.fitOptions.levels, undefined, '1 and 0 are passed as before');
  const { coefficients: b } = usual.fit;
  const words = data(y.map((value) => (value ? 'yes' : 'no')));
  const yes = await coefficients(words, { glmEventValue: 'yes' });
  near(yes.fit.coefficients, b);
  assert.deepEqual(yes.event, { value: 'yes', other: 'no' });
  near((await coefficients(words, { glmEventValue: 'no' })).fit.coefficients, b.map((value) => -value));
  near((await coefficients(data(y.map((value) => (value ? 1 : 2)), 'integer'), { glmEventValue: '1' })).fit.coefficients, b);
  near((await coefficients(data(y, 'integer'), { glmEventValue: '0' })).fit.coefficients, b.map((value) => -value));
});

test('a yes or no outcome: what is not clear stops with a message', async () => {
  const words = data(y.map((value) => (value ? 'cured' : 'not cured')));
  await assert.rejects(coefficients(words, { glmEventValue: '' }), /which of the two values/);
  await assert.rejects(coefficients(words, { glmFamily: 'gaussian', glmLink: 'identity', glmEventValue: 'cured' }), /Only “Binomial”/);
  await assert.rejects(coefficients(words, { glmEventValue: 'cured', glmFormula: 'other ~ x' }), /on the left of the formula/);
  await assert.rejects(coefficients(words, { glmEventValue: 'cured', glmFormula: 'factor(d) ~ x' }), /on the left of the formula/);
  await assert.rejects(coefficients(data(x.map((value) => 'abc'[value % 3])), { glmEventValue: 'a' }), /exactly two values/);
});

test('means come with every pair, its interval and p value; a table of comparisons with its p values', async () => {
  const fit = lm('y ~ g', { y: [5, 6, 7, 6, 8, 9, 7, 9, 4, 3, 5, 4], g: [...'aaaabbbbcccc'] });
  const grid = emmeans(fit, 'g');
  const [means, compared] = await furtherResults('emmeans', grid);
  assert.equal(means.data.emmean.length, 3);
  assert.deepEqual(compared.data.contrast, ['a - b', 'a - c', 'b - c']);
  assert.equal(compared.data['p.value'].length, 3);
  assert.ok(compared.data['lower.CL'].every(Number.isFinite));
  // The adjustment chosen in the form holds for the comparisons too, also none at all.
  for (const adjust of ['bonferroni', 'none']) {
    const [, chosen] = await furtherResults('emmeans', emmeans(fit, 'g', { adjust }), [fit, 'g', { adjust }]);
    assert.deepEqual(chosen.data['p.value'], emmSummary(pairs(grid, { adjust }), { infer: [true, true] }).data['p.value']);
    assert.notDeepEqual(chosen.data['p.value'], compared.data['p.value']);
  }
  const [alone] = await furtherResults('pairs', pairs(grid));
  assert.deepEqual(alone.data['p.value'], compared.data['p.value']);
});

test('the button after a mixed model: its predictors that are categories', () => {
  const dataset = data(y);
  const card = (slots, more = {}) => ({ id: 'c', section: 'rs:lmer', result: { values: {} }, options: { generatedForms: { 'rs:lmer': { overloadId: 'sig-01', slots, ...more } } } });
  const names = (record) => comparedFactors(record, dataset)?.map(({ name }) => name) ?? null;
  assert.deepEqual(names(card({ response: ['v-x'], predictors: ['v-x', 'v-d'], group: ['v-o'] })), ['d']);
  assert.equal(names(card({ response: ['v-x'], predictors: ['v-x'], group: ['v-o'] })), null);
  assert.deepEqual(names(card({}, { formula: 'y ~ a + (1 | b)' })), []);
  assert.equal(names({ ...card({}), section: 'rs:lm' }), null);
  assert.equal(names(null), null);
});
