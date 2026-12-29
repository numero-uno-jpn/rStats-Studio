import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACCOUNT_PAGES, accountPages } from '../scripts/account-pages.js';
import { ACCOUNT_PAGE_NAMES, accountPageLinks } from '../src/i18n/account-pages.js';
import { ACCOUNT_TEXTS } from '../src/i18n/account.js';

const pages = accountPages('.');
const count = (text, pattern) => (text.match(pattern) ?? []).length;

test('the four pages are there in Japanese and English, with the same parts', () => {
  assert.equal(Object.keys(pages).length, 8);
  for (const page of ACCOUNT_PAGES) {
    for (const tag of [/<h1>/g, /<h2>/g, /<li>/g, /<tr>/g, /<p>/g, /<a href/g]) assert.equal(count(pages[`en/${page}.html`], tag), count(pages[`ja/${page}.html`], tag), `${page} ${tag}`);
  }
});

test('nothing is left of the Markdown, and every link of the pages leads somewhere', () => {
  for (const [name, html] of Object.entries(pages)) {
    const main = html.slice(html.indexOf('<main>'));
    assert.doesNotMatch(main, /\]\(|\*\*|`|\{\w+\}|^#|^\||^- /m, name);
    for (const [, href] of html.matchAll(/<a href="([^"]+)"/g)) {
      const own = /^(?:\/(ja|en)\/)?(\w+\.html)$/.exec(href);
      if (own) assert.ok(pages[`${own[1] ?? name.slice(0, 2)}/${own[2]}`], `${name}: ${href}`);
      else assert.match(href, /^(https:\/\/|mailto:emuyn\.llc@emuyn\.net$|\/third-party-licenses\.txt$|\/$)/, name);
    }
  }
});

test('the app links to pages that exist, in its eight languages', () => {
  assert.deepEqual(Object.keys(ACCOUNT_PAGE_NAMES).sort(), Object.keys(ACCOUNT_TEXTS).sort());
  for (const locale of Object.keys(ACCOUNT_PAGE_NAMES)) {
    const links = accountPageLinks(locale);
    assert.equal(links.length, 4);
    for (const { href, name } of links) assert.ok(pages[href.slice(1)] && name, `${locale} ${href}`);
  }
});

test('nothing is left open (【 】) once the published app has the pages', () => {
  if (!/^VITE_ACCOUNT=1/m.test(readFileSync('.env', 'utf8'))) return;
  for (const [name, html] of Object.entries(pages)) assert.doesNotMatch(html, /【/, name);
});
