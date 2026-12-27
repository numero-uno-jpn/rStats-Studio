import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { notebookApp } from './helpers/notebook-app.js';
import { isSettingOf, resetSectionOptions } from '../src/services/section-options.js';
import { analysisRegistry } from '../src/analyses/registry.js';
import { presetsFor } from '../src/data/analysis-presets.js';

test('every setting that an analysis reads is among those set back before an example', () => {
  const analyses = new URL('../src/analyses/', import.meta.url);
  // The runs of ttests/ and group-comparison/ are parts of the forms for groups, which give `ttestMode` and the two columns themselves.
  const forGroups = ['groups', 'repeated', 'one-sample'];
  const sections = { 'correlation-regression': ['correlation', 'regression'], 'group-comparison': forGroups, ttests: forGroups, 'group-tests': forGroups };
  const missing = [];
  for (const folder of readdirSync(analyses)) {
    const file = new URL(folder + '/run.js', analyses);
    if (!existsSync(file)) continue;
    const names = new Set([...readFileSync(file, 'utf8').matchAll(/getOption\(\s*['"](\w+)/g)].map(([, name]) => name));
    for (const name of names) {
      // The table typed by hand is not part of an example: it stays.
      if (!['directTable', 'pairedVariable'].includes(name) && !(sections[folder] ?? [folder]).some((section) => isSettingOf(section, name))) missing.push(folder + ': ' + name);
    }
  }
  assert.deepEqual(missing, []);
  for (const section of Object.keys(analysisRegistry)) assert.ok(presetsFor(section).flatMap((preset) => Object.keys(preset.settings ?? {})).every((name) => isSettingOf(section, name)), section);
});

test('an example loaded again on the same data gives the example, not what was written by hand; other analyses keep their settings', () => {
  const app = notebookApp();
  const { options, choices, dataset } = app;
  options.regressionFormula.value = 'v4 ~ v5 + v2';
  options.regressionConfidence.value = 0.5;
  options.regressionLevels.value = { group: 'Treatment,Control' };
  options.glmFormula.value = 'v4 ~ v5';
  resetSectionOptions({ section: 'regression', refs: options.analysisOptionRefs, defaults: options.analysisOptionDefaults, applyDatasetDefaults: choices.applyDatasetDefaults, dataset: dataset.value });
  assert.deepEqual([options.regressionFormula.value, options.regressionConfidence.value, JSON.stringify(options.regressionLevels.value)], ['', options.analysisOptionDefaults.regressionConfidence, '{}']);
  assert.equal(options.glmFormula.value, 'v4 ~ v5');
});
