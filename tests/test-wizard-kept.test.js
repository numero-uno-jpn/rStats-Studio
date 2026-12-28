// The answers of the wizard when it is opened again (composables/useTestWizard.js): an order of categories holds only for
// the categories it was confirmed for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ref } from 'vue';
import { useTestWizard } from '../src/composables/useTestWizard.js';

const grades = (levels) => ({
  id: 'd',
  variables: [{ id: 'g', name: 'g', type: 'factor', role: 'ordinal', levels }, { id: 'y', name: 'y', type: 'number', role: 'continuous' }],
  rows: levels.map((g, i) => ({ __rowId: String(i), g, y: i })),
});
const rest = { purpose: 'groups', outcome: 'y', group: 'g' };
const answers = { ...rest, 'levels.g': ['low', 'mid', 'high'], test: 'jt' };
function closedWith(data) {
  const dataset = ref(data);
  const wizard = useTestWizard({ analysisOptionRefs: {}, dataset, navigate() {}, runAndShowResults() {}, updateVariableDefinition() {} });
  wizard.openTestWizard();
  wizard.closeTestWizard(answers);
  return { dataset, reopened: () => { wizard.openTestWizard(); return wizard.testWizardAnswers.value; } };
}

test('the answers come back while the categories are the same, also when other values changed', () => {
  const { dataset, reopened } = closedWith(grades(['high', 'low', 'mid']));
  dataset.value = { ...dataset.value, rows: dataset.value.rows.map((row) => ({ ...row, y: 9 })) };
  assert.deepEqual(reopened(), answers);
});

test('an order is asked again after a category came, went or was moved; the other answers stay', () => {
  for (const changed of [['high', 'low', 'mid', 'top'], ['high', 'low'], ['mid', 'high', 'low']]) {
    const { dataset, reopened } = closedWith(grades(['high', 'low', 'mid']));
    dataset.value = grades(changed);
    assert.deepEqual(reopened(), rest);
  }
});
