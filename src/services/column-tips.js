// Which headings of a result table have an (i) (components/ResultTable.vue, UI specification §100): the basic terms that readers
// stumble on, each at its first column, the same in every analysis. Where a word has a special meaning, or the heading comes from
// the engine (analyses/auto-tables/blocks.js), the table names the explanation: `tip` of a column.
import { createTranslator } from '../i18n/messages.js';
import { resultTableText } from '../i18n/result-tables.js';

const STATISTICS = /^(t|[zZ]|\|z\||χ²|(.+ )?F)$/;
// The letters a test gives its statistic: W, H, q, JT. Not "number of successes".
const LETTERS = /^[A-Za-z]{1,2}$/;
const RATIOS = { oddsRatio: 'oddsRatio', riskRatio: 'riskRatio', rateRatio: 'rateRatio', subHazardRatio: 'subHazardRatio', psHazardRatio: 'hazardRatio' };

/** { index of the column: name of the explanation }, `locale` is the language of the table. */
export function columnTips({ columns }, locale) {
  const [T, t] = [resultTableText(locale), createTranslator(locale)];
  // Other intervals (quartiles, prediction) are not confidence intervals.
  const words = T('ci', { level: '|' }).split('|');
  const ratios = Object.entries(RATIOS).map(([key, name]) => [T(key).toLowerCase(), name]);
  const ratioOf = (label) => ratios.find(([word]) => label.toLowerCase() === word || label.toLowerCase().includes(`: ${word} (`))?.[1];
  const tested = columns.some(({ type, tip }) => type === 'p' || tip === 'pvalue');
  const nameOf = ({ key, type, label: given, tip }) => {
    const label = String(given ?? '');
    if (tip) return tip;
    if (type === 'text') return null;
    if (type === 'p') return 'pvalue';
    if (label === T('df') || (type === 'df' && label.startsWith(`${T('df')} `))) return 'df';
    if (type === 'interval') return label === T('confidenceInterval') || words.every((word) => label.includes(word)) ? 'interval' : null;
    if (type === 'statistic' || /^statistic\d*$/.test(key)) {
      if (STATISTICS.test(label)) return 'statistic';
      return tested && (LETTERS.test(label) || label === t('statistic')) ? 'otherStatistic' : null;
    }
    if (key === 'stdError' || key === 'rSquared') return key;
    if (type === 'estimate' && label === t('sd')) return 'sd';
    return ratioOf(label) ?? (label.toLowerCase() === t('estimate').toLowerCase() ? 'estimate' : null);
  };
  const tips = {};
  const shown = new Set();
  columns.forEach((column, index) => {
    const name = nameOf(column);
    if (!name || shown.has(name)) return;
    shown.add(name);
    tips[index] = name;
  });
  return tips;
}
