// The tables of the three analyses of groups. Those of two groups, of the analysis of variance and of the rank tests are the
// tables of ttests/ and group-comparison/; the ones here are of trends, one control, and three or more measurements.
import { joinRemarks } from '../../i18n/result-tables.js';
import { nonparametricTables } from '../group-comparison/nonparametric-table.js';
import { anovaTables } from '../group-comparison/table.js';
import { nameOfColumn, percent, smallestUnit } from '../table-shared.js';
import { signedTable, tables as ttestTables } from '../ttests/table.js';
import { warningTexts } from '../../services/engine-warnings.js';

export const ADJUSTMENTS = { holm: 'Holm', hochberg: 'Hochberg', hommel: 'Hommel', bonferroni: 'Bonferroni', BH: 'Benjamini–Hochberg', BY: 'Benjamini–Yekutieli' };

const pColumn = (t) => ({ key: 'p', label: t('p'), type: 'p' });
const adjusted = (T, method) => (method === 'none' ? T('notAdjusted') : `${T('adjusted')}${ADJUSTMENTS[method] ? ` (${ADJUSTMENTS[method]})` : ''}`);

/** Under the comparisons that follow a test of all: how many there are, and what their adjustment covers. */
const withCount = (tables, T) => tables.map((table) => (['pairs', 'control'].includes(table.id)
  ? { ...table, notes: [...table.notes, T('comparisonsCount', { n: table.rows.filter(({ p }) => p !== '—').length }), T('comparisonsDiffer')] } : table));

/** The slope of the means over the numbers of the groups, or the statistic of a rank test of the order. */
function trendTable(trend, test, name, names, { T, t, format }) {
  const order = T('trendOrder', { order: names.join(' < ') });
  if (trend.slope === undefined) {
    return { id: 'trend', title: T('trendOf', { name }), columns: [{ key: 'statistic', label: { jonckheere: 'JT', page: 'z' }[test], type: 'statistic' }, pColumn(t)], rows: [{ statistic: trend.statistic, p: trend.pValue }],
      notes: [joinRemarks(format.locale, [T('test.' + test), T('side.two.sided')]), order, ...warningTexts(trend.warnings, format.locale)] };
  }
  return {
    id: 'trend', title: T('trendOf', { name }),
    columns: [{ key: 'slope', label: T('trendSlope'), type: 'estimate' }, { key: 'interval', label: T('ci', { level: percent(trend.confLevel, format.locale) }), type: 'interval' }, { key: 'statistic', label: 't', type: 'statistic' }, { key: 'df', label: T('df'), type: 'df' }, pColumn(t)],
    rows: [{ slope: trend.slope, interval: trend.confInt, statistic: trend.statistic, df: trend.df, p: trend.pValue, unit: Math.abs(trend.slope / trend.statistic) || undefined }],
    notes: [joinRemarks(format.locale, [T('test.' + test), T('side.two.sided')]), order, T('trendSteps')],
  };
}

/** The column of the simultaneous intervals, when they were asked for. */
const intervalColumn = ({ confLevel }, { T, locale }) => (confLevel ? [{ key: 'interval', label: T('ci', { level: percent(confLevel, locale) }), type: 'interval' }] : []);

const beside = (T, table) => ({ ...table, title: T('forReference', { title: table.title }) });
const secondTest = (tables, first, T) => { const [summary, test, ...rest] = tables; return [summary, first, beside(T, test), ...rest]; };

export function groupsTables(record, tools) {
  const { T, t } = tools;
  const { result, options = {}, tableLocale } = record;
  if (result.testInfo) return ttestTables({ ...record, options: { ...options, ttestMode: 'independent' } }, tools);
  const tables = (result.kind === 'anova' ? anovaTables : nonparametricTables)(record, tools);
  const outcome = nameOfColumn(record, options.outcomeVariable) || t('dependent');
  const format = { ...tools.format, locale: tableLocale };
  if (result.trend) return secondTest(tables, trendTable(result.trend, result.test, outcome, result.trend.levels, { T, t, format }), T);
  if (!result.control) return withCount(tables, T);
  const { control: { group, method, pairs, pAdjustMethod, warnings } } = result;
  const meanOf = new Map(result.groupSummary.map((item) => [item.group, item.mean]));
  const mean = method === 'dunnett';
  return withCount([...tables, {
    id: 'control', title: T('againstControl', { name: outcome, group }),
    columns: [{ key: 'pair', label: T('pair'), type: 'text' }, ...(mean ? [{ key: 'difference', label: T('meanDifference'), type: 'estimate' }] : []), ...intervalColumn(result.control, { T, locale: tableLocale }), { key: 'statistic', label: mean ? 't' : 'z', type: 'statistic' }, pColumn(t)],
    rows: pairs.map(({ group1, group2, statistic, pValue, confInt }) => {
      const difference = mean ? meanOf.get(group2) - meanOf.get(group1) : undefined;
      return { pair: `${group2} − ${group1}`, difference, interval: confInt, statistic, p: pValue, unit: Math.abs(difference / statistic) || undefined };
    }),
    notes: [joinRemarks(tableLocale, [T('control.' + method), adjusted(T, pAdjustMethod)]), result.control.confLevel ? T('pairIntervals.simultaneous') : '', ...warningTexts(warnings, format.locale)],
  }], T);
}

function summaryTable(info, name, byRank, { T, t }) {
  const spread = smallestUnit(info.summary.map(({ sd, q1, q3 }) => (byRank ? q3 - q1 : sd)));
  const halves = byRank && info.summary.every(({ median, q1, q3 }) => [median, q1, q3].every((value) => Number.isInteger(2 * value)));
  return {
    id: 'summary', title: T('summary', { name }),
    columns: [{ key: 'name', label: T('variable'), type: 'text' }, { key: 'n', label: 'n', type: 'integer' },
      ...(byRank ? [{ key: 'median', label: t('median'), type: 'estimate' }, { key: 'quartiles', label: T('quartiles'), type: 'interval' }]
        : [{ key: 'mean', label: t('mean'), type: 'estimate' }, { key: 'sd', label: t('sd'), type: 'estimate' }]),
      ...(info.left && info.missing ? [{ key: 'missing', label: T('missingHere'), type: 'integer' }] : [])],
    rows: info.summary.map(({ q1, q3, ...item }, i) => ({ name: info.names[i], ...item, missing: info.missing?.[i], quartiles: [q1, q3], unit: halves ? 10 : spread })),
    notes: [info.outcomeLevels ? T('codes', { codes: info.outcomeLevels.map((level, i) => `${i + 1} = ${level}`).join(', ') }) : '',
      info.left ? T('subjectsLeftOut', { n: info.left }) : '', info.left && info.missing ? T(info.outcomeLevels ? 'repeatedMixedOrdered' : 'repeatedMixed') : ''],
  };
}

const signedTables = ({ result: { signed, info } }, tools) => [
  summaryTable(info, info.names.join(' / '), true, tools),
  { ...signedTable(signed, { ...tools, paired: info.paired, value: tools.format.cell(info.mu, 'text') }), title: tools.T('signedOf', { name: info.names.join(' − ') }) },
];

export const oneSampleTables = (record, tools) => (record.result.signed ? signedTables(record, tools) : ttestTables({ ...record, options: { ...record.options, ttestMode: 'oneSample' } }, tools));

export function repeatedTables(record, tools) {
  const { T, t } = tools;
  const { result, options = {}, tableLocale } = record;
  const [outcomeVariable, pairedVariable] = options.repeatedVariables ?? [];
  if (result.testInfo) return ttestTables({ ...record, options: { ...options, ttestMode: 'paired', outcomeVariable, pairedVariable } }, tools);
  if (result.signed) return signedTables(record, tools);
  const { info, anova, friedman, trend, comparisons, test } = result;
  const name = info.names.join(' / ');
  const summary = summaryTable(info, name, !anova, tools);
  const p = pColumn(t);
  const main = anova ? {
    id: 'test', title: T('comparison', { name }),
    columns: [{ key: 'statistic', label: 'F', type: 'statistic' }, { key: 'df1', label: `${T('df')} 1`, type: 'df' }, { key: 'df2', label: `${T('df')} 2`, type: 'df' }, p, { key: 'ges', label: T('generalizedEta'), type: 'ratio' }],
    rows: [{ statistic: anova.statistic, df1: anova.df[0], df2: anova.df[1], p: anova.pValue, ges: anova.ges, unit: 0.1 }],
    notes: [T('test.repeated-anova'),
      Number.isFinite(anova.epsilon) ? T('greenhouse', { epsilon: tools.format.number(anova.epsilon, 3), df1: anova.plain.df[0], df2: anova.plain.df[1] }) : '',
      anova.mauchly ? T('mauchly', { w: tools.format.number(anova.mauchly.statistic, 3), p: tools.format.cell(anova.mauchly.pValue, 'p') }) : '',
      ...warningTexts(anova.warnings, tableLocale)],
  } : {
    id: 'test', title: T('groupsCompared', { name }),
    columns: [{ key: 'statistic', label: 'χ²', type: 'statistic' }, { key: 'df', label: T('df'), type: 'df' }, p],
    rows: [{ statistic: friedman.statistic, df: friedman.df, p: friedman.pValue }],
    notes: [T('test.friedman'), T('kendallW', { w: tools.format.number(friedman.w, 3) })],
  };
  const meanOf = new Map(info.names.map((column, i) => [column, info.summary[i].mean]));
  const byT = comparisons?.method === 't';
  const statistic = { conover: 't', nemenyi: 'q' }[comparisons?.method];
  const pairs = comparisons && {
    id: 'pairs', title: comparisons.reference ? T('againstControl', { name, group: comparisons.reference }) : T('pairs', { name }),
    columns: [{ key: 'pair', label: T('pair'), type: 'text' }, ...(byT ? [{ key: 'difference', label: T('meanDifference'), type: 'estimate' }] : []), ...intervalColumn(comparisons, { T, locale: tableLocale }), ...(statistic ? [{ key: 'statistic', label: statistic, type: 'statistic' }] : []), p],
    rows: comparisons.pairs.map(({ group1, group2, ...pair }) => ({ pair: byT ? `${group2} − ${group1}` : `${group1} / ${group2}`, difference: byT ? meanOf.get(group2) - meanOf.get(group1) : undefined, interval: pair.confInt, statistic: pair.statistic, p: pair.pValue ?? '—', unit: smallestUnit(info.summary.map(({ sd }) => sd)) })),
    notes: [joinRemarks(tableLocale, [T('repeatedPairs.' + comparisons.method), adjusted(T, comparisons.pAdjustMethod)]),
      comparisons.confLevel ? T(comparisons.pAdjustMethod === 'none' ? 'pairIntervals.each' : 'pairIntervals.bonferroni') : '', comparisons.pairs.some(({ pValue }) => pValue === null) ? T('pairUntested') : '', ...warningTexts(comparisons.warnings, tableLocale)],
  };
  if (trend) return [summary, trendTable(trend, test, name, info.names, tools), beside(T, main)];
  return withCount([summary, main, ...(pairs ? [pairs] : [])], T);
}
