import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_DATA, autopilotOn, mayAsk, storageApart } from '../src/autopilot/gate.js';
import { SCRIPTS } from '../src/autopilot/scripts/index.js';
import { SAMPLE_DATASETS_BASE } from '../src/services/sample-datasets.js';

// The browser parts are in e2e/autopilot.spec.js.
const storage = (entries) => {
  const map = new Map(Object.entries(entries));
  return { map, get length() { return map.size; }, key: (i) => [...map.keys()][i] ?? null, getItem: (key) => map.get(key) ?? null, setItem: (key, value) => { map.set(key, String(value)); }, removeItem: (key) => { map.delete(key); } };
};

test('the autopilot is off without its address', () => assert.equal(autopilotOn, false));

test('a storage apart never sees or changes what is not its own', () => {
  const real = storage({ rStatsStudioLocale: 'ja', 'autopilot:other:x': '1' });
  const apart = storageApart(real, 'autopilot:me:');
  assert.equal(apart.getItem('rStatsStudioLocale'), null);
  apart.setItem('rStatsStudioLocale', 'de');
  apart.setItem('b', 2);
  assert.deepEqual([apart.getItem('rStatsStudioLocale'), apart.length, apart.key(0), apart.key(9)], ['de', 2, 'rStatsStudioLocale', null]);
  apart.removeItem('rStatsStudioLocale');
  apart.clear();
  assert.equal(apart.length, 0);
  assert.deepEqual(Object.fromEntries(real.map), { rStatsStudioLocale: 'ja', 'autopilot:other:x': '1' });
});

test('only the app itself and the sample data may be asked', () => {
  assert.equal(SAMPLE_DATA, SAMPLE_DATASETS_BASE);
  const origin = 'https://rstats-studio.emuyn.net';
  for (const address of ['/assets/a.js', origin + '/x', SAMPLE_DATA + 'catalog.json', 'blob:' + origin + '/1', 'data:text/plain,a']) assert.ok(mayAsk(address, origin), address);
  for (const address of ['/__license?action=account', 'https://api.emuyn.net/rstats/license.php?action=account', 'https://identitytoolkit.googleapis.com/v1/accounts', 'https://numero-uno-jpn.github.io/other', origin + '.example.com/']) assert.ok(!mayAsk(address, origin), address);
});

test('the scripts: their names differ, and every caption is in Japanese and English', () => {
  assert.equal(new Set(SCRIPTS.map(({ id }) => id)).size, SCRIPTS.length);
  for (const { id, title, steps } of SCRIPTS) {
    for (const text of [title, ...steps.map(({ say }) => say).filter(Boolean)]) assert.ok(text.ja && text.en, id);
    const shots = steps.map(({ shot }) => shot).filter(Boolean);
    assert.ok(shots.length && new Set(shots).size === shots.length, id);
  }
});
