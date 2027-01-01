import { joinRemarks } from '../../i18n/result-tables.js';
import { contingencyTestName } from '../../i18n/contingency-tests.js';
import { optionText } from '../../i18n/options/index.js';
import { EFFECT_METHODS, approximationDoubtful, isPairedTest } from '../../services/contingency.js';
import { fisherReplicates, simulatesFisher } from '../../services/fisher.js';
import { percent, ratioUnit } from '../table-shared.js';
import { pairedShareTable } from '../../services/paired-share.js';
import { oneProportionTable } from './one-proportion.js';
import { warningTexts } from '../../services/engine-warnings.js';

const ACCURACY = ['sensitivity', 'specificity', 'ppv', 'npv', 'lrPos', 'lrNeg', 'accuracy', 'prevalence'];
/** The association within the strata, below the test of the whole table. */
function strataTables(record, { T, t }) {
  const { strata, rows, columns, rowName, columnName } = record.result.contingency;
  if (!strata) return [];
  const { common, confLevel, crude, homogeneity, left, levels, n, name, single, test, twoByTwo } = strata;
  const title = T('strataOf', { name: `${rowName} × ${columnName}`, by: name });
  const counted = [`n = ${n}`, left ? T('rowsLeftOut', { n: left }) : '', single ? T('strataSingle', { n: single }) : ''];
  const tested = [{ key: 'name', label: '', type: 'text' }, { key: 'statistic', label: 'χ²', type: 'statistic' }, { key: 'df', label: T('df'), type: 'df' }, { key: 'p', label: t('p'), type: 'p' }];
  const testRow = { name: T('strataTest'), ...test };
  if (!twoByTwo) return [{ id: 'strata', title, columns: tested, rows: [testRow], notes: [T('strataTestNote', { by: name }), ...counted] }];
  const ratio = (label, size, { estimate, confInt, none }) => (none
    ? { name: label, n: size, estimate: '—', interval: '' }
    : { name: label, n: size, estimate: estimate ?? Infinity, interval: confInt && [confInt[0], confInt[1] ?? Infinity], unit: ratioUnit(estimate ?? Infinity) });
  return [
    {
      id: 'strata', title,
      columns: [
        { key: 'name', label: '', type: 'text' }, { key: 'n', label: 'n', type: 'integer' }, { key: 'estimate', label: T('oddsRatio'), type: 'estimate' },
        { key: 'interval', label: T('ci', { level: Number((100 * confLevel).toFixed(4)).toLocaleString(record.tableLocale) }), type: 'interval' },
      ],
      rows: [ratio(T('strataCrude'), n, crude), ...levels.map((item) => ratio(`${name}: ${item.level}`, item.n, item)), { ...ratio(T('strataCommon'), n, common), strong: true }],
      notes: [T('strataRatioIs', { level: rows[0], a: columns[0], b: columns[1] }), T('strataCommonNote', { by: name }), levels.some(({ none }) => none) ? T('strataNone') : '', ...counted],
    },
    {
      id: 'strataTests', title: T('strataTests'), columns: tested,
      rows: [testRow, ...(homogeneity ? [{ name: T('strataSame'), ...homogeneity }] : [])],
      notes: [T('strataTestNote', { by: name }), homogeneity ? T('strataSameNote') : ''],
    },
  ];
}

/** Which methods the intervals of the ratios and the difference are from; results saved before there was a choice name none. */
function intervalMethods(methods, ownOdds, locale, T) {
  const shown = [...(ownOdds ? [] : [['odds', 'oddsRatio', 'contingencyOddsMethod']]), ['ratio', 'riskRatio', 'contingencyRatioMethod'], ['difference', 'riskDifference', 'contingencyDifferenceMethod']];
  if (!methods || shown.every(([key]) => methods[key] === EFFECT_METHODS[key][0])) return T(ownOdds ? 'effectIntervals.risk' : 'effectIntervals.all');
  const O = optionText(locale);
  return T('intervalsBy', { methods: shown.map(([key, measure, setting]) => `${T(measure)} = ${O(`choice.${setting}.${methods[key]}`)}`).join(', ') });
}

const sum = (values) => values.reduce((total, value) => total + value, 0);

/** The tables of a contingency-table analysis: the counts, the test and the expected counts. The values are those of rStats.js. */
export function contingencyTables(record, tools) {
  const { T, t, format } = tools;
  const { values, contingency: table } = record.result;
  const { rows, columns, counts, expected, test, rowName, columnName } = table;
  const name = `${rowName} × ${columnName}`;
  // A typed table may have its groups in the rows; the shares are those of each group. Two answers of the same subjects
  // have no groups: the shares are of all of them.
  const byRow = table.groups === 'rows';
  const ofAll = (table.direct && isPairedTest(test)) || ['mcnemar', 'kappa', 'kappa-equal', 'kappa-squared'].includes(test);
  const [outcome, groups] = byRow ? [columns, rows] : [rows, columns];
  const [outcomeName, groupName] = byRow ? [columnName, rowName] : [rowName, columnName];
  const totals = groups.map((_, g) => sum(byRow ? counts[g] : counts.map((row) => row[g])));
  const all = sum(totals);
  const totalOf = (i, j) => (ofAll ? all : totals[byRow ? i : j]);
  const twoByTwo = rows.length === 2 && columns.length === 2;
  const levelColumns = (type, label = (level) => level) => [
    { key: 'name', label: rowName, type: 'text' },
    ...columns.map((level, j) => ({ key: `level${j}`, label: label(level, j), type })),
  ];
  const levelRows = (cell, extra = {}) => rows.map((level, i) => ({ name: level, ...Object.fromEntries(columns.map((_, j) => [`level${j}`, cell(i, j)])), ...extra }));
  const ci = { key: 'interval', label: T('ci', { level: Number((100 * values.confLevel).toFixed(4)).toLocaleString(record.tableLocale) }), type: 'interval' };
  const order = (label, levels) => `${label}: ${levels.join(' < ')}`;

  const countTable = {
    id: 'counts',
    title: name,
    columns: levelColumns('share', (level, j) => (byRow || ofAll ? level : `${level} (n = ${totals[j]})`)),
    rows: levelRows((i, j) => [counts[i][j], (100 * counts[i][j]) / totalOf(i, j)]).map((row, i) => (byRow ? { ...row, name: `${rows[i]} (n = ${totals[i]})` } : row)),
    notes: [T(ofAll ? 'sharesOfAll' : byRow ? 'sharesOfRows' : 'sharesOf', { n: all }), table.direct ? T('typedTable') : '', table.missing ? T('rowsLeftOut', { n: table.missing }) : ''],
  };
  if (test === 'binomial') return [countTable, oneProportionTable(record, tools)];
  if (test === 'accuracy') {
    const [[tp, fp], [fn, tn]] = counts;
    // An infinite ratio is null in a saved result: JSON has no infinity.
    const infinite = { lrPos: tp > 0 && fp === 0, lrNeg: fn > 0 && tn === 0 };
    return [countTable, {
      id: 'test',
      title: T('accuracyOf', { name }),
      columns: [{ key: 'name', label: T('measure'), type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'estimate' }, ci],
      rows: ACCURACY.map((key) => {
        const estimate = values[key].estimate ?? (infinite[key] ? Infinity : null);
        const interval = values[key].confInt?.map((limit, i) => limit ?? (i === 1 && infinite[key] ? Infinity : null));
        return { name: T(`accuracy.${key}`), estimate, interval, unit: key.startsWith('lr') ? ratioUnit(estimate) : 0.5 };
      }),
      notes: [T('positiveIs', { positive: rows[0], disease: columns[0] }), table.prevalence === undefined ? '' : T('prevalenceGiven', { value: table.prevalence }), ...warningTexts(values.warnings, format.locale)],
    }];
  }

  const p = { key: 'p', label: t('p'), type: 'p' };
  const chiSquared = [{ key: 'statistic', label: 'χ²', type: 'statistic' }, { key: 'df', label: T('df'), type: 'df' }, p];
  const row = { statistic: values.statistic, df: values.parameter, p: values.pValue };
  const between = { level: outcome[0], a: groups[0], b: groups[1] };
  let shown = chiSquared;
  const about = [];
  if (test === 'linear-by-linear') {
    shown = [{ key: 'statistic', label: 'z', type: 'statistic' }, p];
    about.push(order(rowName, rows), order(columnName, columns));
  } else if (test === 'cochran-armitage') {
    about.push(groups.length === 2 ? order(outcomeName, outcome) : order(groupName, groups));
  } else if (test === 'mcnemar') {
    if (twoByTwo) {
      const [[, there], [back]] = counts;
      about.push(T('withoutCorrection'), T('changedPairs', { a: rows[0], b: rows[1], there, back }));
      if (there + back < 10) about.push(`⚠ ${T('fewChanged')}`);
    }
  } else if (test.startsWith('kappa')) {
    const same = sum(counts.map((row, i) => row[i]));
    row.estimate = values.value;
    row.unit = 0.5;
    shown = [{ key: 'estimate', label: 'κ', type: 'estimate' }, { key: 'statistic', label: 'z', type: 'statistic' }, p];
    about.push(T('sameAnswers', { n: same, total: all, share: format.number((100 * same) / all, 1) }), T('kappaP'));
    if (test !== 'kappa') about.push(order(rowName, rows));
  } else if (test.startsWith('fisher')) {
    shown = [p];
    if (twoByTwo && values.confInt) {
      row.estimate = values.estimate ?? Infinity;
      row.interval = [values.confInt[0], values.confInt[1] ?? Infinity];
      row.unit = ratioUnit(row.estimate);
      shown = [{ key: 'estimate', label: T('oddsRatio'), type: 'estimate' }, ci, p];
      about.push(T('oddsRatioIs', between));
    } else if (test === 'fisher' && simulatesFisher(counts)) about.push(T('simulatedP', { n: format.number(fisherReplicates(counts), 0) }));
  } else if (test === 'boschloo') {
    shown = [p];
    // Results saved before 2026-12-23 took the rows as the groups: their difference is another one.
    if (Math.abs(values.estimate - (counts[0][0] / totals[0] - (byRow ? counts[1][0] : counts[0][1]) / totals[1])) < 1e-9) {
      row.estimate = values.estimate;
      shown = [{ key: 'estimate', label: T('proportionDifference'), type: 'ratio' }, p];
      about.push(T('proportionDifferenceIs', between));
    }
  }
  const testName = contingencyTestName(record.tableLocale, test);
  // Fisher's test has its own odds ratio, in its table: another estimate beside it would only confuse.
  const { effects } = table;
  const ratio = ({ estimate, confInt }) => ({ estimate: estimate ?? Infinity, interval: confInt && [confInt[0], confInt[1] ?? Infinity], unit: ratioUnit(estimate ?? Infinity) });
  const effectRows = effects && [
    ...(row.interval ? [] : [{ name: T('oddsRatio'), ...ratio(effects.oddsRatio) }]),
    { name: T('riskRatio'), ...ratio(effects.riskRatio) },
    { name: T('riskDifference'), estimate: effects.riskDifference.estimate, interval: effects.riskDifference.confInt, unit: 0.5 },
  ];
  return [
    countTable,
    {
      id: 'test',
      title: T('testOf', { name }),
      columns: shown,
      rows: [row],
      notes: [
        // Every exact test and the z of the linear-by-linear test have a direction; here they are two-sided.
        values.alternative ? joinRemarks(record.tableLocale, [testName, T(`side.${values.alternative}`, { value: test.startsWith('fisher') ? 1 : 0 })]) : testName,
        ...about,
        Number.isFinite(table.cramerV) ? T('cramerV', { value: format.number(table.cramerV, 3) }) : '',
        table.automatic ? t('contingencyAutoUsed') : '',
        approximationDoubtful(table) ? `⚠ ${t('contingencySmall')}` : '',
        ...warningTexts(values.warnings, format.locale),
      ],
    },
    ...(effects ? [{
      id: 'effects',
      title: T('effectsOf', { name }),
      columns: [{ key: 'name', label: T('measure'), type: 'text' }, { key: 'estimate', label: T('estimate'), type: 'estimate' }, { ...ci, label: T('ci', { level: Number((100 * effects.confLevel).toFixed(4)).toLocaleString(record.tableLocale) }) }],
      rows: effectRows,
      notes: [T('effectsAre', between), T('ratiosDesign'), intervalMethods(effects.methods, Boolean(row.interval), record.tableLocale, T)],
    }] : []),
    ...(table.changes ? [pairedShareTable(table.changes, { first: rowName, second: columnName }, { T, level: (value) => percent(value, record.tableLocale) })] : []),
    ...strataTables(record, tools),
    // The expected counts tell whether the chi-squared approximation holds.
    ...(expected ? [{ id: 'expected', title: T('expected', { name }), columns: levelColumns('estimate'), rows: levelRows((i, j) => expected[i][j], { unit: 10 }), notes: [] }] : []),
  ];
}
