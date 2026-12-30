// What keeps the page quick when a result holds a value for each of many rows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { isReactive, reactive, ref, watch, nextTick } from 'vue';
import { normalizeNotebookBlocksOnLoad, replaceNotebookBlock, withPlainParts } from '../src/services/notebook.js';
import { analysisSignature } from '../src/services/analysis-signature.js';
import { creationDataset, hasCreationDataset } from '../src/services/dataset-versions.js';
import { numbersText, readNumbers, writeNumbers } from '../src/services/project-file.js';

const card = (extra = {}) => ({ id: 'a', section: 'regression', title: 'A', status: 'latest', result: { residuals: [1, 2] }, inputSnapshot: { dataset: { variables: [{ id: 'v', name: 'v' }], rows: [{ __rowId: 'r', v: 1 }] } }, ...extra });

test('Vue does not look into the result and the kept data of a card, new or read from a file', async () => {
  for (const blocks of [[withPlainParts(card())], normalizeNotebookBlocksOnLoad([card()], {})]) {
    const history = ref(blocks);
    assert.ok(isReactive(history.value[0]));
    assert.ok(!isReactive(history.value[0].result));
    assert.ok(!isReactive(history.value[0].inputSnapshot));
    assert.deepEqual(JSON.parse(JSON.stringify(history.value[0].result)), { residuals: [1, 2] });
    // A changed card is still noticed.
    let seen = 0;
    watch(history, () => { seen += 1; }, { deep: true });
    history.value[0].title = 'B';
    await nextTick();
    history.value = replaceNotebookBlock(history.value, 'a', { result: { residuals: [3] } });
    await nextTick();
    assert.equal(seen, 2);
  }
  assert.doesNotThrow(() => withPlainParts({ result: null, inputSnapshot: undefined }));
});

test('data have the same signature with and without the proxy of Vue', () => {
  const make = () => ({ id: 'd', variables: [{ id: 'v', name: 'v', type: 'number' }], rows: [{ __rowId: 'b', v: 1 }, { __rowId: 'a', v: null }] });
  for (const dependencies of [{ columnIds: ['v'] }, { columnIds: ['v'], rowOrderSensitive: true }, { datasetWide: true }]) {
    assert.equal(analysisSignature(reactive(make()), dependencies), analysisSignature(make(), dependencies));
  }
});

test('whether the data of a card can be loaded is known without copying them', () => {
  const versions = { k: { dataset: { variables: [], rows: [] } } };
  for (const record of [null, card(), card({ inputSnapshot: null }), card({ datasetVersion: 'k', inputSnapshot: null }), card({ datasetVersion: 'gone', inputSnapshot: null })]) {
    assert.equal(hasCreationDataset(record, versions), Boolean(creationDataset(record, versions)));
  }
});

test('the numbers JSON does not have come back from the text, too', () => {
  const value = [{ result: { p: NaN, upper: Infinity, lower: -Infinity, n: 3 } }];
  assert.equal(numbersText(value), JSON.stringify(writeNumbers(value)));
  assert.deepEqual(readNumbers(JSON.parse(numbersText(value))), value);
});
