import { optionText } from '../../i18n/options/index.js';
import { joinRemarks } from '../../i18n/result-tables.js';
import { tableOneLabel } from '../../i18n/table-one.js';
import { nameOfColumn, smallestUnit } from '../table-shared.js';
import { warningTexts } from '../../services/engine-warnings.js';

const TEST_NAMES = { wilcoxon: 'mann-whitney', 'brunner-munzel': 'brunner-munzel', kruskal: 'kruskal-wallis' };
const ADJUSTMENTS = { holm: 'Holm', hochberg: 'Hochberg', hommel: 'Hommel', bonferroni: 'Bonferroni', BH: 'Benjamini–Hochberg', fdr: 'Benjamini–Hochberg', BY: 'Benjamini–Yekutieli' };
const OPPOSITE = { less: 'greater', greater: 'less' };

/** The tables of the rank tests: the groups, the test and the pairs. The values are those of rStats.js. */
export function nonparametricTables(record, { T, t, format }) {
  const { result, options = {}, tableLocale: locale } = record;
  const { values, nonparametricInfo: info, groupSummary, pairwise = [], postHoc } = result;
  const { kind } = info;
  const outcome = nameOfColumn(record, options.outcomeVariable) || t('dependent');
  // Results saved before 0.4 have only the numbers of values.
  const summary = groupSummary.map(({ group, n }, i) => ({ name: group, n, ...info.summary?.[i] }));
  const spread = smallestUnit(summary.map(({ q1, q3 }) => q3 - q1));
  // Whole numbers and halves (scores, ordered categories) need one decimal.
  const halves = summary.every(({ median, q1, q3 }) => [median, q1, q3].every((value) => Number.isInteger(2 * value)));
  const [a, b] = summary.map((item) => item.name);
  const level = () => {
    const percent = 100 * values.confLevel;
    // The exact interval has a level of its own (95.887…%), not the one asked for.
    const asked = Math.abs(values.confLevel - Number(options.nonparametricConfLevel)) < 1e-9;
    return Number(percent.toFixed(asked ? 4 : 1)).toLocaleString(locale);
  };
  const ci = () => ({ key: 'interval', label: T('ci', { level: level() }), type: 'interval' });
  const df = { key: 'df', label: T('df'), type: 'df' };
  const p = { key: 'p', label: t('p'), type: 'p' };
  const row = { statistic: values.statistic, df: values.parameter, p: values.pValue };
  const alternative = values.alternative ?? 'two.sided';
  const about = [tableOneLabel(locale)(`tableOneTest.${TEST_NAMES[kind]}`)];
  const more = [];
  let columns = [{ key: 'statistic', label: 'H', type: 'statistic' }, df, p];
  if (kind === 'wilcoxon') {
    const nullValue = Number(values.nullValue ?? 0);
    const shownNull = format.cell(nullValue, 'text');
    const exact = /exact/i.test(values.method);
    about.push(T(`side.${alternative}`, { value: shownNull }), T(exact ? 'exactP' : 'normalP'));
    if (!exact && /continuity/i.test(values.method)) about.push(T('continuity'));
    if (!exact && ['1', '2', '3'].includes(String(options.nonparametricCorrect))) about.push('Edgeworth');
    if (nullValue !== 0) more.push(T('nullDifference', { value: shownNull }));
    columns = [{ key: 'statistic', label: 'W', type: 'statistic' }, p];
    if (values.confInt) {
      row.estimate = values.estimate;
      // An open end of a one-sided interval is null in a saved result: JSON has no infinity.
      row.interval = [alternative === 'less' ? -Infinity : values.confInt[0], alternative === 'greater' ? Infinity : values.confInt[1]];
      row.unit = spread;
      columns.unshift({ key: 'estimate', label: `${T('shift')} (${a} − ${b})`, type: 'estimate' }, ci());
      more.push(`${T('shift')}: ${T('hodgesLehmann')}`);
    }
    // W is the number of pairs (one of each group) in which the first is larger, a tie counting one half.
    if (nullValue === 0) {
      const share = values.statistic / (summary[0].n * summary[1].n);
      more.push(T('rankBiserial', { r: format.number(2 * share - 1, 3), share: format.number(100 * share, 1), a, b }));
    }
  } else if (kind === 'brunner-munzel') {
    // "greater" means that the first group tends to larger values: a relative effect below 0.5.
    about.push(T(`side.${OPPOSITE[alternative] ?? alternative}`, { value: format.number(0.5, 1) }));
    Object.assign(row, { estimate: values.estimate, interval: values.confInt, unit: 0.5 });
    columns = [{ key: 'estimate', label: T('relativeEffect'), type: 'estimate' }, ci(), { key: 'statistic', label: 't', type: 'statistic' }, df, p];
    more.push(T('relativeEffectIs', { a, b }));
    // Groups without any overlap have no variance here.
    if (!Number.isFinite(values.pValue) && [0, 1].includes(values.estimate)) more.push(`⚠ ${optionText(locale)('nonparametric.problem.separated')}`);
  }

  if (kind === 'kruskal') more.push(T('rankEpsilon', { value: format.number(values.statistic / (summary.reduce((sum, { n }) => sum + n, 0) - 1), 3) }));

  // Dunn's z and Nemenyi's statistic have no sign in rStats.js; Conover's is that of the later group minus the earlier.
  const signed = postHoc?.method === 'conover';
  const pairStatistic = postHoc?.method === 'dunn' ? '|z|' : { q: 'q', t: 't', 'X^2': 'χ²' }[postHoc?.distribution] ?? t('statistic');
  const adjustment = postHoc?.pAdjustMethod;
  return [
    {
      id: 'summary',
      title: T('summary', { name: outcome }),
      columns: [
        { key: 'name', label: nameOfColumn(record, options.groupVariable) || t('group'), type: 'text' },
        { key: 'n', label: 'n', type: 'integer' },
        ...(info.summary ? [{ key: 'median', label: t('median'), type: 'estimate' }, { key: 'quartiles', label: T('quartiles'), type: 'interval' }] : []),
      ],
      rows: summary.map(({ q1, q3, ...item }) => ({ ...item, quartiles: [q1, q3], unit: halves ? 10 : spread })),
      notes: [info.outcomeLevels ? T('codes', { codes: info.outcomeLevels.map((name, i) => `${i + 1} = ${name}`).join(', ') }) : ''],
    },
    {
      id: 'test',
      title: T('groupsCompared', { name: outcome }),
      columns,
      rows: [row],
      notes: [
        joinRemarks(locale, about),
        ...more,
        info.excludedRows ? `${T('rowsLeftOut', { n: info.excludedRows })} (${T('leftOutWhy', { missing: info.missingRows, invalid: info.invalidRows })})` : '',
        ...warningTexts(values.warnings, format.locale),
      ],
    },
    ...(pairwise.length ? [{
      id: 'pairs',
      title: T('pairs', { name: outcome }),
      columns: [{ key: 'pair', label: T('pair'), type: 'text' }, { key: 'statistic', label: pairStatistic, type: 'statistic' }, p],
      rows: pairwise.map(({ group1, group2, statistic, pValue }) => ({ pair: signed ? `${group2} − ${group1}` : `${group1} / ${group2}`, statistic, p: pValue })),
      notes: [
        joinRemarks(locale, [T(`posthoc.${postHoc.method}`), adjustment === 'none' ? T('notAdjusted') : `${T('adjusted')}${ADJUSTMENTS[adjustment] ? ` (${ADJUSTMENTS[adjustment]})` : ''}`]),
        ...warningTexts(postHoc.warnings, format.locale),
      ],
    }] : []),
  ];
}
