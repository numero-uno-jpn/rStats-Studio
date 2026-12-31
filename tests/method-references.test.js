import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LEFT_OUT_LINKS, TAG, readerNote, shownFunctions } from '../scripts/method-references.mjs';
import { analysisRegistry } from '../src/analyses/registry.js';
import { methodReferenceMessages } from '../src/i18n/help/method-references.js';
import { supportedLocales } from '../src/i18n/messages.js';
import { CONTINGENCY_TESTS } from '../src/services/contingency.js';
import { DEDICATED_FUNCTIONS, REFERENCE_ROLES, REFERENCE_SETTINGS, citation, functionsOf, referencesFor, workLinks } from '../src/services/method-references.js';

const DATA = new URL('../src/data/references/', import.meta.url);
const json = (path) => JSON.parse(readFileSync(new URL(path, DATA), 'utf8'));
const byFunction = json('by-function.json');
const works = json('works.json');
const LOCALES = supportedLocales.map(({ code }) => code);
const idsOf = (section, settings = {}) => referencesFor(section, settings, byFunction).map(({ id }) => id);

test('a note keeps its sentences about the work and loses those about the library', () => {
  assert.equal(readerNote('It introduces a test. It is the source of rStats.js\'s `tTest`. It covers small samples.'), 'It introduces a test. It covers small samples.');
  assert.equal(readerNote('検定を導いた論文。rStats.jsの`tTest`の出典である。小標本を扱う。'), '検定を導いた論文。小標本を扱う。');
  assert.equal(readerNote('검정을 제안한 논문이다. rStats.js의 `tTest`의 출처이다.'), '검정을 제안한 논문이다.');
});

test('the bibliography is that of the version of rStats.js in use', () => {
  assert.match(TAG, /^v\d+\.\d+\.\d+$/);
  assert.equal(json('source.json').tag, TAG, 'run node scripts/method-references.mjs');
  assert.ok(readFileSync(new URL('../THIRD_PARTY_NOTICES.md', import.meta.url), 'utf8').includes(`| ${TAG} | MIT | https://github.com/numero-uno-jpn/rStats.js/blob/${TAG}/LICENSE |`));
});

test('a link that is left out is not in the data, the work is', () => {
  assert.ok(!Object.values(works).some(({ links = [] }) => links.some(({ url }) => LEFT_OUT_LINKS.includes(url))));
  assert.ok(works.cohen1988.title);
});

test('the data hold every work they name, with a note in all eight languages', () => {
  const shown = new Set(shownFunctions());
  for (const [fn, refs] of Object.entries(byFunction)) {
    assert.ok(shown.has(fn), `${fn} is not shown: run node scripts/method-references.mjs`);
    for (const [id, role] of refs) {
      assert.ok(works[id], `${fn}: ${id}`);
      assert.ok(REFERENCE_ROLES.includes(role), `${fn}: ${role}`);
    }
  }
  assert.deepEqual(readdirSync(new URL('notes/', DATA)).sort(), LOCALES.map((code) => `${code}.json`).sort());
  for (const code of LOCALES) {
    const notes = json(`notes/${code}.json`);
    // A note only about how the library uses the work is left out.
    const missing = Object.keys(works).filter((id) => !notes[id]);
    assert.ok(missing.length <= 1, `${code}: ${missing}`);
    for (const [id, note] of Object.entries(notes)) assert.ok(works[id] && note.trim(), `${code}: ${id}`);
    assert.deepEqual(Object.keys(methodReferenceMessages[code]), Object.keys(methodReferenceMessages.en), code);
    assert.equal(methodReferenceMessages[code].roles.length, REFERENCE_ROLES.length, code);
  }
});

test('every dedicated analysis names its functions, and each has literature', () => {
  assert.deepEqual(Object.keys(DEDICATED_FUNCTIONS).sort(), Object.keys(analysisRegistry).sort());
  for (const [section, fns] of Object.entries(DEDICATED_FUNCTIONS)) for (const fn of fns) assert.ok(byFunction[fn], `${section}: ${fn}`);
});

const GROUP_TESTS = {
  groups: ['welch-t', 'student-t', 'brunner-munzel', 'mann-whitney', 'welch-anova', 'anova', 'kruskal-wallis', 'linear-trend', 'jonckheere'],
  repeated: ['paired-t', 'signed-rank', 'repeated-anova', 'friedman', 'repeated-trend', 'page'],
  'one-sample': ['one-sample-t', 'signed-rank'],
};

test('the functions follow the settings and stay within those listed for the analysis', () => {
  const choices = {
    anovaPostHoc: ['groups', ['games-howell', 'tukey', 'none']],
    arimaMode: ['arima', ['auto', 'manual']],
    contingencyTest: ['contingency', CONTINGENCY_TESTS],
    decompMethod: ['decomposition', ['mstl', 'stl']],
    frequencyTestLevel: ['frequencies', ['', 'yes']],
    metaBinaryMethod: ['meta', ['MH', 'Peto']],
    metaInputMode: ['meta', ['continuous', 'binary']],
    multivariateMethod: ['multivariate', ['pca', 'cluster', 'kmeans', 'mds', 'ca', 'mca', 'cancor', 'lda', 'manova']],
    controlTest: ['groups', ['dunn', 'steel']],
    repeatedMeanPostHoc: ['repeated', ['t', 'none']],
    repeatedRankPostHoc: ['repeated', ['signed-rank', 'conover', 'nemenyi', 'none']],
    nonparametricPostHoc: ['groups', ['dunn', 'conover', 'nemenyi', 'none']],
    psMethod: ['propensity', ['match', 'weight']],
    psOutcomeType: ['propensity', ['none', 'continuous', 'binary', 'survival']],
    psTrim: ['propensity', ['0', '0.05']],
    qualityChartType: ['quality-control', ['shewhart', 'cusum', 'ewma']],
    regressionModelType: ['regression', ['linear', 'ordinal']],
    spectrumMethod: ['spectral-analysis', ['pgram', 'ar']],
  };
  assert.deepEqual(Object.keys(choices).sort(), [...REFERENCE_SETTINGS].sort());
  for (const [name, [section, values]] of Object.entries(choices)) {
    for (const value of values) for (const groupTest of GROUP_TESTS[section] ?? ['']) for (const groupControl of ['', 'a']) {
      const fns = functionsOf(section, { metaInputMode: 'binary', [name]: value, groupTest, groupControl });
      if (value !== '') assert.ok(fns.length, `${name}=${value}`);
      for (const fn of fns) assert.ok(DEDICATED_FUNCTIONS[section].includes(fn), `${name}=${value}: ${fn}`);
    }
  }
});

test('the works are listed once, the sources of the method first', () => {
  assert.ok(idsOf('groups', { groupTest: 'welch-t' }).includes('welch1947'));
  assert.deepEqual(idsOf('contingency', { contingencyTest: 'boschloo' }), byFunction.boschlooTest.map(([id]) => id));
  assert.deepEqual(idsOf('rs:constructor'), []);
  for (const section of ['rs:rma', 'publication-bias', 'contingency']) {
    const refs = referencesFor(section, {}, byFunction);
    assert.equal(new Set(refs.map(({ id }) => id)).size, refs.length, section);
    const order = refs.map(({ role }) => REFERENCE_ROLES.indexOf(role));
    assert.deepEqual(order, [...order].sort((a, b) => a - b), section);
  }
});

test('citations of an article, a chapter, a book and a thesis', () => {
  const of = (work) => citation(work);
  assert.equal(of({ authors: ['Cox DR'], year: 1972, title: 'Regression Models and Life-Tables', journal: 'JRSS B', volume: 34, issue: 2, pages: '187-220' }), 'Cox DR (1972). Regression Models and Life-Tables. JRSS B 34(2), 187-220.');
  assert.equal(of({ authors: ['A B', 'C D', 'E F', 'G H', 'I J'], year: 2002, title: 'A Book.', edition: 2, publisher: 'Wiley' }), 'A B, C D, E F, et al. (2002). A Book. 2nd ed. Wiley.');
  assert.equal(of({ authors: ['Sobel ME'], year: 1982, title: 'Intervals', containerTitle: 'Methodology', editors: ['Leinhardt S'], volume: 13, pages: '290-312', publisher: 'JB' }), 'Sobel ME (1982). Intervals. In Leinhardt S (Ed.), Methodology. Vol. 13, pp. 290-312. JB.');
  assert.equal(of({ authors: ['Nemenyi P'], year: 1963, title: 'Comparisons', publisher: 'Princeton', pages: '254 pages' }), 'Nemenyi P (1963). Comparisons. 254 pages. Princeton.');
  for (const [id, work] of Object.entries(works)) {
    assert.doesNotMatch(citation(work), /undefined|null|NaN|\.\.|\[object/, id);
    for (const { label, url } of workLinks(work)) assert.ok(label && URL.canParse(url), `${id}: ${url}`);
  }
});
