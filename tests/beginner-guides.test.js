import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildIndex } from '../scripts/beginner-guide-index.mjs';
import { analysisRegistry } from '../src/analyses/registry.js';
import { beginnerGuideMessages } from '../src/i18n/help/beginner-guide.js';
import { supportedLocales } from '../src/i18n/messages.js';
import { DEDICATED_GUIDES, GUIDE_SETTINGS, guideConceptsFor, guideLocale } from '../src/services/beginner-guides.js';
import { CONTINGENCY_TESTS } from '../src/services/contingency.js';

const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const concepts = new Set(json('../src/data/beginner-guides/concepts.json').map(({ id }) => id));
const byExport = json('../src/data/beginner-guides/by-export.json');
const guides = (section, settings = {}, form) => guideConceptsFor(section, settings, byExport, form);
const LOCALES = supportedLocales.map((item) => item.code ?? item.id ?? item.value ?? item);

// The choices of each setting that picks a guide, with the section it belongs to.
const CHOICES = {
  contingencyTest: ['contingency', CONTINGENCY_TESTS],
  frequencyTestLevel: ['frequencies', ['', 'yes']],
  glmFamily: ['glm', ['gaussian', 'binomial', 'poisson', 'quasipoisson', 'Gamma', 'quasibinomial', 'negative.binomial', 'inverse.gaussian', 'quasi']],
  metaInputMode: ['meta', ['continuous', 'binary']],
  multivariateMethod: ['multivariate', ['pca', 'cluster', 'kmeans', 'mds', 'ca', 'mca', 'cancor', 'lda', 'manova']],
  anovaPostHoc: ['groups', ['games-howell', 'tukey', 'none']],
  nonparametricPostHoc: ['groups', ['dunn', 'conover', 'nemenyi', 'none']],
  psMethod: ['propensity', ['match', 'weight']],
  qualityChartType: ['quality-control', ['shewhart', 'cusum', 'ewma']],
  regressionModelType: ['regression', ['linear', 'ordinal']],
};
// The tests that the forms for groups lead to.
const GROUP_TESTS = {
  groups: ['welch-t', 'student-t', 'brunner-munzel', 'mann-whitney', 'welch-anova', 'anova', 'kruskal-wallis', 'linear-trend', 'jonckheere'],
  repeated: ['paired-t', 'signed-rank', 'repeated-anova', 'friedman', 'repeated-trend', 'page'],
  'one-sample': ['one-sample-t', 'signed-rank'],
};

test('the guide data is complete and consistent in every language', () => {
  const output = execFileSync(process.execPath, [fileURLToPath(new URL('../docs/beginner-guides/validate.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.match(output, /data OK: 168 concepts/);
});

test('by-export.json matches concepts.json and the generated forms', async () => {
  assert.deepEqual(byExport, await buildIndex(), 'run: node scripts/beginner-guide-index.mjs');
});

test('every dedicated analysis has guides that exist, for every choice of its settings', () => {
  assert.deepEqual(Object.keys(DEDICATED_GUIDES).sort(), Object.keys(analysisRegistry).sort());
  assert.deepEqual(Object.keys(CHOICES).sort(), [...GUIDE_SETTINGS].sort());
  for (const section of Object.keys(DEDICATED_GUIDES)) for (const id of guides(section)) assert.ok(concepts.has(id), `${section}: ${id}`);
  for (const [name, [section, values]] of Object.entries(CHOICES)) {
    for (const value of values) {
      for (const groupTest of GROUP_TESTS[section] ?? ['']) for (const groupControl of ['', 'a']) {
        const ids = guides(section, { [name]: value, groupTest, groupControl });
        // No guide covers the linear-by-linear association test.
        assert.equal(ids.length > 0, value !== 'linear-by-linear', `${name}=${value}`);
        for (const id of ids) assert.ok(concepts.has(id), `${name}=${value}: ${id}`);
      }
    }
  }
});

test('the guide follows the settings', () => {
  for (const [section, names] of Object.entries(GROUP_TESTS)) for (const groupTest of names) {
    const ids = guides(section, { groupTest });
    assert.ok(ids.length, groupTest);
    for (const id of ids) assert.ok(concepts.has(id), `${groupTest}: ${id}`);
  }
  assert.deepEqual(guides('repeated', { groupTest: 'paired-t' }), ['test.t_test.paired']);
  assert.ok(guides('groups', { groupTest: 'anova', groupControl: 'a' }).includes('test.posthoc.many-to-one'));
  assert.equal(guides('glm', { glmFamily: 'binomial' })[0], 'model.logistic');
  assert.equal(guides('groups', { groupTest: 'mann-whitney' })[0], 'test.rank.independent');
  assert.equal(guides('groups', { groupTest: 'kruskal-wallis' })[0], 'test.rank.k-sample');
  assert.equal(guides('contingency', { contingencyTest: 'stuart-maxwell' })[0], 'test.proportion.paired');
});

test('a generated form shows the concept its form calls for, and overviews last', () => {
  assert.equal(guides('rs:tTest', {}, { overloadId: 'sig-02', values: {} })[0], 'test.t_test.independent');
  assert.equal(guides('rs:tTest', {}, { overloadId: 'sig-01', values: {} })[0], 'test.t.one_sample');
  assert.equal(guides('rs:tTest', {}, { overloadId: 'sig-01', values: { y: 'followup' } })[0], 'test.t_test.paired');
  assert.equal(guides('rs:tTest')[0], 'test.t_test.independent');
  assert.deepEqual(guides('rs:powerCT'), ['power.trial.survival', 'power.trial']);
  assert.deepEqual(guides('rs:cohensD'), ['effect.standardized.mean', 'effect.standardized']);
  for (const fn of Object.keys(byExport)) {
    const ids = guides('rs:' + fn);
    assert.deepEqual([...ids].sort(), [...byExport[fn]].sort(), fn);
  }
});

test('an analysis without a fitting concept has no guide', () => {
  assert.deepEqual(guides('rs:dnorm'), []);
  assert.deepEqual(guides('rs:constructor'), []);
  assert.deepEqual(guides('data'), []);
});

test('the headings and a data file exist in all eight languages', () => {
  assert.equal(LOCALES.length, 8);
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(beginnerGuideMessages[locale]), Object.keys(beginnerGuideMessages.en), locale);
    assert.equal(json(`../src/data/beginner-guides/locales/${guideLocale(locale)}.json`).entries.length, 168, locale);
  }
});
