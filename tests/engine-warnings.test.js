// The warnings of the engine are shown in the language of the results (services/engine-warnings.js), while the result keeps them
// in English.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { analysisTables, analysisTableTexts } from '../src/analyses/registry.js';
import { createSampleDataset } from '../src/data/sample.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { loadWarningTexts, warningText, warningTexts } from '../src/services/engine-warnings.js';
import { formatMultivariateSummary } from '../src/services/multivariate-analysis.js';
import { notebookApp } from './helpers/notebook-app.js';

const TIES = 'cannot compute exact p-value with ties';
const others = RESULT_TABLE_LOCALES.filter((locale) => locale !== 'en');
const root = new URL('../src/', import.meta.url);

test('a warning is translated into every language, once each, and an unknown one stays as it is', async () => {
  assert.equal(warningText(TIES, 'ja'), TIES, 'until the translations are loaded');
  await loadWarningTexts();
  assert.equal(warningText(TIES, 'en'), TIES);
  const texts = others.map((locale) => warningText(TIES, locale));
  assert.ok(texts.every((text) => text && text !== TIES), texts.join('\n'));
  assert.equal(new Set(texts).size, others.length);
  assert.deepEqual(warningTexts([TIES, TIES, 'something of our own'], 'ja'), [warningText(TIES, 'ja'), 'something of our own']);
  assert.deepEqual(warningTexts(undefined, 'ja'), []);
});

test('the notes of a table and of a report have the warnings in their language; the result has them in English', async () => {
  const data = createSampleDataset();
  const [group, score] = ['Group', 'Score'].map((name) => data.variables.find((variable) => variable.name === name));
  const app = notebookApp(data);
  const card = await app.run('groups', { groupsGoal: 'pairs', compareBy: 'rank', groupVariable: group.id, outcomeVariable: score.id, nonparametricTwoGroupTest: 'wilcoxon' });
  assert.ok(card, app.error());
  const engine = [TIES];
  card.result.values.warnings = engine;
  const texts = analysisTableTexts(card);
  for (const locale of RESULT_TABLE_LOCALES) {
    const words = warningTexts(engine, locale);
    if (locale !== 'en') assert.ok(words.every((text) => !engine.includes(text)), locale);
    for (const notes of [analysisTables(card, locale).flatMap((table) => table.notes ?? []), texts[locale].flatMap((table) => table.notes)]) {
      for (const text of words) assert.ok(notes.some((note) => note.includes(text)), `${locale}: ${text}`);
    }
  }
});

test('the detailed output of a multivariate analysis has them as well', () => {
  const result = { kind: 'multivariate-kmeans', nObs: 3, nVariables: 1, excludedRows: 0, randomness: { seed: 1 },
    fit: { size: [2, 1], totWithinss: 1, betweenss: 1, iter: 10, warnings: ['did not converge in 10 iterations'] } };
  assert.ok(formatMultivariateSummary(result, 'en').includes('did not converge in 10 iterations'));
  const text = formatMultivariateSummary(result, 'ja');
  assert.ok(text.includes(warningText('did not converge in 10 iterations', 'ja')) && !text.includes('did not converge'), text);
});

test('no table or result shows a warning without the shared function', () => {
  const files = readdirSync(root, { recursive: true }).map((file) => file.replaceAll('\\', '/'))
    .filter((file) => /^components\/.*\.vue$|^analyses\/.*table\.js$|^services\/multivariate-analysis\.js$/.test(file));
  // Written out: `{{ warning }}`, a list in a template, a joined list, and in tables and the hints of Table 1 a list among other texts.
  const raw = [/\{\{ ?(warning|w) ?\}\}/, /\{\{.*[wW]arnings\b.*(join|\?\?)/, /[wW]arnings\.join\(/, /[wW]arnings( \?\? \[\]\))?\.map\((String|\(text\))/];
  const found = files.flatMap((file) => {
    const inNotes = /table\.js$|TableOneBuilder/.test(file) ? [/\.\.\.\(?[\w.]*[wW]arnings\b/] : [];
    return readFileSync(new URL(file, root), 'utf8').split('\n')
      .filter((line) => !/warningTexts?\(/.test(line) && [...raw, ...inNotes].some((pattern) => pattern.test(line))).map((line) => `${file}: ${line.trim()}`);
  });
  assert.ok(files.length > 50);
  assert.deepEqual(found, []);
});
