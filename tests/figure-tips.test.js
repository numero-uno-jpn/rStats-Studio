// The explanations with a small figure (components/FigureTip.vue).
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGURE_TIPS, figureTip } from '../src/i18n/figure-tips.js';

test('the words are there in the 8 languages, and each figure has a title and a text', () => {
  for (const [key, texts] of Object.entries(FIGURE_TIPS)) {
    assert.equal(texts.length, 8, key);
    assert.ok(texts.every((text) => text.trim()), key);
    assert.equal(new Set(texts).size, 8, key);
  }
  for (const name of ['pairing', 'box', 'interval']) for (const part of ['title', 'text']) assert.ok(FIGURE_TIPS[`${name}.${part}`]);
  assert.equal(figureTip('ja')('box.title'), '箱ひげ図の読み方');
});
