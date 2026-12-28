import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { invokeUiFunction } from '@numero-uno-jpn/rstats-ui';
import { formDefinition } from '../src/generated/definition.js';
import * as rstatsTests from '@numero-uno-jpn/rstats/tests';
import * as rstatsEmmeans from '@numero-uno-jpn/rstats/emmeans';
import { bindings } from '../src/generated/bindings/index.js';
import { bindingFor, generatedSectionLabel } from '../src/generated/catalog.js';
import { createFormState, formulaNames, overloadBinding, resolveCall, stateColumnIds } from '../src/generated/form-state.js';
import { entryPointOf, functionMetadata, notebookModels } from '../src/generated/run.js';
import { analysisCatalogue } from '../src/data/analysis-catalogue.js';
import { createTranslator } from '../src/i18n/messages.js';

const metadataDir = new URL('../node_modules/@numero-uno-jpn/rstats-ui/metadata/', import.meta.url);
const manifest = (area) => JSON.parse(readFileSync(new URL(area + '.json', metadataDir), 'utf8'));
// Every rStats.js entry point a binding may need (the subpath of each function: ./tests, ./timeseries, …).
const apis = Object.fromEntries(await Promise.all(['tests', 'emmeans', 'descriptive', 'regression', 'mixed', 'multivariate', 'timeseries', 'smoothing', 'causal', 'distributions']
  .map(async (entry) => [entry, await import('@numero-uno-jpn/rstats/' + entry)])));

function study() {
  const score = [5.1, 4.8, 6.2, 5.9, 7.1, 6.8, 7.4, 6.9, 5.5, 6.1];
  const after = [5.6, 5.0, 6.0, 6.4, 7.5, 7.2, 7.1, 7.4, 6.0, 6.5];
  const group = ['a', 'a', 'a', 'a', 'a', 'b', 'b', 'b', 'b', 'b'];
  const time = [5, 8, 3, 9, 12, 4, 7, 10, 6, 11];
  const status = ['dead', 'alive', 'dead', 'alive', 'dead', 'dead', 'alive', 'dead', 'dead', 'alive'];
  return {
    id: 'study',
    variables: [
      { id: 'v-score', name: 'score', type: 'number', role: 'continuous' },
      { id: 'v-after', name: 'score after', type: 'number', role: 'continuous' },
      { id: 'v-group', name: 'group', type: 'text', role: 'nominal', levels: ['b', 'a'] },
      { id: 'v-time', name: 'time', type: 'number', role: 'continuous' },
      { id: 'v-status', name: 'status', type: 'text', role: 'nominal' },
    ],
    rows: score.map((value, index) => ({
      __rowId: 'r' + index, score: value, 'score after': after[index], group: group[index], time: time[index], status: status[index],
    })),
  };
}

// The binding, definition and a fresh state of one generated section.
function setup(fn, overloadId) {
  const binding = bindingFor('rs:' + fn);
  const data = manifest(binding.area);
  const overload = overloadBinding(binding, overloadId);
  const definition = formDefinition(data, fn, overload.id);
  const metadata = functionMetadata(data, fn);
  const overloadMetadata = metadata.overloads.find((item) => item.id === overload.id);
  return { binding, overload, definition, metadata, overloadMetadata, state: createFormState(definition, overload) };
}
function call(setupResult, state, dataset, models = []) {
  const { binding, overload, definition, metadata, overloadMetadata } = setupResult;
  const resolved = resolveCall({ definition, overloadMetadata, overload, state, dataset, models });
  const outcome = invokeUiFunction(apis[entryPointOf(metadata)][binding.fn], definition, resolved.values, resolved.context);
  return { resolved, outcome };
}

test('formula names: syntactic names stay; other characters are written by their code', () => {
  const names = formulaNames([
    { id: 'a', name: 'score' }, { id: 'b', name: '体重 kg' }, { id: 'c', name: '1st' }, { id: 'd', name: '体重.kg' }, { id: 'e', name: 'sepal.length' },
  ]);
  assert.deepEqual([...names.values()], ['score', '体重_x20_kg', '._x31_st', '体重.kg', 'sepal.length']);
});

test('tTest, two groups: the slots build the formula; the group order of the data definition is passed as levels', () => {
  const setupResult = setup('tTest', 'sig-02');
  const dataset = study();
  const state = { ...setupResult.state, slots: { response: 'v-score', group: 'v-group' } };
  const { resolved, outcome } = call(setupResult, state, dataset);
  assert.equal(resolved.values.formula, 'score ~ group');
  assert.deepEqual(resolved.values['options.levels'], { group: ['b', 'a'] });
  assert.deepEqual(resolved.columnIds, ['v-group', 'v-score']);
  assert.ok(outcome.ok, JSON.stringify(outcome.errors));
  const direct = rstatsTests.tTest('score ~ group', { score: dataset.rows.map((row) => row.score), group: dataset.rows.map((row) => row.group) }, { levels: { group: ['b', 'a'] } });
  assert.equal(outcome.value.statistic, direct.statistic);
  assert.ok(outcome.value.statistic > 0, 'group b (higher scores) is the first sample');
  assert.deepEqual(stateColumnIds(state, setupResult.overload, dataset), ['v-group', 'v-score']);
});

test('tTest, paired: two columns of values (one with a space in its name)', () => {
  const setupResult = setup('tTest', 'sig-01');
  const dataset = study();
  const state = { ...setupResult.state, values: { ...setupResult.state.values, x: { column: 'v-score' }, y: { column: 'v-after' }, 'options.paired': true } };
  const { resolved, outcome } = call(setupResult, state, dataset);
  assert.ok(outcome.ok, JSON.stringify(outcome.errors));
  const direct = rstatsTests.tTest(dataset.rows.map((row) => row.score), dataset.rows.map((row) => row['score after']), { paired: true });
  assert.equal(outcome.value.statistic, direct.statistic);
  assert.deepEqual(resolved.columnIds, ['v-after', 'v-score']);
});

test('a column that is no longer in the data is a problem, not a call with a missing value', () => {
  const setupResult = setup('tTest', 'sig-01');
  const dataset = study();
  const state = { ...setupResult.state, values: { x: { column: 'v-gone' } } };
  const resolved = resolveCall({ ...setupResult, state, dataset });
  assert.deepEqual(resolved.problems, [{ path: 'x', code: 'columnMissing' }]);
  assert.equal(resolved.values.x, undefined);
});

test('a column that is gone is no problem in a field that is not shown', () => {
  const setupResult = setup('escalc', 'sig-01');
  const values = { ...setupResult.state.values, measure: 'PLO', 'options.xi': { column: 'v-time' }, 'options.ni': { column: 'v-score' }, 'options.ri': { column: 'v-gone' } };
  const hidden = resolveCall({ ...setupResult, state: { ...setupResult.state, values }, dataset: study() });
  assert.deepEqual(hidden.problems, []);
  assert.deepEqual(hidden.columnIds, ['v-score', 'v-time']);
  const shown = resolveCall({ ...setupResult, state: { ...setupResult.state, values: { ...values, measure: 'ZCOR' } }, dataset: study() });
  assert.deepEqual(shown.problems, [{ path: 'options.ri', code: 'columnMissing' }]);
});

test('a column that is set not to be used is a problem, as a value and in a formula made from the choices', () => {
  const unused = (id) => { const dataset = study(); return { ...dataset, variables: dataset.variables.map((variable) => (variable.id === id ? { ...variable, excluded: true } : variable)) }; };
  const setupResult = setup('tTest', 'sig-01');
  const state = { ...setupResult.state, values: { x: { column: 'v-score' } } };
  assert.deepEqual(resolveCall({ ...setupResult, state, dataset: unused('v-score') }).problems, [{ path: 'x', code: 'columnExcluded', column: 'score' }]);
  assert.deepEqual(resolveCall({ ...setupResult, state, dataset: unused('v-after') }).problems, []);
});

test('coxph: Surv(time, event) from the slots, the event value as binary levels', () => {
  const setupResult = setup('coxph', 'sig-02');
  const dataset = study();
  const state = { ...setupResult.state, slots: { time: 'v-time', event: 'v-status', covariates: ['v-score'] }, levels: { 'v-status': ['alive', 'dead'] } };
  const { resolved, outcome } = call(setupResult, state, dataset);
  assert.equal(resolved.values.formula, 'Surv(time, status) ~ score');
  assert.deepEqual(resolved.values['options.levels'], { status: ['alive', 'dead'] });
  assert.ok(outcome.ok, JSON.stringify(outcome.errors));
  const coded = { time: dataset.rows.map((row) => row.time), status: dataset.rows.map((row) => (row.status === 'dead' ? 1 : 0)), score: dataset.rows.map((row) => row.score) };
  assert.equal(outcome.value.coefficients[0], rstatsTests.coxph('Surv(time, status) ~ score', coded).coefficients[0]);
});

test('emmeans of an lm card: the model comes from the Notebook, specs are column names', () => {
  const lmSetup = setup('lm', 'sig-01');
  const dataset = study();
  const lmState = { ...lmSetup.state, slots: { response: 'v-score', predictors: ['v-group', 'v-time'] } };
  const lm = call(lmSetup, lmState, dataset);
  assert.ok(lm.outcome.ok, JSON.stringify(lm.outcome.errors));
  const records = [{ id: 'card-lm', section: 'rs:lm', result: { values: lm.outcome.value }, dependencies: { columnIds: lm.resolved.columnIds } }];
  const models = notebookModels(records);
  assert.deepEqual(models.map((model) => [model.id, model.fitClass]), [['card-lm', 'lm']]);
  const emmSetup = setup('emmeans', 'sig-03');
  const state = { ...emmSetup.state, values: { ...emmSetup.state.values, object: { card: 'card-lm' }, specs: { columns: ['v-group'] } } };
  const { resolved, outcome } = call(emmSetup, state, dataset, models);
  assert.deepEqual(resolved.context, { fitClass: 'lm' });
  assert.deepEqual(resolved.columnIds, ['v-group', 'v-score', 'v-time']);
  assert.ok(outcome.ok, JSON.stringify(outcome.errors));
  assert.equal(outcome.value.emmean?.length ?? outcome.value.grid?.length ?? 2, 2);
  assert.deepEqual(resolveCall({ ...emmSetup, state, dataset, models: [] }).problems, [{ path: 'object', code: 'modelMissing' }]);
});

test('a column written into a field of text is found by the name it has in the data, also one with a space', () => {
  const lmSetup = setup('lm', 'sig-01');
  const dataset = study();
  const lm = call(lmSetup, { ...lmSetup.state, slots: { response: 'v-score', predictors: ['v-time'] } }, dataset);
  const models = notebookModels([{ id: 'card-lm', section: 'rs:lm', result: { values: lm.outcome.value }, dependencies: { columnIds: lm.resolved.columnIds } }]);
  const addSetup = setup('add1', 'sig-01');
  const scopeOf = (scope) => {
    const state = { ...addSetup.state, values: { ...addSetup.state.values, fit: { card: 'card-lm' }, 'options.scope': scope } };
    assert.ok(stateColumnIds(state, addSetup.overload, dataset).includes('v-after'), scope);
    return resolveCall({ ...addSetup, state, dataset, models }).values['options.scope'];
  };
  assert.equal(scopeOf('~ `score after` + group'), '~ score_x20_after + group');
  assert.equal(scopeOf('score after'), 'score_x20_after');
});

test('bindings: every overload, path and category exists, with English and Japanese text', () => {
  const categories = new Set(analysisCatalogue.map((group) => group.id));
  const indexText = readFileSync(new URL('../src/generated/bindings/index.js', import.meta.url), 'utf8');
  const listed = new Set([...indexText.matchAll(/from '\.\/([^']+)';/g)].map((match) => match[1]));
  const lower = [...listed].map((file) => file.toLowerCase());
  assert.equal(new Set(lower).size, lower.length, 'two binding files differ only in case (use <name>.upper.js)');
  const dir = new URL('../src/generated/bindings/', import.meta.url);
  for (const area of readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
    for (const file of readdirSync(new URL(area.name + '/', dir))) assert.ok(listed.has(`${area.name}/${file}`), `${area.name}/${file} is not in bindings/index.js`);
  }
  for (const binding of bindings) {
    const metadata = functionMetadata(manifest(binding.area), binding.fn);
    assert.ok(metadata, `${binding.fn} is in metadata/${binding.area}.json`);
    assert.equal(metadata.uiRole, 'analysis', binding.fn);
    assert.ok(categories.has(binding.category), `${binding.fn}: category ${binding.category}`);
    for (const field of ['title', 'terms']) for (const code of ['en', 'ja']) assert.ok(binding[field]?.[code]?.length, `${binding.fn}.${field}.${code}`);
    assert.ok(binding.overloads.length, binding.fn);
    const keys = binding.overloads.map((overload) => overload.key ?? overload.id);
    assert.equal(new Set(keys).size, keys.length, `${binding.fn}: an overload shown twice needs a distinct key`);
    for (const overload of binding.overloads) {
      const found = metadata.overloads.find((item) => item.id === overload.id);
      assert.ok(found, `${binding.fn} ${overload.id}`);
      const paths = new Set(formDefinition(manifest(binding.area), binding.fn, overload.id).controls.map((control) => control.path));
      if (binding.overloads.length > 1) for (const code of ['en', 'ja']) assert.ok(overload.label?.[code], `${binding.fn} ${overload.id} label.${code}`);
      const used = [...Object.keys(overload.columns ?? {}), ...Object.keys(overload.models ?? {}), ...(overload.hidden ?? []), ...(overload.basic ?? []), ...(overload.more ?? []), ...(overload.solves ?? []).flat(), ...(overload.formula ? [overload.formula.path] : [])];
      for (const path of used) assert.ok(paths.has(path), `${binding.fn} ${overload.id}: ${path}`);
      for (const kind of Object.values(overload.columns ?? {})) assert.ok(['values', 'matrix', 'name', 'names', 'position', 'frame', 'data'].includes(kind), `${binding.fn}: ${kind}`);
      for (const spec of Object.values(overload.models ?? {})) {
        const kinds = Array.isArray(spec) ? spec : spec.kinds;
        assert.ok(kinds?.length && kinds.every((kind) => typeof kind === 'string'), `${binding.fn} ${overload.id}: models`);
      }
      for (const slot of Object.keys(overload.formula?.slots ?? {})) assert.ok(overload.formula.template?.includes(`{${slot}}`), `${binding.fn}: slot ${slot}`);
      for (const path of Object.keys(overload.scales ?? {})) assert.ok(paths.has(path), `${binding.fn} ${overload.id}: scales ${path}`);
    }
  }
});

test('t() names the generated analyses', () => {
  assert.equal(generatedSectionLabel('rs:tTest', 'ja'), 't 検定 (全オプション)');
  assert.equal(createTranslator('de')('rs:coxph'), 'Cox proportional hazards model');
  assert.equal(createTranslator('en')('rs:unknown'), 'rs:unknown');
});

// Every binding and overload is called once on a small data set, with columns chosen by role: a check that
// the binding gives rStats.js a call it accepts (not of the statistics; those are rStats.js's own tests).
// Functions whose required inputs are typed numbers the smoke test does not know (checked by hand).
const NEEDS_TYPED_VALUES = new Set(['bootTTOST']);
// Calls that fail only because the small sample data do not meet the function's conditions (0/1 responses,
// square or 2 x 2 tables, complete block designs, typed power-analysis values, ...). Each was classified as
// "synthetic data" in docs/rstats-ui/REVIEW.md (CHECKS.md section); a new failure is not in this list.
const SYNTHETIC_DATA_MISMATCH = new Set([
  'acf2Ar sig-01',
  'asDist sig-01',
  'betareg sig-01',
  'boschlooTest sig-01',
  'clogit sig-01',
  'cochranQTest sig-01',
  'cvGlmnet sig-01',
  'diagnosticTests sig-01',
  'frdAllPairsConoverTest sig-02',
  'frdAllPairsNemenyiTest sig-02',
  'frdManyOneNemenyiTest sig-02',
  'free1way sig-01',
  'glm sig-01',
  'glmer sig-01',
  'holtWinters sig-01',
  'kappa2 sig-01',
  'lda sig-03',
  'match sig-01',
  'mcnemarTest sig-01',
  'metabin sig-01',
  'metacor sig-01',
  'discomb sig-01',
  'netmeta sig-01',
  'netposet sig-01',
  'oddsRatio sig-01',
  'pageTest sig-02',
  'pairwisePropTest sig-01',
  'paretoChart sig-01',
  'periodicSpline sig-01',
  'pivotWider sig-01',
  'powerAnovaTest sig-01',
  'powerPropTest sig-01',
  'powerTTest sig-01',
  'propTest sig-01',
  'propTrendTest sig-01',
  'pwr2p2nTest sig-01',
  'pwr2pTest sig-01',
  'pwrAnovaTest sig-01',
  'pwrF2Test sig-01',
  'pwrNormTest sig-01',
  'pwrPTest sig-01',
  'pwrRTest sig-01',
  'pwrT2nTest sig-01',
  'pwrTTest sig-01',
  'qcc sig-01',
  'rmaMh sig-01',
  'rmaMv sig-01',
  'rmaPeto sig-01',
  'rmst2 sig-01',
  'runsTest sig-01',
  'stuartMaxwellTest sig-01',
  'subset sig-01',
  'tTOST sig-01',
  'weightit sig-01',
  'wilcoxTOST sig-01',
  'wpCorrelation sig-01',
  'zTest sig-01',
]);

test('every binding (but model pickers) runs on sample data with columns chosen by role', () => {
  const blocks = [1, 2, 3, 4, 5];
  const treatments = ['a', 'b', 'c'];
  const rows = blocks.flatMap((block) => treatments.map((treatment, index) => ({ block, treatment, index })))
    .map(({ block, treatment, index }, row) => ({
      __rowId: 'r' + row, y: 10 + block * 1.3 + index * 2.1 + ((row * 7) % 5) / 3, x1: 3 + ((row * 5) % 7) / 2, x2: 1 + ((row * 3) % 11) / 4,
      g3: treatment, g2: row % 2 ? 'p' : 'q', block: 'B' + block, time: 2 + ((row * 4) % 9), status: row % 3 ? 1 : 0,
    }));
  const dataset = {
    id: 'smoke',
    variables: [
      { id: 'y', name: 'y', type: 'number', role: 'continuous' }, { id: 'x1', name: 'x1', type: 'number', role: 'continuous' },
      { id: 'x2', name: 'x2', type: 'number', role: 'continuous' }, { id: 'g3', name: 'g3', type: 'text', role: 'nominal' },
      { id: 'g2', name: 'g2', type: 'text', role: 'nominal' }, { id: 'block', name: 'block', type: 'text', role: 'nominal' },
      { id: 'time', name: 'time', type: 'number', role: 'continuous' }, { id: 'status', name: 'status', type: 'integer', role: 'nominal' },
    ],
    rows,
  };
  const byRole = { response: 'y', time: 'time', event: 'status', block: 'block' };
  const failures = [];
  for (const binding of bindings.filter((item) => !item.overloads.some((overload) => overload.models))) {
    for (const overload of binding.overloads) {
      // A slot without a role in a template after "|" is the block; other columns: x1, x2 in turn.
      const spare = ['x1', 'x2'];
      for (const groups of ['g3', 'g2']) {
        const setupResult = setup(binding.fn, overload.key ?? overload.id);
        const slots = Object.fromEntries(Object.entries(overload.formula?.slots ?? {}).map(([name, slot]) => {
          const column = slot.role === 'group' ? groups : byRole[slot.role] ?? byRole[name] ?? spare.shift();
          return [name, slot.multiple ? [column] : column];
        }));
        // Columns of values by the name of the argument; other numeric ones take y, x1, x2 in turn.
        const named = { time: 'time', status: 'status', event: 'status', g: groups, group: groups, groups, subject: 'block', id: 'block', block: 'block', cluster: 'block', weights: 'x2', treat1: 'g3', treat2: 'g2', studlab: 'block' };
        const numeric = ['y', 'x1', 'x2'];
        const values = { ...setupResult.state.values };
        for (const [path, kind] of Object.entries(overload.columns ?? {})) {
          const name = path.split('.').at(-1);
          if (kind === 'matrix' && !path.startsWith('options.')) { values[path] = { columns: ['y', 'x1', 'x2'] }; continue; }
          if (kind !== 'values'|| (path.startsWith('options.') && !named[name])) continue;
          values[path] = { column: named[name] ?? numeric.shift() ?? 'y' };
        }
        let error;
        try {
          const { outcome } = call(setupResult, { ...setupResult.state, values, slots }, dataset);
          if (outcome.ok) { error = null; } else error = JSON.stringify(outcome.errors.map((item) => item.message));
        } catch (thrown) {
          error = thrown.message;
        }
        if (!error) break;
        // A form that needs numbers typed by the user (power and sample-size calculations, counts) cannot
        // be filled here: only an error about something else fails the test.
        const typed = /^\["A value is required for [^"]+\."(,"A value is required for [^"]+\.")*\]$/.test(error) || NEEDS_TYPED_VALUES.has(binding.fn);
        if (groups === 'g2' && !typed && !SYNTHETIC_DATA_MISMATCH.has(`${binding.fn} ${overload.id}`)) failures.push(`${binding.fn} ${overload.id}: ${error}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('a control that takes several fitted models: anova of two lm cards', () => {
  const dataset = study();
  const lmSetup = setup('lm', 'sig-01');
  const fit = (predictors) => call(lmSetup, { ...lmSetup.state, slots: { response: 'v-score', predictors } }, dataset);
  const small = fit(['v-group']);
  const large = fit(['v-group', 'v-time']);
  const records = [
    { id: 'small', section: 'rs:lm', result: { values: small.outcome.value }, dependencies: { columnIds: small.resolved.columnIds } },
    { id: 'large', section: 'rs:lm', result: { values: large.outcome.value }, dependencies: { columnIds: large.resolved.columnIds } },
  ];
  const data = manifest('tests');
  const definition = formDefinition(data, 'anova', 'sig-01');
  const overload = { id: 'sig-01', models: { fit: ['lm'], fits: { kinds: ['lm'], multiple: true } } };
  const state = { ...createFormState(definition, overload), values: { fit: { card: 'small' }, fits: { cards: ['large'] } } };
  const resolved = resolveCall({ definition, overloadMetadata: null, overload, state, dataset, models: notebookModels(records) });
  assert.equal(resolved.values.fits.length, 1);
  assert.deepEqual(resolved.columnIds, ['v-group', 'v-score', 'v-time']);
  assert.deepEqual(stateColumnIds(state, overload, dataset, records), ['v-group', 'v-score', 'v-time']);
  const outcome = invokeUiFunction(rstatsTests.anova, definition, resolved.values, resolved.context);
  assert.ok(outcome.ok, JSON.stringify(outcome.errors));
  const direct = rstatsTests.anova(small.outcome.value, large.outcome.value);
  assert.deepEqual(JSON.parse(JSON.stringify(outcome.value)), JSON.parse(JSON.stringify(direct)));
});

test('several columns as a matrix (rows are observations): cronbachAlpha of three items', () => {
  const dataset = study();
  const data = manifest('tests');
  const definition = formDefinition(data, 'cronbachAlpha', 'sig-01');
  const overload = { id: 'sig-01', columns: { x: 'matrix' } };
  const state = { ...createFormState(definition, overload), values: { x: { columns: ['v-score', 'v-after', 'v-time'] } } };
  const resolved = resolveCall({ definition, overloadMetadata: null, overload, state, dataset });
  assert.deepEqual(resolved.values.x[0], [5.1, 5.6, 5]);
  assert.deepEqual(resolved.columnIds, ['v-after', 'v-score', 'v-time']);
  const outcome = invokeUiFunction(rstatsTests.cronbachAlpha, definition, resolved.values, resolved.context);
  assert.ok(outcome.ok, JSON.stringify(outcome.errors));
  assert.equal(outcome.value.alpha, rstatsTests.cronbachAlpha(resolved.values.x).alpha);
});

test('an overload shown twice (by key) and a formula written by the user', () => {
  const binding = { fn: 'x', overloads: [{ id: 'sig-01', columns: { x: 'values' } }, { id: 'sig-01', key: 'table', columns: { x: 'matrix' } }] };
  assert.equal(overloadBinding(binding, 'table').columns.x, 'matrix');
  assert.equal(overloadBinding(binding, 'sig-01').columns.x, 'values');
  const data = manifest('regression');
  const definition = formDefinition(data, 'nls', 'sig-01');
  const overload = { id: 'sig-01', formula: { path: 'formula' } };
  const state = createFormState(definition, overload);
  assert.equal(state.formula, '', 'no template: the formula starts as text');
  const dataset = {
    variables: [{ id: 'v-x', name: 'x', type: 'number', role: 'continuous' }, { id: 'v-y', name: 'y', type: 'number', role: 'continuous' }],
    rows: [1, 2, 3, 4, 5, 6, 7, 8].map((x) => ({ x, y: 2 * Math.exp(0.3 * x) * (1 + ((x * 7) % 3 - 1) / 50) })),
  };
  const written = { ...state, formula: 'y ~ a * exp(b * x)', values: { ...state.values, 'options.start': { a: 1, b: 0.2 } } };
  const resolved = resolveCall({ definition, overloadMetadata: null, overload, state: written, dataset });
  assert.deepEqual(resolved.columnIds, ['v-x', 'v-y']);
  const outcome = invokeUiFunction(apis.regression.nls, definition, resolved.values, resolved.context);
  assert.ok(outcome.ok, JSON.stringify(outcome.errors));
});
