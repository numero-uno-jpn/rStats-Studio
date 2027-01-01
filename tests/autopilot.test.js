import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_DATA, autopilotOn, mayAsk, storageApart } from '../src/autopilot/gate.js';
import { brokenText, differences } from '../src/autopilot/checks.js';
import { createRandom } from '../src/autopilot/random.js';
import { shorten } from '../src/autopilot/shorten.js';
import { readFileSync, readdirSync } from 'node:fs';
import { DEMOS } from '../src/data/demos.js';
import { DEMO_LOCALES, demoCopy } from '../src/i18n/demos.js';
import { loadDemo } from '../src/services/demos.js';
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

const demoFile = (id, name) => readFileSync(new URL('../public/demos/' + id + '/' + name, import.meta.url), 'utf8');
test('the demos: each has its files and its card, and every caption is in all 8 languages', () => {
  const ids = DEMOS.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(readdirSync(new URL('../public/demos/', import.meta.url)).sort(), [...ids].sort());
  for (const { id, seconds } of DEMOS) {
    const { steps, files = [] } = JSON.parse(demoFile(id, 'demo.json'));
    for (const text of steps.map(({ say }) => say).filter(Boolean)) assert.deepEqual(Object.keys(text).sort(), [...DEMO_LOCALES].sort(), id);
    const shots = steps.map(({ shot }) => shot).filter(Boolean);
    assert.ok(shots.length && new Set(shots).size === shots.length, id);
    for (const name of files) assert.ok(demoFile(id, name), name);
    assert.deepEqual(steps.filter((step) => step.do === 'data').map(({ file }) => file), files, id);
    assert.ok(seconds > 0);
  }
});

test('the words of the demos are in all 8 languages, and do not name the autopilot', () => {
  const shape = (value) => (typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)])) : typeof value);
  assert.equal(DEMO_LOCALES.length, 8);
  for (const locale of DEMO_LOCALES) {
    assert.deepEqual(shape(demoCopy(locale)), shape(demoCopy('en')), locale);
    assert.deepEqual(Object.keys(demoCopy(locale).demos).sort(), DEMOS.map(({ id }) => id).sort());
    assert.doesNotMatch(JSON.stringify(demoCopy(locale)), /auto ?pilot|オートパイロット/i);
  }
});

test('a demo comes with its data, or not at all', async () => {
  const answers = { 'demo.json': '{"steps":[{"do":"say"}],"files":["a.csv"]}', 'a.csv': 'x' };
  const ask = (missing) => async (address) => {
    const [, name] = /([^/]+)\?v=\d/.exec(address);
    return new Response(answers[name], { status: name === missing ? 404 : 200 });
  };
  assert.deepEqual(await loadDemo('any', ask()), { steps: [{ do: 'say' }], files: { 'a.csv': 'x' } });
  for (const name of Object.keys(answers)) await assert.rejects(loadDemo('any', ask(name)), /404/);
});

test('chance is the same for the same number, and goes on from its state', () => {
  const [a, b] = [createRandom(7), createRandom(7)];
  const first = Array.from({ length: 20 }, a.next);
  assert.deepEqual(Array.from({ length: 20 }, b.next), first);
  assert.ok(first.every((x) => x >= 0 && x < 1) && new Set(first).size === 20);
  assert.notDeepEqual(Array.from({ length: 20 }, createRandom(8).next), first);
  const later = createRandom(a.state);
  assert.equal(later.next(), a.next());
  const counts = { x: 0, y: 0, never: 0 };
  for (let i = 0; i < 2000; i += 1) counts[a.weighted([[3, 'x'], [1, 'y'], [0, 'never']])] += 1;
  assert.equal(counts.never, 0);
  assert.ok(counts.x > 1350 && counts.x < 1650, String(counts.x));
});

test('the steps that are not needed for a problem are left out', async () => {
  const steps = Array.from({ length: 40 }, (_, i) => i);
  let asked = 0;
  const needs = (...wanted) => async (tried) => { asked += 1; return wanted.every((step) => tried.includes(step)); };
  assert.deepEqual(await shorten(steps, needs(5, 31), 500), [5, 31]);
  assert.deepEqual(await shorten([1], needs(1)), [1]);
  asked = 0;
  const some = await shorten(steps, needs(5, 31), 10); // it stops in time, and what is left still leads there
  assert.ok(asked <= 10 && some.includes(5) && some.includes(31) && some.length < 40);
});

test('a text that is broken is told from a word that looks like it', () => {
  for (const text of ['undefined rows', 'p = NaN', '[object Object]', 'n = {n}', ' null ']) assert.ok(brokenText(text), text);
  for (const text of ['null deviance', 'Nano', '95% CI [1, 2]', 'H0: {1, 2}', 'undefinedness']) assert.equal(brokenText(text), null, text);
});

test('two works are compared to the last digit, without their times', () => {
  const work = { a: [1, { p: 0.1 + 0.2 }], savedAt: '1', none: undefined };
  assert.deepEqual(differences(work, { a: [1, { p: 0.1 + 0.2 }], savedAt: '2', none: null }), []);
  assert.deepEqual(differences(work, { a: [1, { p: 0.3 }] }), ['a.1.p: 0.30000000000000004 → 0.3']);
  assert.deepEqual(differences({ x: NaN }, { x: NaN }), []);
  assert.equal(differences({ a: [1, 2, 3] }, { a: [4, 5, 6] }, { most: 2 }).length, 2);
});
