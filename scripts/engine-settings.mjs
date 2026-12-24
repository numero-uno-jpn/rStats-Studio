// Writes src/data/engine-definitions.js: the choices, the range and the default of each setting named in
// src/data/engine-settings.js, read from the definitions of rstats-ui. The definitions themselves are about 1 MB an area; the
// dedicated screens need only this. Run after updating rstats-ui or the table: node scripts/engine-settings.mjs
// (tests/engine-settings.test.js tells when it is out of date).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { DRAWN, ENGINE_SETTINGS, SPELLINGS } from '../src/data/engine-settings.js';
import { tierOf } from '../src/generated/field-tiers.js';
import { shownControl } from '../src/generated/typed-control.js';

const metadata = new URL('../node_modules/@numero-uno-jpn/rstats-ui/metadata/', import.meta.url);
const byFunction = new Map();
for (const file of readdirSync(metadata).filter((name) => name.endsWith('.json') && name !== 'index.json').sort()) {
  const manifest = JSON.parse(readFileSync(new URL(file, metadata), 'utf8'));
  for (const fn of Array.isArray(manifest.functions) ? manifest.functions : []) if (!byFunction.has(fn.name)) byFunction.set(fn.name, { manifest, fn });
}

/** The settings (`options.…`) of a function in all its forms: path → control. */
export function settingsOf(name) {
  const { manifest, fn } = byFunction.get(name) ?? {};
  const found = new Map();
  for (const { id } of fn?.overloads ?? []) {
    for (const control of resolveUiDefinition(manifest, name, id).controls) {
      const path = control.path.replace(/^options\./, '');
      if (path !== control.path && control.widget !== 'group' && !found.has(path)) found.set(path, control);
    }
  }
  return found;
}

/** { choices, min, max, usual } of a setting `fn.path`, or null when the function has none of that name. */
export function definitionOf(setting, away = []) {
  const at = setting.indexOf('.');
  const control = settingsOf(setting.slice(0, at)).get(setting.slice(at + 1));
  if (!control) return null;
  const shown = shownControl(control, setting.slice(0, at));
  const choices = shown.widget === 'checkbox' ? null : (shown.choices ?? shown.options ?? shown.acceptedValues)?.map((item) => (item && typeof item === 'object' ? item.value : item))
    .filter((value) => !SPELLINGS.includes(value) && !away.includes(value));
  const usual = control.defaultValue ?? shown.usual;
  if (choices?.every((value) => typeof value === 'number')) choices.sort((a, b) => a - b);
  return Object.fromEntries(Object.entries({ choices: choices?.length ? choices : undefined, min: control.min, max: control.max, usual }).filter(([, value]) => value !== undefined && value !== null));
}

/** The fields of a function: [{ name, path, kind, basic }] in the order of its definition. */
function drawn(fn) {
  const names = new Map(Object.entries(ENGINE_SETTINGS).map(([name, setting]) => [setting.of ?? setting, name]));
  return [...settingsOf(fn)].filter(([path]) => names.has(`${fn}.${path}`)).map(([path, control]) => {
    const name = names.get(`${fn}.${path}`);
    const kind = ENGINE_SETTINGS[name].choices || definitionOf(`${fn}.${path}`).choices ? 'choice' : control.widget === 'checkbox' ? 'check' : 'number';
    return { name, path, kind, basic: Boolean(ENGINE_SETTINGS[name].basic) || tierOf(control, {}) === 'basic' };
  });
}

export function written() {
  const rows = Object.entries(ENGINE_SETTINGS).filter(([, setting]) => !setting.own || setting.choices).map(([name, setting]) => [name, setting.choices ? { choices: setting.choices } : definitionOf(setting.of ?? setting, setting.away)]).filter(([, definition]) => definition && Object.keys(definition).length);
  return `// Made by scripts/engine-settings.mjs from the definitions of rstats-ui. Not edited by hand.\nexport const ENGINE_DEFINITIONS = {\n${rows.map(([name, definition]) => `  ${name}: ${JSON.stringify(definition)},`).join('\n')}\n};\nexport const FIELDS_OF = {\n${DRAWN.map((fn) => `  ${fn}: ${JSON.stringify(drawn(fn))},`).join('\n')}\n};\n`;
}

if (process.argv[1]?.replaceAll('\\', '/').endsWith('scripts/engine-settings.mjs')) writeFileSync(new URL('../src/data/engine-definitions.js', import.meta.url), written());
