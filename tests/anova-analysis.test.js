import test from 'node:test';
import assert from 'node:assert/strict';
import { runAnovaAnalysis } from '../src/services/anova-analysis.js';
import { loadRStatsArea } from '../src/services/rstats-areas.js';

const summaryApi = {
  mean: (values) => values.reduce((sum, value) => sum + value, 0) / values.length,
  sd: (values) => {
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1));
  },
};

function makeTests() {
  const calls = [];
  return {
    calls,
    onewayTest(values, groups, options) {
      calls.push({ method: 'onewayTest', values: [...values], groups: [...groups], options });
      return { statistic: 4.25, pValue: 0.031 };
    },
    gamesHowellTest(values, groups) {
      calls.push({ method: 'gamesHowellTest', values: [...values], groups: [...groups] });
      return {
        rowNames: ['A', 'B', 'C'],
        colNames: ['A', 'B', 'C'],
        statistic: [[NaN, 1.2, 2.1], [-1.2, NaN, 0.9], [-2.1, -0.9, NaN]],
        pValue: [[NaN, 0.31, 0.04], [0.31, NaN, 0.62], [0.04, 0.62, NaN]],
      };
    },
    gamesHowellIntervals(samples, { confLevel }) {
      calls.push({ method: 'gamesHowellIntervals', samples, confLevel });
      return { i: [2, 3, 3], j: [1, 1, 2], lwr: [1, 2, NaN], upr: [4, 5, NaN] };
    },
    tukeyTest(values, groups) {
      calls.push({ method: 'tukeyTest', values: [...values], groups: [...groups] });
      return {
        rowNames: ['A', 'B'], colNames: ['A', 'B'],
        statistic: [[NaN, 1.5], [-1.5, NaN]],
        pValue: [[NaN, 0.2], [0.2, NaN]],
      };
    },
    TukeyHSD(samples, { confLevel }) {
      calls.push({ method: 'TukeyHSD', samples, confLevel });
      return { i: [2, 3, 3], j: [1, 1, 2], lwr: [1, 2, 3], upr: [4, 5, 6] };
    },
  };
}

test('Welch one-way ANOVA defaults to Games–Howell and reports group/sample summaries', () => {
  const tests = makeTests();
  const result = runAnovaAnalysis({
    values: [1, 2, 3, 4, 5, 6, null, 'bad', 8],
    groups: ['A', 'A', 'B', 'B', 'C', 'C', 'A', 'B', 'C'],
  }, tests, undefined, summaryApi);

  assert.deepEqual(tests.calls.map((call) => call.method), ['onewayTest', 'gamesHowellTest', 'gamesHowellIntervals']);
  assert.equal(tests.calls[0].options.varEqual, false);
  assert.deepEqual(tests.calls[0].values, [1, 2, 3, 4, 5, 6, 8]);
  assert.deepEqual(tests.calls[0].groups, ['A', 'A', 'B', 'B', 'C', 'C', 'C']);
  assert.equal(result.values.pValue, 0.031);
  assert.deepEqual(result.groupSummary.map(({ group, n }) => [group, n]), [['A', 2], ['B', 2], ['C', 3]]);
  assert.deepEqual(result.sampleInfo, {
    totalRows: 9, includedRows: 7, excludedRows: 2,
    missingOutcome: 1, invalidOutcome: 1, missingGroup: 0, invalidGroup: 0, groupCount: 3,
  });
  assert.equal(result.postHocChoice, 'games-howell');
  assert.equal(result.pairwise.length, 6);
  assert.equal(result.pairwise.find((pair) => pair.group1 === 'A' && pair.group2 === 'C').pValue, 0.04);
  assert.deepEqual(result.pairwise.filter((pair) => pair.group1 < pair.group2).map(({ confInt }) => confInt), [[1, 4], [2, 5], null], 'a pair that cannot be tested has none');
});

test('classical equal-variance ANOVA can explicitly request Tukey post-hoc', () => {
  const tests = makeTests();
  const result = runAnovaAnalysis({
    values: [1, 2, 3, 4, 5, 6],
    groups: ['A', 'A', 'B', 'B', 'C', 'C'],
    varEqual: true,
    postHoc: 'tukey',
  }, tests, undefined, summaryApi);

  assert.deepEqual(tests.calls.map((call) => call.method), ['onewayTest', 'tukeyTest', 'TukeyHSD']);
  assert.equal(tests.calls[0].options.varEqual, true);
  assert.equal(result.postHocChoice, 'tukey');
  assert.equal(result.pairwise.length, 2);
});

test('post-hoc can be disabled without suppressing it based on omnibus significance', () => {
  const tests = makeTests();
  const result = runAnovaAnalysis({
    values: [1, 2, 3, 4], groups: ['A', 'A', 'B', 'B'], postHoc: 'none',
  }, tests, undefined, summaryApi);
  assert.deepEqual(tests.calls.map((call) => call.method), ['onewayTest']);
  assert.equal(result.postHoc, null);
  assert.deepEqual(result.pairwise, []);
});

test('numeric group labels and string labels are normalized consistently', () => {
  const tests = makeTests();
  runAnovaAnalysis({
    values: [1, 2, 3, 4],
    groups: [2, 2, 10, 10],
  }, tests, undefined, summaryApi);
  assert.deepEqual(tests.calls[0].groups, [2, 2, 10, 10]);
});

test('ANOVA rejects mismatched inputs, invalid options, and Tukey with unequal variances', () => {
  const tests = makeTests();
  assert.throws(() => runAnovaAnalysis({ values: [1], groups: [] }, tests), /anovaRowsMismatch/);
  assert.throws(() => runAnovaAnalysis({ values: [1, 2], groups: ['A', 'B'], postHoc: 'invalid' }, tests), /anovaInvalidPostHoc/);
  assert.throws(() => runAnovaAnalysis({ values: [1, 2, 3, 4], groups: ['A', 'A', 'B', 'B'], postHoc: 'tukey' }, tests), /anovaTukeyEqualVariances/);
  assert.throws(() => runAnovaAnalysis({ values: [1, 2], groups: ['A', 'A'] }, tests), /anovaNeedsTwoGroups/);
  assert.throws(() => runAnovaAnalysis({ values: [1, 2, 3], groups: ['A', 'B', 'B'] }, tests), /anovaGroupMinimum/);
});

test('ANOVA distinguishes missing and invalid outcomes and group labels', () => {
  const tests = makeTests();
  const result = runAnovaAnalysis({
    values: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    groups: ['A', 'A', 'B', 'B', null, '', {}, 'C', 'C'],
  }, tests, undefined, summaryApi);
  assert.equal(result.sampleInfo.missingGroup, 2);
  assert.equal(result.sampleInfo.invalidGroup, 1);
  assert.equal(result.sampleInfo.excludedRows, 3);
});

test('real rStats.js Welch ANOVA and Games–Howell agree with independent reference values', async () => {
  const [tests, descriptive] = await Promise.all([loadRStatsArea('tests'), loadRStatsArea('descriptive')]);
  const result = runAnovaAnalysis({
    values: [1, 2, 3, 4, 5, 6],
    groups: ['A', 'A', 'B', 'B', 'C', 'C'],
  }, tests, undefined, descriptive);

  assert.ok(Math.abs(result.values.statistic - 12) < 1e-12);
  assert.ok(Math.abs(result.values.pValue - 0.07692307692307693) < 1e-12);
  const ac = result.pairwise.find((pair) => pair.group1 === 'A' && pair.group2 === 'C');
  assert.ok(ac, 'Games–Howell must include the A/C comparison');
  assert.ok(Math.abs(ac.pValue - 0.053991000276919054) < 1e-10);
});


test('real rStats.js Tukey HSD matches an independent studentized-range reference', async () => {
  const tests = await loadRStatsArea('tests');
  const values = [1, 2, 3, 4, 5, 6];
  const groups = ['A', 'A', 'B', 'B', 'C', 'C'];
  const omnibus = tests.onewayTest(values, groups, { varEqual: true });
  const tukey = tests.tukeyTest(values, groups);

  assert.ok(Math.abs(omnibus.statistic - 16) < 1e-12);
  assert.ok(Math.abs(omnibus.pValue - 0.02509457330439091) < 1e-10);
  assert.deepEqual(tukey.rowNames, ['B', 'C']);
  assert.deepEqual(tukey.colNames, ['A', 'B']);
  const ac = tukey.pValue[1][0];
  const q = tukey.statistic[1][0];
  assert.ok(Math.abs(q - 8) < 1e-10);
  assert.ok(Math.abs(ac - 0.0221882791202734) < 1e-10);

  const adapted = runAnovaAnalysis({
    values, groups, varEqual: true, postHoc: 'tukey',
  }, tests, undefined, await loadRStatsArea('descriptive'));
  const adaptedAc = adapted.pairwise.find((pair) => pair.group1 === 'A' && pair.group2 === 'C');
  assert.ok(adaptedAc);
  assert.ok(Math.abs(adaptedAc.pValue - 0.0221882791202734) < 1e-10);
});

test('real rStats.js classical ANOVA rejects singleton groups', async () => {
  const tests = await loadRStatsArea('tests');
  assert.throws(
    () => tests.onewayTest([1, 3, 4, 5, 7], ['A', 'B', 'B', 'C', 'C'], { varEqual: true }),
    /not enough observations/,
  );
});

test('group summaries follow the defined level order of the grouping variable', () => {
  const result = runAnovaAnalysis({
    values: [1, 2, 3, 4, 5, 6],
    groups: ['A', 'A', 'B', 'B', 'C', 'C'],
    postHoc: 'none',
    levels: ['C', 'A'],
  }, makeTests(), undefined, summaryApi);
  assert.deepEqual(result.groupSummary.map(({ group }) => group), ['C', 'A', 'B']);
});
