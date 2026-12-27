// The screen speaks to people who analyse data, not to developers (docs/UI_SPECIFICATION.ja.md §36): the name of
// the library and of its functions stay out of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { bindings } from '../src/generated/bindings/index.js';
import { generatedSection } from '../src/generated/catalog.js';
import { createTranslator } from '../src/i18n/messages.js';
import { DEDICATED_FUNCTIONS } from '../src/services/method-references.js';

const SRC = new URL('../src/', import.meta.url);
const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
// Where the library may be named: the engine recorded with a result (and shown in "About this app" and in a report's
// provenance and at the head of its code, §82), the addresses, the link to the demo in "About this app", and where a synthetic dataset comes from.
const ALLOWED = [
  /^\s*`\/\/ rStats\.js \$\{engine\}`,$/, /^\s*`# The calculations of rStats\.js \$\{engine\} in R\. /, /return value\.replaceAll\('rStats\.js', 'rStats Studio'\)/, /RSTATS_ENGINE_NAME = 'rStats\.js'/, /engineName \|\| 'rStats\.js'/, /generator: ?'rStats\.js'/, /github(usercontent)?\.(io|com)/,
  /^\s*('?[a-zA-Z-]+'?): \{ title: .*\bdemo: /, /derived from synthetic rStats\.js sample data/,
];

const withoutComments = (text) => text
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[\s;{}(,])\/\/.*$/gm, '$1');

test('the library is named only where its name and version belong', () => {
  const found = [];
  for (const file of readdirSync(SRC, { recursive: true })) {
    const name = file.replaceAll('\\', '/');
    // concepts.json: the notes of those who wrote the guides, not shown.
    if (!/\.(js|vue|json)$/.test(name) || name === 'data/beginner-guides/concepts.json') continue;
    const text = readFileSync(new URL(name, SRC), 'utf8');
    if (!text.includes('rStats.js')) continue;
    withoutComments(text).split('\n').forEach((line) => {
      if (line.includes('rStats.js') && !ALLOWED.some((pattern) => pattern.test(line))) found.push(`${name}: ${line.trim().slice(0, 160)}`);
    });
  }
  assert.deepEqual(found, []);
});

test('generated analyses are named without their function, and no two analyses share a name', () => {
  // "t検定" and "t 検定", "T-tests" and "t-test" are the same name to a reader.
  const same = (name) => name.toLowerCase().replace(/[\s\-–・]/g, '').replace(/s$/, '');
  for (const locale of LOCALES) {
    const t = createTranslator(locale);
    const names = new Map(Object.keys(DEDICATED_FUNCTIONS).map((id) => [same(t(id)), id]));
    for (const binding of bindings) {
      const name = t(generatedSection(binding));
      assert.doesNotMatch(name, new RegExp(`\\(${binding.fn}\\)`), name);
      assert.equal(names.get(same(name)), undefined, `${locale}: "${name}" (${binding.fn})`);
      names.set(same(name), binding.fn);
    }
  }
});
