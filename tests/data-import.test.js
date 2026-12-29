// Files read one after another (composables/useDataImport.js): only the one asked for last may fill the dialog.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ref } from 'vue';
import { useDataImport } from '../src/composables/useDataImport.js';

const later = () => { let go; const wait = new Promise((resolve) => { go = resolve; }); return { wait, go }; };
/** A CSV whose content comes only when it is let go. */
function slowFile(name, text) {
  const file = new File([text], name, { type: 'text/csv' });
  const gate = later();
  for (const method of ['arrayBuffer', 'text', 'slice']) {
    const own = file[method].bind(file);
    if (method !== 'slice') file[method] = async () => { await gate.wait; return own(); };
  }
  return { file, go: gate.go };
}
const chosen = (file) => ({ target: { files: [file], value: file.name, closest: () => null } });
const made = () => useDataImport({ applyDatasetDefaults() {}, commitDatasetChange() {}, importDialogOpener: ref(null), locale: ref('en'), section: ref('data'), t: (key) => key });
const names = (it) => it.pendingDataset.value?.variables.map(({ name }) => name);

test('a file chosen while another is read is the one shown, whichever is ready first', async () => {
  const it = made();
  const [a, b] = [slowFile('a.csv', 'first\n1\n2\n'), slowFile('b.csv', 'second\n3\n4\n')];
  const [readA, readB] = [it.importDataFile(chosen(a.file)), it.importDataFile(chosen(b.file))];
  b.go();
  await readB;
  assert.deepEqual(names(it), ['second']);
  a.go();
  await readA;
  assert.deepEqual(names(it), ['second']);
  assert.equal(it.pendingImportFile.value.name, 'b.csv');
});

test('cancelled while its settings are applied, the dialog stays closed', async () => {
  const it = made();
  const file = new File(['x;y\n1;2\n'], 'c.csv', { type: 'text/csv' });
  await it.importDataFile(chosen(file));
  assert.ok(it.pendingDataset.value);
  const gate = later();
  for (const method of ['arrayBuffer', 'text']) { const own = file[method].bind(file); file[method] = async () => { await gate.wait; return own(); }; }
  it.updateImportDelimiter(';');
  const applied = it.applyImportSettings();
  assert.equal(it.importSettingsBusy.value, true);
  it.cancelImport();
  assert.equal(it.importSettingsBusy.value, false);
  gate.go();
  await applied;
  assert.equal(it.pendingDataset.value, null);
  assert.equal(it.importOptionsJson.value, '{}');
});

test('settings changed while others are applied stay in the dialog, to be applied next', async () => {
  const it = made();
  const file = new File(['x;y\n1;2\n'], 'c.csv', { type: 'text/csv' });
  await it.importDataFile(chosen(file));
  const gate = later();
  for (const method of ['arrayBuffer', 'text']) { const own = file[method].bind(file); file[method] = async () => { await gate.wait; return own(); }; }
  it.updateImportDelimiter(';');
  const applied = it.applyImportSettings();
  it.updateImportRowNames('1');
  const changed = it.importOptionsJson.value;
  gate.go();
  await applied;
  assert.equal(it.importOptionsJson.value, changed);
  assert.equal(it.importOptionsDirty.value, true);
  await it.applyImportSettings();
  assert.equal(it.importOptionsDirty.value, false);
});
