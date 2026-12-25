// Sample sizes whose fields were misleading (docs/UI_SPECIFICATION.ja.md §61): what is hidden has no effect on the result, and
// the test group of a non-inferiority trial with hazards is the one that the calculation takes as such.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bindingFor } from '../src/generated/catalog.js';
import { RENAMED_FIELDS, fieldNameOf } from '../src/i18n/options/field-names.js';
import { OPTION_LOCALES } from '../src/i18n/options/index.js';
import { loadRStats } from '../src/services/rstats.js';

const { core } = await loadRStats();

test('the settings hidden from the sizes for superiority, non-inferiority and equivalence change nothing', () => {
  const calls = {
    epiSssupc: [74, 70, 12, 3], epiSssupb: [0.7, 0.6, 0.05], epiSsninfc: [71, 70, 10, 4], epiSsninfb: [0.68, 0.65, 0.05], epiSsequc: [72, 70, 10, 5], epiSsequb: [0.62, 0.6, 0.1],
  };
  const other = { 'options.type': { type: 'equality' }, 'options.sidedTest': { sidedTest: 2 } };
  for (const [fn, values] of Object.entries(calls)) {
    const { hidden } = bindingFor(`rs:${fn}`).overloads[0];
    const usual = core[fn](...values, { power: 0.8 });
    for (const path of Object.keys(other)) {
      const changed = core[fn](...values, { power: 0.8, ...other[path] });
      if (hidden.includes(path)) assert.deepEqual(changed, usual, `${fn} ${path}`);
      else assert.notEqual(changed.nTotal, usual.nTotal, `${fn} ${path} is shown and counts`);
    }
  }
});

test('non-inferiority of hazards: a better test group needs fewer patients, a worse one more', () => {
  const survival = (test_, control) => core.twoSampleSurvivalNis(0.025, 0.2, test_, control, 1, 5, 2, 0, -0.05);
  assert.ok(survival(0.07, 0.1) < survival(0.1, 0.1) && survival(0.1, 0.1) < survival(0.12, 0.1));
  const cox = (controlOverTest) => core.coxNis(0.025, 0.2, Math.log(controlOverTest), 0.5, 0.4, Math.log(1 / 1.3));
  assert.ok(cox(1.2) < cox(1) && cox(1) < cox(0.9));
  assert.match(fieldNameOf('twoSampleSurvivalNis', 'lam1', 'en'), /test group/);
  for (const [field, names] of Object.entries(RENAMED_FIELDS)) assert.ok(names.length === OPTION_LOCALES.length && names.every(Boolean), field);
});
