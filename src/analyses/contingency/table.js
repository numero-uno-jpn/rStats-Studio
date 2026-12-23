import { joinRemarks } from '../../i18n/result-tables.js';
import { tableOneLabel } from '../../i18n/table-one.js';
import { approximationDoubtful } from '../../services/contingency.js';
import { fisherReplicates, simulatesFisher } from '../../services/fisher.js';

const ACCURACY = ['sensitivity', 'specificity', 'ppv', 'npv', 'lrPos', 'lrNeg', 'accuracy', 'prevalence'];
const sum = (values) => values.reduce((total, value) => total + value, 0);

/** The tables of a contingency-table analysis: the counts, the test and the expected counts. The values are those of rStats.js. */
export function contingencyTables(record, { T, t, format }) {
  const { values, contingency: table } = record.result;
  const { rows, columns, counts, expected, test, rowName, columnName } = table;
  const name = `${rowName} × ${columnName}`;
  const totals = columns.map((_, j) => sum(counts.map((row) => row[j])));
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
    columns: levelColumns('share', (level, j) => `${level} (n = ${totals[j]})`),
    rows: levelRows((i, j) => [counts[i][j], (100 * counts[i][j]) / totals[j]]),
    notes: [T('sharesOf'), table.missing ? T('rowsLeftOut', { n: table.missing }) : ''],
  };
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
        return { name: T(`accuracy.${key}`), estimate, interval, unit: key.startsWith('lr') && Number.isFinite(estimate) && estimate > 0 ? estimate : 0.5 };
      }),
      notes: [T('positiveIs', { positive: rows[0], disease: columns[0] }), ...(values.warnings ?? []).map(String)],
    }];
  }

  const p = { key: 'p', label: t('p'), type: 'p' };
  const chiSquared = [{ key: 'statistic', label: 'χ²', type: 'statistic' }, { key: 'df', label: T('df'), type: 'df' }, p];
  const row = { statistic: values.statistic, df: values.parameter, p: values.pValue };
  const between = { level: rows[0], a: columns[0], b: columns[1] };
  let shown = chiSquared;
  const about = [];
  if (test === 'linear-by-linear') {
    shown = [{ key: 'statistic', label: 'z', type: 'statistic' }, p];
    about.push(order(rowName, rows), order(columnName, columns));
  } else if (test === 'cochran-armitage') {
    about.push(columns.length === 2 ? order(rowName, rows) : order(columnName, columns));
  } else if (test.startsWith('fisher')) {
    shown = [p];
    if (twoByTwo && values.confInt) {
      row.estimate = values.estimate ?? Infinity;
      row.interval = [values.confInt[0], values.confInt[1] ?? Infinity];
      row.unit = Number.isFinite(row.estimate) && row.estimate > 0 ? row.estimate : undefined;
      shown = [{ key: 'estimate', label: T('oddsRatio'), type: 'estimate' }, ci, p];
      about.push(T('oddsRatioIs', between));
    } else if (test === 'fisher' && simulatesFisher(counts)) about.push(T('simulatedP', { n: format.number(fisherReplicates(counts), 0) }));
  } else if (test === 'boschloo') {
    shown = [p];
    // Results saved before 2026-12-23 took the rows as the groups: their difference is another one.
    if (Math.abs(values.estimate - (counts[0][0] / totals[0] - counts[0][1] / totals[1])) < 1e-9) {
      row.estimate = values.estimate;
      shown = [{ key: 'estimate', label: T('proportionDifference'), type: 'ratio' }, p];
      about.push(T('proportionDifferenceIs', between));
    }
  }
  const testName = test === 'stuart-maxwell' ? t('contingencyStuartMaxwell') : tableOneLabel(record.tableLocale)(`tableOneTest.${test}`);
  return [
    countTable,
    {
      id: 'test',
      title: T('testOf', { name }),
      columns: shown,
      rows: [row],
      notes: [
        // Every exact test and the z of the linear-by-linear test have a direction; here they are two-sided.
        values.alternative ? joinRemarks(record.tableLocale, [testName, T(`side.${values.alternative}`)]) : testName,
        ...about,
        table.automatic ? t('contingencyAutoUsed') : '',
        approximationDoubtful(table) ? `⚠ ${t('contingencySmall')}` : '',
        ...(values.warnings ?? []).map(String),
      ],
    },
    // The expected counts tell whether the chi-squared approximation holds.
    ...(expected ? [{ id: 'expected', title: T('expected', { name }), columns: levelColumns('estimate'), rows: levelRows((i, j) => expected[i][j], { unit: 10 }), notes: [] }] : []),
  ];
}
