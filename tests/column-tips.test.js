// The (i) at the headings of a result table (services/column-tips.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { blockTables } from '../src/analyses/auto-tables/blocks.js';
import { COLUMN_TIPS, columnTip } from '../src/i18n/column-tips.js';
import { TIP_FIGURES, figureTip } from '../src/i18n/figure-tips.js';
import { createTranslator } from '../src/i18n/messages.js';
import { resultTableText } from '../src/i18n/result-tables.js';
import { columnTips } from '../src/services/column-tips.js';

const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const named = (columns, locale) => Object.fromEntries(Object.entries(columnTips({ columns }, locale)).map(([index, name]) => [columns[index].key, name]));

test('the words are there in the 8 languages', () => {
  for (const [key, texts] of Object.entries(COLUMN_TIPS)) {
    assert.equal(texts.length, 8, key);
    assert.ok(texts.every((text) => text.trim()), key);
    if (key.endsWith('.text')) assert.equal(new Set(texts).size, 8, key);
  }
});

test('basic terms have an explanation in every language, once in a table, and other columns none', () => {
  for (const locale of LOCALES) {
    const [T, t] = [resultTableText(locale), createTranslator(locale)];
    const columns = [
      { key: 'name', label: T('term'), type: 'text' }, { key: 'estimate', label: t('estimate'), type: 'estimate', tip: 'logCoefficient' },
      { key: 'stdError', label: t('stdError'), type: 'estimate' }, { key: 'ratio', label: t('hazardRatio'), type: 'estimate' },
      { key: 'quartiles', label: T('quartiles'), type: 'interval' }, { key: 'limits', label: T('ci', { level: 90 }), type: 'interval' },
      { key: 'statistic', label: 'z', type: 'statistic' }, { key: 'df1', label: `${T('df')} 1`, type: 'df' }, { key: 'df2', label: `${T('df')} 2`, type: 'df' },
      { key: 'p', label: t('p'), type: 'p' }, { key: 'adjusted', label: T('pAdjusted'), type: 'p' },
    ];
    assert.deepEqual(named(columns, locale), {
      estimate: 'logCoefficient', stdError: 'stdError', ratio: 'hazardRatio', limits: 'interval', statistic: 'statistic', df1: 'df', p: 'pvalue',
    }, locale);
    const others = [
      { key: 'value', label: T('value'), type: 'estimate' }, { key: 'lag', label: 'Lag order', type: 'df' }, { key: 'max', label: T('psMax'), type: 'statistic' },
      { key: 'ratio', label: T('subHazardRatio'), type: 'estimate' }, { key: 'other', label: T('oddsRatio'), type: 'estimate' }, { key: 'risk', label: T('riskRatio'), type: 'estimate' },
      { key: 'estimate', label: t('estimate'), type: 'estimate' }, { key: 'sd', label: t('sd'), type: 'estimate' },
    ];
    assert.deepEqual(named(others, locale), { ratio: 'subHazardRatio', other: 'oddsRatio', risk: 'riskRatio', estimate: 'estimate', sd: 'sd' }, locale);
    const test = [{ key: 'statistic0', label: 'W', type: 'measure' }, { key: 'successes', label: 'number of successes', type: 'measure' }, { key: 'p', label: t('p'), type: 'p' }];
    assert.deepEqual(named(test, locale), { statistic0: 'otherStatistic', p: 'pvalue' }, locale);
    for (const name of [...new Set(Object.values({ ...named(columns, locale), other: 'oddsRatio', fit: 'rSquared', linear: 'coefficient' }))]) {
      const words = (TIP_FIGURES.includes(name) ? figureTip : columnTip)(locale);
      for (const part of ['title', 'text']) assert.notEqual(words(`${name}.${part}`), `${name}.${part}`);
    }
  }
});

test('the headings that the engine names have them too, whatever the language', () => {
  const words = { T: resultTableText('en'), t: createTranslator('en'), text: (value) => value?.label ?? String(value), title: 'x', locale: 'en' };
  const tipsIn = (fn, block) => blockTables([block], {}, { ...words, fn }).tables[0].columns.slice(1).map(({ tip }) => tip ?? null);
  const columns = ['estimate', 'seTE', 'confInt', 'tau2', 'I2', 'AIC', 'statistic', 'Df', 'pval', 'weight'].map((label) => ({ label }));
  const tips = tipsIn('metainf', { type: 'table', columns, rowNames: ['a', 'b'], cells: ['1', '2'].map((cell) => columns.map(() => cell)) });
  assert.deepEqual(tips, ['estimate', 'stdError', 'interval', 'tauSquared', 'iSquared', 'aic', 'otherStatistic', 'df', 'pvalue', null]);
  for (const tip of tips.filter(Boolean)) assert.ok(TIP_FIGURES.includes(tip) || COLUMN_TIPS[`${tip}.text`], tip);
  // The limits of a prediction are not a confidence interval.
  const limits = { type: 'table', columns: [{ label: 'fit' }, { label: 'lwr' }, { label: 'upr' }], rowNames: ['a', 'b'], cells: [['1', '0', '2'], ['2', '1', '3']] };
  assert.deepEqual(tipsIn('predictHoltWinters', limits), [null, null, null]);
  assert.deepEqual(tipsIn('TukeyHSD', limits), [null, 'interval', null]);
});
