// The explanations with a small figure (components/TipFigure.vue, FigureTip.vue).
import test from 'node:test';
import assert from 'node:assert/strict';
import { cor, mean, qt, sd } from '@numero-uno-jpn/rstats';
import { CORRELATIONS, REPEATED_INTERVALS, SPREAD } from '../src/data/tip-figures.js';
import { FIGURE_TIPS, TIP_FIGURES, figureTip } from '../src/i18n/figure-tips.js';

test('the words are there in the 8 languages, and each figure has some', () => {
  for (const [key, texts] of Object.entries(FIGURE_TIPS)) {
    assert.equal(texts.length, 8, key);
    assert.ok(texts.every((text) => text.trim()), key);
    // Abbreviations such as SD are the same in several languages.
    if (texts[0].length > 8) assert.equal(new Set(texts).size, 8, key);
  }
  for (const name of TIP_FIGURES) assert.ok(Object.keys(FIGURE_TIPS).some((key) => key.startsWith(`${name}.`)), name);
  for (const name of ['pairing', 'box', 'interval', 'pvalue']) for (const part of ['title', 'text']) assert.ok(FIGURE_TIPS[`${name}.${part}`]);
  assert.equal(figureTip('ja')('box.title'), '箱ひげ図の読み方');
});

test('the numbers beside the figures are those of the data drawn', () => {
  const near = (actual, expected, digits) => assert.ok(Math.abs(actual - expected) <= 0.5 * 10 ** -digits + 1e-9, `${actual} ${expected}`);
  for (const { name, points, pearson, spearman } of CORRELATIONS) {
    const [x, y] = [0, 1].map((at) => points.map((point) => point[at]));
    near(cor(x, y), pearson, 2);
    near(cor(x, y, { method: 'spearman' }), spearman, 2);
    assert.equal(new Set(x).size, x.length, name); // the key of a dot
  }
  const { values } = SPREAD;
  assert.equal(values.length, 25);
  near(mean(values), 120, 6);
  near(sd(values), SPREAD.sd, 6);
  near(sd(values) / 5, SPREAD.sem, 6);
  near(qt(0.975, 24) * sd(values) / 5, SPREAD.ci, 1);
  assert.equal(REPEATED_INTERVALS.length, 20);
  assert.equal(REPEATED_INTERVALS.filter(([low, high]) => low > 0 || high < 0).length, 1);
});
