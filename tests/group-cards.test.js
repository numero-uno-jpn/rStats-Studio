// The cards of the three former analyses of groups, read as those of the new ones (services/group-cards.js): the same result,
// tables, figures and state; run again, the same numbers. Their runs still exist as parts of the new analyses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ref } from 'vue';
import { analysisFigures, analysisTables, formatAnalysisResult } from '../src/analyses/registry.js';
import { run as groupRun } from '../src/analyses/group-comparison/run.js';
import { run as ttestRun } from '../src/analyses/ttests/run.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';
import { createTranslator } from '../src/i18n/messages.js';
import { compareAnalysisResults } from '../src/services/analysis-comparison.js';
import { createAnalysisDependencies } from '../src/services/analysis-dependencies.js';
import { createAnalysisInputSnapshot } from '../src/services/analysis-input-snapshot.js';
import { analysisSignature, classifyCard } from '../src/services/analysis-signature.js';
import { withGroupSection, withGroupView } from '../src/services/group-cards.js';
import { groupChoices } from '../src/services/group-choices.js';
import { normalizeNotebookBlocksOnLoad } from '../src/services/notebook.js';
import { api, column, runAnalysis, table, words } from './helpers/run-analysis.js';

const ordinal = { levels: ['low', 'mid', 'high'] };
const variables = [column('y'), column('later'), column('score', 'integer', 'ordinal', { levels: [1, 2, 3, 4, 5] }), column('grade', 'text', 'ordinal', ordinal), words('arm'), column('dose', 'text', 'ordinal', ordinal)];
const data = table(variables, Array.from({ length: 45 }, (_, i) => [
  10 + ((i * 7) % 11) + (i % 3), 11 + ((i * 5) % 13), 1 + ((i * 3) % 5), ordinal.levels[(i * 7) % 3 === 0 ? 0 : (i % 2) + 1], i % 2 ? 'b' : 'a', ordinal.levels[i % 3]]));
const defaults = JSON.parse(JSON.stringify(useAnalysisOptions(ref({ variables: [], rows: [] })).analysisOptionDefaults));
const NEW_SETTINGS = ['compareBy', 'groupsGoal', 'controlGroup', 'repeatedControl', 'controlTest', 'repeatedVariables', 'repeatedMeanPostHoc', 'repeatedRankPostHoc', 'repeatedAdjust'];

const OLD = [
  ['ttests', { ttestMode: 'independent', outcomeVariable: 'y', groupVariable: 'arm' }, 'groups', 'welch-t'],
  ['ttests', { ttestMode: 'independent', method: 'student', outcomeVariable: 'score', groupVariable: 'arm' }, 'groups', 'student-t'],
  ['ttests', { ttestMode: 'paired', outcomeVariable: 'y', pairedVariable: 'later', ttestSignedTests: true }, 'repeated', 'paired-t'],
  ['ttests', { ttestMode: 'oneSample', outcomeVariable: 'score', ttestMu: 2 }, 'one-sample', 'one-sample-t'],
  ['anova', { outcomeVariable: 'y', groupVariable: 'dose' }, 'groups', 'welch-anova'],
  ['anova', { outcomeVariable: 'score', groupVariable: 'dose', anovaVarEqual: true, anovaPostHoc: 'tukey' }, 'groups', 'anova'],
  ['nonparametric', { outcomeVariable: 'y', groupVariable: 'arm', nonparametricTwoGroupTest: 'wilcoxon' }, 'groups', 'mann-whitney'],
  ['nonparametric', { outcomeVariable: 'grade', groupVariable: 'arm', nonparametricTwoGroupTest: 'brunner-munzel' }, 'groups', 'brunner-munzel'],
  ['nonparametric', { outcomeVariable: 'y', groupVariable: 'dose', nonparametricPostHoc: 'conover' }, 'groups', 'kruskal-wallis'],
];

/** A card as a project file of that time has it. */
async function oldCard(section, settings) {
  const options = { ...Object.fromEntries(Object.entries(defaults).filter(([name]) => !NEW_SETTINGS.includes(name))), ...settings };
  const columnIds = [settings.outcomeVariable, settings.groupVariable, settings.pairedVariable].filter(Boolean).sort();
  const dependencies = { ...createAnalysisDependencies({ section: 'descriptives', options: { analysisVariable: 'y' }, dataset: data }), columnIds, metadataColumnIds: columnIds };
  const result = await (section === 'ttests' ? ttestRun : groupRun)({ api, rs: api.core, executionDataset: data, executionOptions: options, executionSection: section, executionLocale: 'en', getOption: (key) => options[key], locale: { value: 'en' }, t: createTranslator('en') });
  return JSON.parse(JSON.stringify({
    id: section, section, status: 'latest', datasetId: 'd', options, result, dependencies,
    inputSnapshot: createAnalysisInputSnapshot(data, dependencies), signature: analysisSignature(data, dependencies),
  }));
}

test('a card of the former analyses: the same result and state, its tables and figures, and the same numbers when run again', async () => {
  for (const [section, settings, target, name] of OLD) {
    const where = `${section} → ${name}`;
    const old = await oldCard(section, settings);
    const [card] = normalizeNotebookBlocksOnLoad([structuredClone(old)]);
    assert.equal(card.section, target, where);
    assert.deepEqual(card.result, old.result, where);
    assert.equal(classifyCard(card, data).state, 'latest', where);
    assert.equal(groupChoices(target, card.options, data).test, name, where);
    const tables = analysisTables(card, 'ja');
    assert.ok(tables.length > 1, where);
    assert.doesNotMatch(JSON.stringify(tables), /undefined|NaN|\{\w+\}/, where);
    assert.ok(analysisFigures(card, 'ja').length, where);
    assert.ok(formatAnalysisResult(target, card.result, 'en', api), where);
    const again = await runAnalysis(target, data, card.options);
    const compared = compareAnalysisResults(old.result, JSON.parse(JSON.stringify(again.result)));
    assert.equal(compared.equivalent, true, `${where}: ${JSON.stringify(compared.differences)}`);
    // Read again, as from a file saved since: nothing more changes.
    assert.deepEqual(withGroupSection(card), card, where);
  }
});

test('an analysis of variance of two groups is a t-test now, with the same p-value', async () => {
  for (const anovaVarEqual of [false, true]) {
    const old = await oldCard('anova', { outcomeVariable: 'y', groupVariable: 'arm', anovaVarEqual });
    const card = withGroupSection(old);
    assert.equal(analysisTables(card, 'en')[1].columns[0].label, 'F', 'the kept result has its own table');
    const { result } = await runAnalysis('groups', data, card.options);
    assert.ok(Math.abs(result.values.pValue - old.result.values.pValue) < 1e-12);
  }
});

test('a row filter of an analysis, and the page that a browser tab had open, move with it', () => {
  const card = withGroupSection({ section: 'anova', options: { outcomeVariable: 'y', groupVariable: 'dose', analysisRowFilters: { anova: 'y > 3', glm: 'y > 4' } } });
  assert.deepEqual(card.options.analysisRowFilters, { glm: 'y > 4', groups: 'y > 3' });
  const view = withGroupView({ section: 'ttests', lastAnalysisSection: 'ttests', leftAnalysis: { section: 'nonparametric', scroll: 3 }, options: { ttestMode: 'paired', outcomeVariable: 'y', pairedVariable: 'later' } });
  assert.deepEqual([view.section, view.lastAnalysisSection, view.leftAnalysis.section, view.options.repeatedVariables], ['repeated', 'repeated', 'groups', ['y', 'later']]);
  const other = { section: 'glm', options: {} };
  assert.equal(withGroupView(other), other);
});

test('the order, the control and `none` of the cards of one day become what is asked, and the test stays', () => {
  const read = (section, options, result = {}) => {
    const block = { section, options: { compareBy: 'mean', groupsOrdered: 'auto', controlGroup: '', anovaPostHoc: 'games-howell', nonparametricPostHoc: 'dunn', repeatedMeanPostHoc: 't', repeatedRankPostHoc: 'signed-rank', outcomeVariable: 'y', groupVariable: 'dose', ...options }, result, inputSnapshot: { dataset: data } };
    const card = withGroupSection(block);
    assert.equal(card.result, result);
    assert.equal(Object.hasOwn(card.options, 'groupsOrdered'), false);
    assert.equal(withGroupSection(card), card);
    return card.options;
  };
  const goal = (...card) => read(...card).groupsGoal;
  assert.equal(goal('groups', { groupsOrdered: true }), 'trend');
  assert.equal(goal('groups', {}), 'auto');
  assert.equal(goal('groups', { groupsOrdered: false }), 'pairs');
  assert.equal(goal('groups', { groupsOrdered: false, controlGroup: 'low' }, { control: { group: 'low' } }), 'control');
  // A control that was left from another column took no part.
  assert.equal(goal('groups', { groupsOrdered: false, controlGroup: 'z' }), 'pairs');
  const alone = read('groups', { groupsOrdered: false, anovaPostHoc: 'none' });
  assert.deepEqual([alone.groupsGoal, alone.anovaPostHoc], ['overall', 'games-howell']);
  // Only the method that the card used counts.
  assert.equal(goal('groups', { groupsOrdered: false, compareBy: 'rank', anovaPostHoc: 'none' }), 'pairs');
  assert.equal(goal('groups', { groupsOrdered: false, compareBy: 'mean', outcomeVariable: 'grade', nonparametricPostHoc: 'none' }), 'overall');
  assert.equal(goal('repeated', { repeatedVariables: ['y', 'later'], repeatedMeanPostHoc: 'none' }), 'overall');
  const view = withGroupView({ section: 'repeated', options: { groupsOrdered: true, repeatedVariables: ['y'] } });
  assert.deepEqual(view.options, { groupsGoal: 'trend', repeatedVariables: ['y'] });
});
