import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The page at the old address (moved/index.html): complete in the 8 languages, and naming the menus as the app does.

const html = readFileSync(new URL('../moved/index.html', import.meta.url), 'utf8');
const texts = JSON.parse(html.match(/<script type="application\/json" id="texts">([\s\S]*?)<\/script>/)[1]);
const copy = readFileSync(new URL('../src/i18n/app-copy.js', import.meta.url), 'utf8');

test('the page at the old address has every text in the 8 languages', () => {
  assert.deepEqual(Object.keys(texts), ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR']);
  const used = new Set([...html.matchAll(/data-text="(\w+)"/g)].map(([, key]) => key).concat('save'));
  Object.entries(texts).forEach(([locale, text]) => {
    assert.deepEqual(new Set(Object.keys(text)), used, locale);
    Object.values(text).forEach((value) => assert.ok(value.trim(), locale));
  });
});

test('it names the command that opens a project file as the app does', () => {
  const labels = [...copy.matchAll(/"importProject": "([^"]+)"/g)].map(([, label]) => label);
  assert.equal(labels.length, 8);
  Object.values(texts).forEach((text, index) => assert.ok(text.how.includes(labels[index]), labels[index]));
});
