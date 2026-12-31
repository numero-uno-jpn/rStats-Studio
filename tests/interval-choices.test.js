// The level and the method of the confidence intervals that were fixed before (docs/UI_SPECIFICATION.ja.md §95).
import { emmMeansSpec } from '../src/charts/emm.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { notebookApp } from './helpers/notebook-app.js';

const { analysisTables } = await import('../src/analyses/registry.js');
const { EFFECT_METHODS } = await import('../src/services/contingency.js');
const { ellipseShare } = await import('../src/charts/spread.js');
const tests = await import('@numero-uno-jpn/rstats/tests');

const column = (name, type = 'number', role = 'continuous', more = {}) => ({ id: name, name, type, role, ...more });
const dataset = (variables, rows) => ({ id: 'd', name: 'd', variables, rows: rows.map((row, i) => ({ __rowId: `r${i + 1}`, ...row })) });
const close = (a, b, within = 1e-9) => assert.ok(Math.abs(a - b) < within, `${a} vs ${b}`);
const tableOf = (card, id, locale = 'en') => analysisTables(card, locale).find((table) => table.id === id);
const run = async (app, section, settings) => { const card = await app.run(section, settings); assert.ok(card, app.error()); return card; };

const doses = [['a', [5.1, 6.2, 4.8, 5.9, 5.5, 6.0]], ['b', [6.4, 7.1, 6.0, 6.8, 5.7, 7.4]], ['c', [7.9, 8.8, 6.9, 8.1, 9.0, 7.2]]];
const grouped = dataset([column('y'), column('g', 'text', 'nominal')], doses.flatMap(([g, values]) => values.map((y) => ({ y, g }))));

test('descriptives: the mean has an interval of the chosen level', async () => {
  const app = notebookApp(grouped);
  const values = doses.flatMap(([, own]) => own);
  for (const level of [0.95, 0.8]) {
    const card = await run(app, 'descriptives', { analysisVariable: 'y', descriptivesConfidence: level });
    const table = tableOf(card, 'mean');
    assert.match(table.columns[2].label, new RegExp(`^${100 * level}%`));
    tests.tTest(values, { confLevel: level }).confInt.forEach((limit, i) => close(table.rows[0].interval[i], limit));
    // The other numbers are still there.
    assert.ok(analysisTables(card, 'en').length > 1);
  }
  const same = notebookApp(dataset([column('y')], [{ y: 2 }, { y: 2 }, { y: 2 }]));
  assert.equal(tableOf(await run(same, 'descriptives', { analysisVariable: 'y' }), 'mean'), undefined);
});

test('one control: Dunnett’s intervals only when asked for, from the distribution of the p-values', async () => {
  const app = notebookApp(grouped);
  const settings = { outcomeVariable: 'y', groupVariable: 'g', compareBy: 'mean', groupsGoal: 'control', controlGroup: 'a' };
  const plain = tableOf(await run(app, 'groups', settings), 'control');
  assert.equal(plain.columns.some(({ key }) => key === 'interval'), false);
  const asked = tableOf(await run(app, 'groups', { ...settings, controlIntervals: true }), 'control');
  assert.deepEqual(asked.rows.map(({ p, difference }) => [p, difference]), plain.rows.map(({ p, difference }) => [p, difference]));
  for (const { p, difference, interval: [low, high] } of asked.rows) {
    close((low + high) / 2, difference);
    assert.equal(low > 0 || high < 0, p < 0.05);
  }
  // At the level 1 − p an interval ends at 0.
  const { p } = plain.rows[0];
  const edge = tableOf(await run(app, 'groups', { ...settings, controlIntervals: true, ttestConfidence: 1 - p }), 'control').rows[0].interval;
  close(Math.min(...edge.map(Math.abs)), 0, 1e-4);
});

const times = dataset(['t1', 't2', 't3'].map((name) => column(name)), [[5, 6, 8], [4, 6, 7], [6, 6.5, 9], [5, 5, 6], [7, 8.5, 8], [5.5, 7, 9]].map(([t1, t2, t3]) => ({ t1, t2, t3 })));

test('repeated measurements: intervals of the pairs by Bonferroni, or each by itself without an adjustment', async () => {
  const app = notebookApp(times);
  const settings = { repeatedVariables: ['t1', 't2', 't3'], compareBy: 'mean', groupsGoal: 'pairs', repeatedMeanPostHoc: 't', repeatedAdjust: 'bonferroni' };
  const plain = tableOf(await run(app, 'repeated', settings), 'pairs');
  assert.equal(plain.columns.some(({ key }) => key === 'interval'), false);
  const row = plain.rows.find(({ p }) => p < 0.9);
  const at = plain.rows.indexOf(row);
  const edge = tableOf(await run(app, 'repeated', { ...settings, repeatedIntervals: true, ttestConfidence: 1 - row.p }), 'pairs').rows[at];
  close((edge.interval[0] + edge.interval[1]) / 2, edge.difference);
  close(Math.min(...edge.interval.map(Math.abs)), 0, 1e-7);
  const each = tableOf(await run(app, 'repeated', { ...settings, repeatedAdjust: 'none', repeatedIntervals: true, ttestConfidence: 0.95 }), 'pairs').rows[0].interval;
  const [t1, t2] = ['t1', 't2'].map((name) => times.rows.map((one) => one[name]));
  tests.tTest(t2, t1, { paired: true }).confInt.forEach((limit, i) => close(each[i], limit));
});

test('a 2 × 2 table: the methods of the three intervals, named under the table', async () => {
  const rows = [['yes', 'a', 12], ['no', 'a', 8], ['yes', 'b', 5], ['no', 'b', 15]].flatMap(([o, g, n]) => Array.from({ length: n }, () => ({ o, g })));
  const app = notebookApp(dataset([column('o', 'text', 'nominal', { levels: ['yes', 'no'] }), column('g', 'text', 'nominal', { levels: ['a', 'b'] })], rows));
  const settings = { contingencyRowVariable: 'o', contingencyColumnVariable: 'g', contingencyTest: 'chisq' };
  const usual = tableOf(await run(app, 'contingency', settings), 'effects');
  assert.match(usual.notes.join('\n'), /Wald.*Katz.*Newcombe/);
  const ways = {
    odds: ['contingencyOddsMethod', 0, (method) => tests.oddsRatio([[12, 8], [5, 15]], { method })],
    ratio: ['contingencyRatioMethod', 1, (method) => tests.binomRatioCI(12, 20, 5, 20, { method })],
    difference: ['contingencyDifferenceMethod', 2, (method) => tests.binomDiffCI(12, 20, 5, 20, { method })],
  };
  for (const [kind, [setting, at, wanted]] of Object.entries(ways)) {
    const seen = new Set();
    for (const method of EFFECT_METHODS[kind]) {
      const table = tableOf(await run(app, 'contingency', { ...settings, contingencyOddsMethod: 'wald', contingencyRatioMethod: 'katz.log', contingencyDifferenceMethod: 'score', [setting]: method }), 'effects');
      wanted(method).confInt.forEach((limit, i) => close(table.rows[at].interval[i], limit));
      close(table.rows[at].estimate, wanted(method).estimate);
      seen.add(table.rows[at].interval.join());
    }
    assert.equal(seen.size, EFFECT_METHODS[kind].length);
  }
  const named = tableOf(await run(app, 'contingency', { ...settings, contingencyDifferenceMethod: 'mn' }), 'effects', 'ja');
  assert.match(named.notes.join('\n'), /信頼区間の計算方法: .*リスク差 = Miettinen–Nurminen 法/);
});

test('an ordinal regression: intervals from the standard errors or from the likelihood', async () => {
  const levels = ['low', 'mid', 'high'];
  const rows = Array.from({ length: 40 }, (_, i) => ({ x: i % 10, y: levels[Math.min(2, Math.floor(((i % 10) + (i * 7) % 6) / 5))] }));
  const app = notebookApp(dataset([column('y', 'text', 'ordinal', { levels }), column('x')], rows));
  const settings = { regressionModelType: 'ordinal', ordinalResponseVariable: 'y', ordinalPredictorVariables: ['x'], ordinalPlotVariable: 'x', ordinalConfidence: 0.9 };
  const wald = await run(app, 'regression', settings);
  const profile = await run(app, 'regression', { ...settings, ordinalCiMethod: 'profile' });
  assert.notDeepEqual(profile.result.confint.values, wald.result.confint.values);
  const notes = (card) => analysisTables(card, 'en').flatMap((table) => table.notes ?? []).join(' ');
  assert.match(notes(wald), /Wald confidence intervals/);
  assert.match(notes(profile), /by profile likelihood/);
  assert.doesNotMatch(notes(profile), /Wald confidence intervals/);
  for (const card of [wald, profile]) assert.ok(analysisTables(card, 'en').some(({ columns }) => columns.some(({ label }) => label === '90% CI')), 'the level is named');
});

test('a meta-analysis: the heads of its tables have the level', async () => {
  const studies = [[0.2, 0.1], [0.5, 0.2], [-0.1, 0.15], [0.4, 0.12], [0.3, 0.3], [0.6, 0.25]];
  const app = notebookApp(dataset([column('study', 'text', 'nominal'), column('yi'), column('sei')], studies.map(([yi, sei], i) => ({ study: `S${i}`, yi, sei }))));
  const settings = { metaEffectVariable: 'yi', metaSeVariable: 'sei', metaStudyVariable: 'study', metaConfidence: 0.9, metaPooledConfidence: 0.8 };
  const heads = async (section) => analysisTables(await run(app, section, settings), 'en').flatMap(({ columns }) => columns.map(({ label }) => label)).filter((label) => /CI$|onfidence interval/.test(label));
  assert.deepEqual(new Set(await heads('meta')), new Set(['90% CI']));
  for (const section of ['meta-cumulative', 'meta-influence']) assert.ok((await heads(section)).includes('80% CI'), section);
});

test('time series: the band of the residuals follows the level of the forecast', async () => {
  const rows = Array.from({ length: 48 }, (_, i) => ({ v: 50 + i * 0.4 + 6 * Math.sin((2 * Math.PI * i) / 12) + ((i * 37) % 11) / 5 }));
  const app = notebookApp(dataset([column('v')], rows));
  const band = async (level) => (await run(app, 'ets', { etsValueVariable: 'v', etsFrequency: 1, etsModel: 'ANN', etsLevel: level })).result.diagnostics.acf.clim;
  const [usual, narrow] = [await band(0.95), await band(0.8)];
  close(usual / narrow, 1.959963984540054 / 1.2815515655446004, 1e-6);
});

test('the region of a scatter plot: a share of the list or one’s own', () => {
  assert.equal(ellipseShare({ ellipseLevel: '0.9', ellipseOwnLevel: '0.7' }), 0.9);
  assert.equal(ellipseShare({ ellipseLevel: 'own', ellipseOwnLevel: '0.7' }), 0.7);
});

test('linear regression: one level for the coefficients, the band of the figure and the marginal means', async () => {
  const app = notebookApp(dataset([column('y'), column('x'), column('g', 'text', 'nominal')], doses.flatMap(([g, values]) => values.map((y, i) => ({ y, g, x: (i * 5) % 7 })))));
  const { analysisFigures } = await import('../src/analyses/registry.js');
  const width = ([low, high]) => high - low;
  const seen = [];
  for (const level of [0.95, 0.99, 0.95]) {
    const card = await run(app, 'regression', { outcomeVariable: 'y', predictorVariable: 'x', regressionFormula: 'y ~ g + x', regressionEmmEnabled: true, regressionEmmVariables: ['g'], regressionConfidence: level });
    const { data } = card.result.emm.summary;
    const coefficients = tableOf(card, 'coefficients');
    const interval = coefficients.columns.find(({ type }) => type === 'interval');
    assert.match(interval.label, new RegExp(`^${100 * level}%`));
    const alone = await run(app, 'regression', { outcomeVariable: 'y', predictorVariable: 'x', regressionFormula: '', regressionEmmEnabled: false, regressionConfidence: level });
    seen.push({
      level: card.result.emm.options.level,
      band: Number(analysisFigures(alone, 'en').find(({ id }) => id === 'scatter').options.bandLevel),
      coefficient: width(coefficients.rows.at(-1)[interval.key]),
      means: width([[data['lower.CL']].flat()[0], [data['upper.CL']].flat()[0]]),
    });
  }
  assert.deepEqual(seen.map(({ level, band }) => [level, band]), [[0.95, 0.95], [0.99, 0.99], [0.95, 0.95]]);
  // From the same t distribution: they widen by the same factor.
  assert.ok(seen[1].means > 1.2 * seen[0].means);
  close(seen[1].means / seen[0].means, seen[1].coefficient / seen[0].coefficient, 1e-6);
  assert.deepEqual(seen[2], seen[0]);
});

test('marginal means: the arrows of the comparisons are drawn, and only when they were asked for', () => {
  const drawn = (rows) => {
    const marks = [];
    const Plot = new Proxy({}, { get: (_, name) => (data) => { marks.push([name, data]); return {}; } });
    emmMeansSpec(Plot, { width: 600 }, { rows, labels: {} });
    return marks.filter(([name]) => name === 'arrow').map(([, data]) => data);
  };
  const row = { 'pri.fac': 'a', 'the.emmean': 5, 'lower.CL': 4, 'upper.CL': 6, estimateLabel: '5' };
  assert.deepEqual(drawn([row]), []);
  // The lowest mean has no arrow to the left.
  assert.deepEqual(drawn([{ ...row, lcmpl: null, rcmpl: 5.5 }]), [[{ name: 'a', from: 5, to: 5.5 }]]);
});
