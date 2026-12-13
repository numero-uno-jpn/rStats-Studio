import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wilcoxTest,
  kruskalTest,
  kwAllPairsDunnTest,
  kwAllPairsConoverTest,
  kwAllPairsNemenyiTest,
} from '@numero-uno-jpn/rstats/tests';
import { runNonparametricAnalysis } from '../src/services/nonparametric-analysis.js';

const api = { wilcoxTest, kruskalTest, kwAllPairsDunnTest, kwAllPairsConoverTest, kwAllPairsNemenyiTest };
const values = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const groups = ['A', 'A', 'A', 'B', 'B', 'B', 'C', 'C', 'C'];

test('two-group Wilcoxon rank-sum defaults to engine automatic exact inference', () => {
  const result = runNonparametricAnalysis({
    values: [1, 2, 3, 4, 5, 6],
    groups: ['A', 'A', 'A', 'B', 'B', 'B'],
  }, api);
  assert.equal(result.kind, 'wilcoxon');
  assert.equal(result.exact, null);
  assert.ok(Math.abs(result.values.pValue - 0.1) < 1e-12);
  assert.deepEqual(result.groupSummary, [{ group: 'A', n: 3 }, { group: 'B', n: 3 }]);
});

test('Wilcoxon supports one-sided alternatives and Hodges-Lehmann confidence intervals', () => {
  const result = runNonparametricAnalysis({
    values: [1, 2, 3, 4, 5, 6],
    groups: ['A', 'A', 'A', 'B', 'B', 'B'],
    alternative: 'less',
    exact: true,
    confInt: true,
    confLevel: 0.9,
  }, api);
  assert.ok(Math.abs(result.values.pValue - 0.05) < 1e-12);
  assert.ok(Number.isFinite(result.values.estimate));
  assert.ok(Array.isArray(result.values.confInt));
  assert.equal(result.values.confLevel, 0.9);
});

test('Kruskal-Wallis and Dunn-Holm pairwise comparisons match independent references', () => {
  const result = runNonparametricAnalysis({ values, groups, postHoc: 'dunn', pAdjustMethod: 'holm' }, api);
  assert.equal(result.kind, 'kruskal');
  assert.ok(Math.abs(result.values.statistic - 7.2) < 1e-12);
  assert.ok(Math.abs(result.values.pValue - 0.027323722447292555) < 1e-12);
  const ac = result.pairwise.find((pair) => pair.group1 === 'A' && pair.group2 === 'C');
  assert.ok(ac);
  assert.ok(Math.abs(ac.pValue - 0.021871074274606914) < 1e-10);
});

test('Conover single-step and Nemenyi Tukey pairwise methods match published reference fixtures', () => {
  const referenceValues = [1.2, 2.3, 1.8, 2.9, 3.1, 3.6, 4.0, 4.4, 5.2];
  const conover = runNonparametricAnalysis({ values: referenceValues, groups, postHoc: 'conover', pAdjustMethod: 'single-step' }, api);
  const conoverAc = conover.pairwise.find((pair) => pair.group1 === 'A' && pair.group2 === 'C');
  assert.ok(conoverAc);
  assert.ok(Math.abs(conoverAc.pValue - 0.0007942179104906261) < 1e-10);
  const nemenyi = runNonparametricAnalysis({ values: referenceValues, groups, postHoc: 'nemenyi', nemenyiDist: 'Tukey' }, api);
  const nemenyiAc = nemenyi.pairwise.find((pair) => pair.group1 === 'A' && pair.group2 === 'C');
  assert.ok(nemenyiAc);
  assert.ok(Math.abs(nemenyiAc.pValue - 0.019945177821606208) < 1e-10);
});

test('complete-case accounting separates missing and invalid outcome/group rows', () => {
  const result = runNonparametricAnalysis({
    values: [1, 2, null, 'bad', 5, 6, 7],
    groups: ['A', 'A', 'B', 'B', '', 'C', 'C'],
    postHoc: 'none',
  }, api);
  assert.deepEqual(result.sampleInfo, {
    totalRows: 7, completeRows: 4, missingRows: 2, invalidRows: 1, excludedRows: 3, groupCount: 2,
  });
});

test('Kruskal-Wallis can omit post-hoc comparisons and Conover rejects zero residual df', () => {
  const noPostHoc = runNonparametricAnalysis({ values, groups, postHoc: 'none' }, api);
  assert.deepEqual(noPostHoc.pairwise, []);
  assert.equal(noPostHoc.postHoc, null);
  assert.throws(() => runNonparametricAnalysis({
    values: [1, 2, 3], groups: ['A', 'B', 'C'], postHoc: 'conover',
  }, api), /positive within-group degrees of freedom/);
});

test('nonparametric adapter validates alignment, groups, and Wilcoxon options', () => {
  assert.throws(() => runNonparametricAnalysis({ values: [1], groups: [] }, api), /same number of rows/);
  assert.throws(() => runNonparametricAnalysis({ values: [1, 2], groups: ['A', 'A'] }, api), /At least two/);
  assert.throws(() => runNonparametricAnalysis({ values: [1, 2], groups: ['A', 'B'], alternative: 'invalid' }, api), /alternative hypothesis/);
  assert.throws(() => runNonparametricAnalysis({ values: [1, 2], groups: ['A', 'B'], confInt: true, confLevel: 1 }, api), /confidence level/);
});
