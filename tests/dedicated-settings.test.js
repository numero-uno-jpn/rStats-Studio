// The settings the dedicated screens were given in 2026-12 (docs/UI_SPECIFICATION.ja.md §49): each reaches its function, the
// starting values change no result, and a card from before is calculated as it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextTick } from 'vue';
import { engineCalls } from './helpers/engine-calls.js';

const { notebookApp } = await import('./helpers/notebook-app.js');
const { withAddedSettings } = await import('../src/services/added-settings.js');
const { ENGINE_DEFINITIONS, FIELDS_OF } = await import('../src/data/engine-definitions.js');
const { OPTION_TEXTS } = await import('../src/i18n/options/index.js');
const { createTranslator } = await import('../src/i18n/messages.js');

const V = (name, type, role, more = {}) => ({ id: 'v-' + name, name, type, role, missingCodes: [], ...more });
const noise = (i, k) => ((i * k) % 13) / 13;
const N = 48;
const data = () => ({
  id: 'd', name: 'd', revision: 1,
  variables: [V('y', 'number', 'continuous'), V('x', 'number', 'continuous'), V('z', 'number', 'continuous'), V('w', 'number', 'continuous'), V('arm', 'text', 'nominal'), V('hit', 'text', 'nominal'),
    V('time', 'number', 'continuous'), V('event', 'integer', 'nominal'), V('se', 'number', 'continuous'), V('twice', 'number', 'continuous'),
    V('a', 'integer', 'continuous'), V('b', 'integer', 'continuous'), V('c', 'integer', 'continuous'), V('e', 'integer', 'continuous')],
  rows: Array.from({ length: N }, (_, i) => ({
    __rowId: 'r' + i, y: 20 + 0.2 * i + 3 * noise(i, 7), x: 5 * noise(i, 5), z: 4 * noise(i, 11), twice: 10 * noise(i, 5), w: 0.5 + noise(i, 3), arm: i % 2 ? 'b' : 'a', hit: (i * 7) % 5 < 2 + (i % 2) ? 'yes' : 'no',
    time: 1 + ((i * 5) % 17) + i / 100, event: i % 3 ? 1 : 0, se: 0.5 + noise(i, 9) / 2, a: i % 6, b: 20 - (i % 6), c: 1 + (i % 4), e: 19 - (i % 4),
  })),
});
async function run(section, settings, source = data()) {
  const app = notebookApp(source);
  app.choices.applyDatasetDefaults(app.dataset.value);
  if (section === 'coxph') {
    // The form writes the formula when the columns are chosen.
    app.section.value = section;
    for (const [name, value] of Object.entries(settings)) app.options[name].value = value;
    await nextTick();
    app.choices.buildCoxFormula();
  }
  let card;
  const { calls } = await engineCalls(async () => { card = await app.run(section, settings); });
  return { app, card, error: app.error(), of: (name) => calls.filter((call) => call.name === name).map((call) => call.args) };
}
const optionsOf = (result, name) => { const [args] = result.of(name); assert.ok(args, `${name} was not called: ${result.error}`); return args.at(-1); };

test('a proportion and a table: the direction, the level and the prevalence', async () => {
  const one = await run('frequencies', { frequencyVariable: 'v-hit', frequencyTestLevel: 'yes', frequencyTestAlternative: 'greater', frequencyTestConfidence: 0.9 });
  assert.equal(optionsOf(one, 'binomTest').alternative, 'greater');
  assert.equal(optionsOf(one, 'binomTest').confLevel, 0.9);

  const columns = { contingencyRowVariable: 'v-hit', contingencyColumnVariable: 'v-arm' };
  const fisher = await run('contingency', { ...columns, contingencyTest: 'fisher', contingencyAlternative: 'less', contingencyConfidence: 0.9 });
  assert.equal(optionsOf(fisher, 'fisherTest').alternative, 'less');
  assert.equal(optionsOf(fisher, 'oddsRatio').confLevel, 0.9);
  // A direction left from another test has no part in one that has none.
  const auto = await run('contingency', { ...columns, contingencyTest: 'auto', contingencyAlternative: 'less' });
  assert.equal(auto.error, '');
  for (const args of auto.of('fisherTest')) assert.notEqual(args.at(-1)?.alternative, 'less');

  const accuracy = { ...columns, contingencyTest: 'accuracy', contingencyPositive: 'yes', contingencyDisease: 'a' };
  assert.equal(optionsOf(await run('contingency', { ...accuracy, contingencyPrevalence: 0.01 }), 'diagnosticTests').prevalence, 0.01);
  const without = await run('contingency', accuracy);
  assert.equal(without.error, '');
  assert.ok(!('prevalence' in (without.of('diagnosticTests')[0].at(-1) ?? {})));
  assert.equal((await run('contingency', { ...accuracy, contingencyPrevalence: 1.5 })).card, null);
});

test('Cox regression: the weights of the rows that are used, all above 0', async () => {
  const settings = { coxTimeVariable: 'v-time', coxStatusVariable: 'v-event', coxEventValue: '1', coxPredictorVariables: ['v-x'], coxStrataVariable: '' };
  const weighted = await run('coxph', { ...settings, coxWeights: 'v-w' });
  assert.deepEqual(optionsOf(weighted, 'coxph').weights, data().rows.map((row) => row.w));
  const zero = await run('coxph', { ...settings, coxWeights: 'v-w' }, { ...data(), rows: data().rows.map((row, i) => (i === 3 ? { ...row, w: 0 } : row)) });
  assert.equal(zero.card, null);
  assert.match(zero.error, /greater than 0/);
});

test('meta-analysis: the level of the pooled estimate, several moderators, the correction when pooling', async () => {
  const studies = { metaEffectVariable: 'v-y', metaSeVariable: 'v-se' };
  for (const [section, more] of [['meta-subgroup', { metaSubgroupVariable: 'v-arm' }], ['meta-cumulative', {}], ['meta-influence', {}], ['publication-bias', { metaBiasTrimfill: true }]]) {
    const result = await run(section, { ...studies, ...more, metaPooledConfidence: 0.9 });
    assert.equal(result.error, '', section);
    assert.equal(optionsOf(result, 'metagen').levelMa, 0.9, section);
  }
  const two = await run('meta-regression', { ...studies, metaModeratorVariable: 'v-x', metaMoreModeratorVariables: ['v-z'] });
  assert.equal(two.error, '');
  assert.deepEqual(two.of('metareg')[0][1], data().rows.map((row) => [row.x, row.z]));
  assert.deepEqual(two.card.result.values.beta.rowNames.slice(1), ['x', 'z']);
  const same = await run('meta-regression', { ...studies, metaModeratorVariable: 'v-x', metaMoreModeratorVariables: ['v-twice'] });
  assert.equal(same.card, null);
  assert.match(same.error, /follows from the others/);

  const binary = { metaInputMode: 'binary', metaBinaryMethod: 'MH', metaBinaryMeasure: 'OR', metaBinaryAiVariable: 'v-a', metaBinaryBiVariable: 'v-b', metaBinaryCiVariable: 'v-c', metaBinaryDiVariable: 'v-e' };
  assert.equal(optionsOf(await run('meta', binary), 'rmaMh').to, 'only0');
  const corrected = optionsOf(await run('meta', { ...binary, metaBinaryPooledTo: 'only0' }), 'rmaMh');
  assert.deepEqual([corrected.add, corrected.to], [[0.5, 0.5], ['only0', 'only0']]);
});

test('adjusted means: the values of the numeric columns that are in the model', async () => {
  const settings = { outcomeVariable: 'v-y', predictorVariable: 'v-x', regressionEmmEnabled: true, regressionEmmVariables: ['v-arm'] };
  const app = notebookApp(data());
  const { formulaAliases } = await import('../src/services/analysisData.js');
  const alias = Object.fromEntries(formulaAliases(app.dataset.value).map((item) => [item.variable.name, item.alias]));
  const formula = `${alias.y} ~ ${alias.x} + ${alias.arm}`;
  const result = await run('regression', { ...settings, regressionFormula: formula, regressionEmmAt: JSON.stringify({ [alias.x]: '1, 2', [alias.z]: '3' }) });
  assert.equal(result.error, '');
  assert.deepEqual(optionsOf(result, 'emmeans').at, { [alias.x]: [1, 2] });
  assert.ok(!('at' in optionsOf(await run('regression', { ...settings, regressionFormula: formula }), 'emmeans')));
});

test('ARIMA: what the search is given, and nothing that is hidden', async () => {
  const settings = { arimaValueVariable: 'v-y', arimaOrderVariable: '', arimaMode: 'auto', arimaFrequency: 1, arimaMaxP: 1, arimaMaxQ: 1, arimaStartP: 0, arimaStartQ: 1 };
  const usual = optionsOf(await run('arima', settings), 'autoArima');
  assert.deepEqual([usual.startP, usual.startQ, 'startSeasonalP' in usual, 'd' in usual, 'D' in usual, 'approximation' in usual], [0, 1, false, false, false, false]);
  const chosen = optionsOf(await run('arima', { ...settings, arimaAutoD: 1, arimaAutoSeasonalD: 1, arimaSearchApproximation: 'no' }), 'autoArima');
  assert.deepEqual([chosen.d, 'D' in chosen, chosen.approximation], [1, false, false]);
  assert.ok(!('d' in optionsOf(await run('arima', { ...settings, arimaAutoD: 1, arimaStationary: true }), 'autoArima')));
  assert.equal((await run('arima', { ...settings, arimaAutoD: 1.5 })).card, null);
});

test('the cross-validation: the parameters of the smoothing and of the search', async () => {
  const settings = { tscvValueVariable: 'v-y', tscvOrderVariable: '', tscvFrequency: 1, tscvHorizon: 1, tscvInitialWindow: 44 };
  const ets = optionsOf(await run('tscv', { ...settings, tscvFamily: 'ets', tscvModel: 'ANN', tscvAlpha: 0.3, tscvOptCrit: 'mse', tscvNmse: 2 }), 'ets');
  assert.deepEqual([ets.alpha, 'beta' in ets, ets.optCrit, ets.nmse, 'biasadj' in ets], [0.3, false, 'mse', 2, false]);
  const search = optionsOf(await run('tscv', { ...settings, tscvFamily: 'arima', tscvArimaMode: 'auto', tscvAutoMaxP: 1, tscvAutoMaxQ: 1, tscvAutoStartP: 0, tscvAutoStartQ: 0, tscvAutoD: 1 }), 'autoArima');
  assert.deepEqual([search.d, 'D' in search, search.startP], [1, false, 0]);
});

test('naming the defaults changes no result', async () => {
  const { autoArima, ets, forecastEts } = await import('@numero-uno-jpn/rstats/timeseries');
  const { metagen } = await import('@numero-uno-jpn/rstats/tests');
  const plain = (value) => JSON.parse(JSON.stringify(value, (key, item) => (typeof item === 'function' || ['call', 'options'].includes(key) ? undefined : item)));
  const y = data().rows.map((row) => row.y);
  for (const frequency of [1, 4]) {
    const season = frequency > 1 ? { startSeasonalP: 1, startSeasonalQ: 1 } : {};
    assert.deepEqual(plain(autoArima(y, { frequency, alpha: 0.05, startP: 2, startQ: 2, ...season })), plain(autoArima(y, { frequency })));
  }
  const fit = (options) => forecastEts(ets(y, { frequency: 1, model: 'AAN', ...options }), { h: 2 }).mean;
  assert.deepEqual(fit({ allowMultiplicativeTrend: false, optCrit: 'lik', nmse: 3 }), fit({}));
  const se = data().rows.map((row) => row.se);
  assert.deepEqual(plain(metagen(y, se, { levelMa: 0.95 })), plain(metagen(y, se)));
});

test('a card from before is read with what it was calculated with', () => {
  const old = { contingencyTest: 'fisher', arimaMode: 'auto', arimaStartP: 5, arimaAutoD: 1, arimaAlpha: 0.01 };
  const arima = withAddedSettings(old, 'arima');
  assert.deepEqual([arima.arimaStartP, arima.arimaAutoD, arima.arimaAlpha, arima.arimaSearchApproximation], [2, '', 0.05, 'auto']);
  // In the comparison they did count.
  assert.equal(withAddedSettings(old, 'forecast-comparison').arimaStartP, 5);
  assert.equal(withAddedSettings({ ...old, contingencyAlternative: 'less' }, 'contingency').contingencyAlternative, 'less');
  const { options } = notebookApp();
  for (const [name, value] of Object.entries(withAddedSettings({}, 'x'))) assert.deepEqual(options.analysisOptionDefaults[name], value, name);
});

test('the fields drawn from a definition have their words', () => {
  const words = OPTION_TEXTS.en;
  const t = createTranslator('en');
  for (const fields of Object.values(FIELDS_OF)) {
    assert.ok(fields.length > 3);
    for (const { name, path, kind } of fields) {
      if (['alternative', 'confLevel'].includes(path)) continue;
      assert.ok(words[`field.${name}`], `field.${name}`);
      assert.ok(words[`label.${name}`] || t(name) !== name, `label.${name}`);
      if (kind === 'choice') for (const value of ENGINE_DEFINITIONS[name].choices) assert.ok(words[`choice.${name}.${value}`], `choice.${name}.${value}`);
    }
  }
});

test('ties by the exact method: no weights and no robust errors, and the check of proportional hazards says why it is not there', async () => {
  const settings = { coxTimeVariable: 'v-time', coxStatusVariable: 'v-event', coxEventValue: '1', coxPredictorVariables: ['v-x'], coxTies: 'exact' };
  const fit = await run('coxph', settings);
  assert.equal(fit.error, '');
  assert.equal(optionsOf(fit, 'coxph').ties, 'exact');
  assert.equal(fit.card.result.phDiagnosticError, OPTION_TEXTS.en['cox.problem.exactPh']);
  for (const more of [{ coxWeights: 'v-w' }, { coxRobust: true }]) assert.equal((await run('coxph', { ...settings, ...more })).error, OPTION_TEXTS.en['cox.problem.exact']);
});

test('trim and fill: studies too many on the right are filled in on the left', async () => {
  const source = data();
  const te = [0.1, 0.2, 0.3, 0.5, 0.7, 0.9, 1.2, 1.5];
  const se = [0.05, 0.08, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5];
  source.rows = te.map((y, i) => ({ ...source.rows[i], y, se: se[i] }));
  const settings = { metaEffectVariable: 'v-y', metaSeVariable: 'v-se', metaBiasTrimfill: true };
  for (const side of ['auto', 'right']) {
    const { card, error } = await run('publication-bias', { ...settings, metaBiasSide: side }, source);
    assert.equal(error, '');
    assert.equal(card.result.filledSide, 'left');
    assert.equal(card.result.trimfill.k0, 4);
    assert.ok(card.result.trimfill.TE.slice(8).every((effect) => effect < 0));
  }
  assert.equal((await run('publication-bias', { ...settings, metaBiasSide: 'left' }, source)).card.result.trimfill.k0, 0);
});

test('comparing forecasts: a model that needs a season, or more values to start with, is named', async () => {
  const settings = { forecastCompareValueVariable: 'v-y', forecastCompareModels: ['naive', 'hw'], forecastCompareReference: 'naive', forecastCompareFrequency: 1, forecastCompareHorizon: 2, forecastCompareInitialWindow: 30 };
  assert.match((await run('forecast-comparison', settings)).error, /seasonal frequency of 2 or more: Holt–Winters/);
  assert.match((await run('forecast-comparison', { ...settings, forecastCompareFrequency: 12, forecastCompareInitialWindow: 10 })).error, /window of 15 or more/);
});

test('publication bias: with equal standard errors the side cannot be found automatically, and the message says so', async () => {
  const source = data();
  source.rows = [0.1, 0.3, 0.2, 0.5].map((y, i) => ({ ...source.rows[i], y, se: 0.2 }));
  const settings = { metaEffectVariable: 'v-y', metaSeVariable: 'v-se', metaBiasTrimfill: true };
  assert.equal((await run('publication-bias', { ...settings, metaBiasSide: 'auto' }, source)).error, OPTION_TEXTS.en['meta.problem.side']);
  assert.equal((await run('publication-bias', { ...settings, metaBiasSide: 'left' }, source)).error, '');
});

test('quality control: a column without any value is an error, not a chart of nothing', async () => {
  const source = data();
  source.rows.forEach((row) => { row.y = null; });
  assert.match((await run('quality-control', { qualityValueVariable: 'v-y' }, source)).error, /“y” .*has no numeric values/);
});

test('network meta-analysis: the league table follows the box for ratios, as the other tables do', async () => {
  const source = data();
  source.variables.push(V('t1', 'text', 'nominal'), V('t2', 'text', 'nominal'));
  source.rows = [[0.5, 'A', 'B'], [0.3, 'A', 'C'], [0.2, 'B', 'C']].map(([y, t1, t2], i) => ({ ...source.rows[i], y, se: 0.1, t1, t2 }));
  const settings = { metaEffectVariable: 'v-y', metaSeVariable: 'v-se', metaStudyVariable: '', networkTreatment1Variable: 'v-t1', networkTreatment2Variable: 'v-t2', networkReferenceGroup: 'A' };
  for (const [networkExponentiate, first] of [[false, /^0\.367/], [true, /^1\.443/]]) {
    const { card, error } = await run('network-meta', { ...settings, networkExponentiate }, source);
    assert.equal(error, '');
    assert.match(card.result.league[1][0], first);
  }
});
