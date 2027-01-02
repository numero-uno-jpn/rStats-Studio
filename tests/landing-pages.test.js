// The page that presents the app, in eight languages (docs/UI_SPECIFICATION.ja.md §107).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { accountPages } from '../scripts/account-pages.js';
import { landingPages } from '../scripts/landing-pages.js';
import { DEMOS } from '../src/data/demos.js';
import { demoCopy, demoLength } from '../src/i18n/demos.js';
import { LANDING_TEXTS } from '../src/i18n/landing.js';
import { supportedLocales } from '../src/i18n/messages.js';

const CODES = supportedLocales.map(({ code }) => code);
const pages = landingPages();

test('every language has the whole text', () => {
  assert.deepEqual(Object.keys(LANDING_TEXTS).sort(), [...CODES].sort());
  for (const code of CODES) {
    const text = LANDING_TEXTS[code];
    assert.deepEqual(Object.keys(text), Object.keys(LANDING_TEXTS.en), code);
    assert.deepEqual(text.items.map((item) => item.length), LANDING_TEXTS.en.items.map(() => 2), code);
    for (const value of Object.values(text).flat(2)) assert.ok(value.trim(), code);
    if (code !== 'en') for (const key of ['lead', 'text', 'demosText', 'open']) assert.notEqual(text[key], LANDING_TEXTS.en[key], `${code} ${key}`);
  }
});

test('a page has a card for every demo, with its length and picture', () => {
  for (const code of CODES) {
    const page = pages[`${code}/index.html`];
    assert.deepEqual([...page.matchAll(/class="card" href="\/\?demo=([\w-]+)"/g)].map(([, id]) => id), DEMOS.map(({ id }) => id), code);
    for (const { id, seconds } of DEMOS) assert.ok(page.includes(`${demoCopy(code).play} · ${demoLength(code, seconds)}`), `${code} ${id}`);
  }
});

test('the links and pictures of the pages lead to what is there', () => {
  const made = new Set([...Object.keys(pages), ...Object.keys(accountPages(fileURLToPath(new URL('..', import.meta.url))))]);
  for (const [name, page] of Object.entries(pages)) {
    for (const [, address] of page.matchAll(/(?:href|src)="(\/[^"?#]*)/g)) {
      const file = address.slice(1);
      assert.ok(!file || made.has(file) || made.has(`${file}index.html`) || existsSync(new URL(`../public/${file}`, import.meta.url)), `${name}: ${address}`);
    }
    assert.doesNotMatch(page, /undefined|\[object|\{\w+\}<|src="https?:/, name);
  }
});

test('the library and the developers’ words are not named; the prices go with the licence', () => {
  for (const [name, page] of Object.entries(pages)) assert.doesNotMatch(page, /rStats\.js|autopilot|オートパイロット/i, name);
  assert.match(pages['ja/index.html'], /年 10 米ドル/);
  assert.doesNotMatch(landingPages({ account: false })['ja/index.html'], /米ドル|pricing\.html/);
});
