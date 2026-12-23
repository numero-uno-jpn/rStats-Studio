// The test of a contingency table (section `contingency`): the table of two categorical columns, counted here, and the
// chosen rStats.js test on it. "auto" is the test the Table 1 wizard recommends for the same table, so that the two agree.
import { boschlooTestOf, fisherTestOf } from './fisher.js';
import { suggestCategorical } from './table-one-wizard.js';
import { expectedCounts, expectedTooSmall } from './table-one.js';
import { orderedLevels } from './data-definitions.js';

export const CONTINGENCY_TESTS = ['auto', 'n-1-chisq', 'chisq', 'chisq-yates', 'fisher', 'fisher-midp', 'boschloo', 'cochran-armitage', 'linear-by-linear', 'stuart-maxwell', 'accuracy'];
const TWO_BY_TWO = ['n-1-chisq', 'chisq-yates', 'fisher-midp', 'boschloo', 'accuracy'];

const isBlank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));

/** { rows, columns, counts[row][column], n, missing }: the pairs where both columns have a value, by observed level.
 * `square`: the same categories for both, for two answers of the same people. */
export function crossTable(rowVariable, columnVariable, data, { square = false } = {}) {
  const pairs = data.map((row) => [row[rowVariable.name], row[columnVariable.name]]).filter((pair) => !pair.some(isBlank));
  const rows = orderedLevels(rowVariable, square ? pairs.flat() : pairs.map(([row]) => row));
  const columns = square ? rows : orderedLevels(columnVariable, pairs.map(([, column]) => column));
  const counts = rows.map(() => columns.map(() => 0));
  const rowAt = new Map(rows.map((level, index) => [level, index]));
  const columnAt = new Map(columns.map((level, index) => [level, index]));
  for (const [row, column] of pairs) counts[rowAt.get(String(row))][columnAt.get(String(column))] += 1;
  return { rows, columns, counts, n: pairs.length, missing: data.length - pairs.length };
}

/**
 * The table of a diagnostic test (rows) and the disease (columns) with the positive result and the disease first, as
 * diagnosticTests() reads it; null when one of the two values is not there.
 */
export function accuracyTable(table, positive, disease) {
  const [i, j] = [table.rows.indexOf(String(positive)), table.columns.indexOf(String(disease))];
  if (i < 0 || j < 0 || table.rows.length !== 2 || table.columns.length !== 2) return null;
  const [rows, columns] = [[i, 1 - i], [j, 1 - j]];
  return { ...table, rows: rows.map((at) => table.rows[at]), columns: columns.map((at) => table.columns[at]), counts: rows.map((row) => columns.map((column) => table.counts[row][column])) };
}

/** Why a test cannot be used on a table (an i18n key), or null. */
export function contingencyProblem(test, { rows, columns }) {
  if (rows.length < 2 || columns.length < 2) return 'contingencyNeedTwo';
  if (TWO_BY_TWO.includes(test) && (rows.length !== 2 || columns.length !== 2)) return 'contingencyTwoByTwoOnly';
  if (test === 'cochran-armitage' && Math.min(rows.length, columns.length) !== 2) return 'contingencyTrendShape';
  return null;
}

/**
 * Whether the chi-squared approximation is doubtful for a result of this analysis ({ test, expected, small }).
 * The N−1 test holds down to expected counts of 1 (Campbell 2007), the others to 5.
 */
export const approximationDoubtful = ({ test, expected, small }) => (test === 'n-1-chisq' ? Boolean(expected?.flat().some((value) => value < 1)) : Boolean(small) && test.includes('chisq'));

/** Runs the test: { test (the one used), values (the rStats.js result), expected }. */
export function runContingency(table, test, rs) {
  const { counts, rows, columns } = table;
  // Two answers of the same people are not independent: no expected counts of independence there.
  const expected = ['stuart-maxwell', 'accuracy'].includes(test) ? null : expectedCounts(rs, counts);
  const used = test === 'auto' ? suggestCategorical({ levelCount: rows.length, groupCount: columns.length, expected }).test : test;
  const t = rs.tests;
  const scores = (levels) => levels.map((_, index) => index + 1);
  const sum = (values) => values.reduce((total, value) => total + value, 0);
  const calculate = {
    'n-1-chisq': () => t.chisqTest(counts, { nMinus1: true }),
    chisq: () => t.chisqTest(counts, { correct: false }),
    'chisq-yates': () => t.chisqTest(counts, { correct: true }),
    fisher: () => fisherTestOf(rs, counts),
    'fisher-midp': () => t.fisherTest(counts, { midp: true }),
    boschloo: () => boschlooTestOf(rs, counts),
    // The share of the first of the two levels along the other column's levels, in their order.
    'cochran-armitage': () => (columns.length === 2
      ? t.propTrendTest(counts.map((row) => row[0]), counts.map(sum), scores(rows))
      : t.propTrendTest(counts[0], columns.map((_, j) => sum(counts.map((row) => row[j]))), scores(columns))),
    'linear-by-linear': () => t.lblTest(counts),
    accuracy: () => t.diagnosticTests(counts),
    'stuart-maxwell': () => t.stuartMaxwellTest(counts),
  }[used];
  if (!calculate) throw new RangeError(`Unknown test: ${used}`);
  return { test: used, values: calculate(), expected, small: expectedTooSmall(expected) };
}
