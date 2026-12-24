// The fields of the dedicated screens against the definitions of the functions behind them (src/data/engine-settings.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { definitionOf, settingsOf, written } from '../scripts/engine-settings.mjs';
import { ENGINE_DEFINITIONS } from '../src/data/engine-definitions.js';
import { ENGINE_SETTINGS, FUNCTIONS_OF_SCREENS, LEFT_OUT } from '../src/data/engine-settings.js';
import { definedChoices } from '../src/services/defined-settings.js';
import { notebookApp } from './helpers/notebook-app.js';

const ofSetting = (setting) => setting.of ?? setting;
const screens = readdirSync('src/analyses', { recursive: true }).map(String).filter((file) => file.endsWith('.vue')).map((file) => [file, readFileSync(`src/analyses/${file}`, 'utf8')]);

test('the definitions are up to date', () => {
  assert.equal(readFileSync('src/data/engine-definitions.js', 'utf8').replaceAll('\r\n', '\n'), written(), 'run: node scripts/engine-settings.mjs');
});

test('every entry names a setting of the function and a setting of Studio', () => {
  const { options } = notebookApp();
  assert.deepEqual(Object.entries(ENGINE_SETTINGS).filter(([name, setting]) => !options[name] || !definitionOf(ofSetting(setting))).map(([name, setting]) => `${name}: ${ofSetting(setting)}`), []);
  assert.deepEqual(Object.keys(LEFT_OUT).filter((setting) => !definitionOf(setting)), [], 'no such setting');
});

test('every setting of the functions has a field, or a reason why not', () => {
  const asked = new Set(Object.values(ENGINE_SETTINGS).map(ofSetting));
  const missing = Object.entries(FUNCTIONS_OF_SCREENS).flatMap(([screen, functions]) => functions.flatMap((fn) => [...settingsOf(fn).keys()]
    .map((path) => `${fn}.${path}`).filter((setting) => !asked.has(setting) && !LEFT_OUT[setting]).map((setting) => `${screen}: ${setting}`)));
  assert.deepEqual(missing, []);
});

test('a field starts with the default of the function, or says why not', () => {
  const { options } = notebookApp();
  const same = (a, b) => a === b || (a === '' && b === undefined) || (typeof b === 'number' && Number(a) === b && a !== '');
  const other = Object.entries(ENGINE_SETTINGS).filter(([name, setting]) => !setting.own && !setting.starts && ENGINE_DEFINITIONS[name]?.usual !== undefined && !same(options.analysisOptionDefaults[name], ENGINE_DEFINITIONS[name].usual))
    .map(([name]) => `${name}: ${JSON.stringify(options.analysisOptionDefaults[name])} instead of ${JSON.stringify(ENGINE_DEFINITIONS[name].usual)}`);
  assert.deepEqual(other, []);
  const outside = Object.entries(ENGINE_DEFINITIONS).filter(([name, { min, max }]) => { const value = options.analysisOptionDefaults[name]; return typeof value === 'number' && (value < min || value > max); }).map(([name]) => name);
  assert.deepEqual(outside, []);
});

test('a field offers the choices of the definition, and no number outside its range', () => {
  const problems = [];
  for (const [file, source] of screens) {
    for (const [, tag, rest] of source.matchAll(/<(ChoiceField|NumberField)\b((?:"[^"]*"|[^">])*)>/g)) {
      const given = Object.fromEntries([...rest.matchAll(/([:@\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
      // :name="of + 'MaxP'": the parts that two analyses share.
      const [, shared] = given[':name']?.match(/^(?:of|fixedD) \+ '(\w+)'$/) ?? [];
      const names = given.name ? [given.name] : (file.startsWith('ets') ? ['ets', 'tscv'] : ['arima', 'arimaAuto', 'tscvAuto']).map((of) => of + shared);
      const known = names.find((name) => ENGINE_DEFINITIONS[name]);
      const definition = ENGINE_DEFINITIONS[known];
      if (!definition) continue;
      if (tag === 'NumberField') {
        if (definition.min !== undefined && Number(given[':min'] ?? definition.min) < definition.min) problems.push(`${file}: ${known}: min`);
        if (definition.max !== undefined && Number(given[':max'] ?? definition.max) > definition.max) problems.push(`${file}: ${known}: max`);
      }
      const listed = /^\[[^\]{}]*\]$/.test(given[':values'] ?? '') ? JSON.parse(given[':values'].replaceAll("'", '"')) : null;
      const unknown = listed?.filter((value) => definition.choices && !definition.choices.some((choice) => String(choice) === String(value))) ?? [];
      if (unknown.length) problems.push(`${file}: ${known}: not in the definition: ${unknown}`);
      // It is offered all the same, but at the end and in the words of the function: give it its place and its words.
      const added = listed ? definedChoices(known, listed).slice(listed.length) : [];
      if (added.length) problems.push(`${file}: ${known}: without words: ${added}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('a new choice of the definition is offered, one that is left away is not', () => {
  assert.deepEqual(definedChoices('arimaIc', ['aicc', 'aic']), ['aicc', 'aic', 'bic']);
  assert.deepEqual(definedChoices('metaBiasMethod', ['Egger', 'Begg', 'Thompson']), ['Egger', 'Begg', 'Thompson']);
  assert.deepEqual(definedChoices('unknownSetting', ['a']), ['a']);
});
