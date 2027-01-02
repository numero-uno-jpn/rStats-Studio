// The test of a contingency table (section `contingency`): the table of two categorical columns, counted here, and the
// chosen rStats.js test on it. "auto" is the test the Table 1 wizard recommends for the same table, so that the two agree.
import { boschlooTestOf, fisherTestOf } from './fisher.js';
import { suggestCategorical } from './table-one-wizard.js';
import { expectedCounts, expectedTooSmall } from './table-one.js';
import { transposed } from './count-table.js';
import { orderedLevels } from './data-definitions.js';
import { pairedShares } from './paired-share.js';

export const CONTINGENCY_TESTS = ['auto', 'n-1-chisq', 'chisq', 'chisq-yates', 'fisher', 'fisher-midp', 'boschloo', 'cochran-armitage', 'linear-by-linear', 'mcnemar', 'stuart-maxwell', 'kappa', 'kappa-equal', 'kappa-squared', 'accuracy'];
const TWO_BY_TWO = ['n-1-chisq', 'chisq-yates', 'fisher-midp', 'boschloo', 'accuracy'];
// Two answers about the same subjects: the same categories on both sides, and no independence to expect.
const PAIRED = ['mcnemar', 'stuart-maxwell', 'kappa', 'kappa-equal', 'kappa-squared'];
export const isPairedTest = (test) => PAIRED.includes(test);
const KAPPA_WEIGHTS = { kappa: 'unweighted', 'kappa-equal': 'equal', 'kappa-squared': 'squared' };
// kappa2 of rStats.js reads one row per subject: more than this takes too long.
export const KAPPA_MAX_N = 100000;

/** The tests of each kind of table typed by hand (services/count-table.js); the first is the default. */
export const TESTS_OF_KIND = {
  cross: CONTINGENCY_TESTS.filter((test) => !PAIRED.includes(test) && test !== 'accuracy'),
  events: CONTINGENCY_TESTS.filter((test) => !PAIRED.includes(test) && test !== 'accuracy'),
  paired: ['mcnemar', 'stuart-maxwell'],
  agreement: Object.keys(KAPPA_WEIGHTS),
  accuracy: ['accuracy'],
};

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
export function contingencyProblem(test, { rows, columns, counts, n }) {
  if (rows.length < 2 || columns.length < 2) return 'contingencyNeedTwo';
  if (TWO_BY_TWO.includes(test) && (rows.length !== 2 || columns.length !== 2)) return 'contingencyTwoByTwoOnly';
  if (test === 'cochran-armitage' && Math.min(rows.length, columns.length) !== 2) return 'contingencyTrendShape';
  if (test === 'mcnemar' && counts?.every((row, i) => row.every((count, j) => i === j || !count))) return 'contingencyNoChange';
  if (KAPPA_WEIGHTS[test] && counts) {
    if (n > KAPPA_MAX_N) return 'contingencyKappaTooMany';
    // Everything in one and the same category: agreement by chance is already complete.
    if (counts.some((row, i) => row[i] === n)) return 'contingencyKappaOneCategory';
  }
  return null;
}

/**
 * Whether the chi-squared approximation is doubtful for a result of this analysis ({ test, expected, small }).
 * The N−1 test holds down to expected counts of 1 (Campbell 2007), the others to 5.
 */
export const approximationDoubtful = ({ test, expected, small }) => (test === 'n-1-chisq' ? Boolean(expected?.flat().some((value) => value < 1)) : Boolean(small) && test.includes('chisq'));

/** How the interval of the odds ratio, the risk ratio and the risk difference can be calculated; the usual one is the first. */
export const EFFECT_METHODS = { odds: ['wald', 'score', 'midp', 'fisher'], ratio: ['katz.log', 'koopman'], difference: ['score', 'mn', 'mee', 'ac', 'wald'] };

/**
 * Ratios and difference of a 2 × 2 table (the outcome in the rows, the groups in the columns): the first outcome in the
 * first group against the second. `methods`: how the interval of each is calculated (EFFECT_METHODS).
 */
function effectsOf({ rows, columns, counts }, rs, confLevel, methods) {
  if (rows.length !== 2 || columns.length !== 2) return null;
  const groups = columns.map((_, j) => counts.map((row) => row[j]));
  const [[x1, y1], [x2, y2]] = groups;
  const t = rs.tests;
  // An empty cell leaves some intervals undefined; null then, as null inside one stands for an open end once saved.
  const kept = ({ estimate, confInt }) => ({ estimate, confInt: confInt.some(Number.isNaN) ? null : confInt });
  const odds = t.oddsRatio(groups, { method: methods.odds, confLevel });
  return {
    confLevel: odds.confLevel, methods,
    oddsRatio: kept(odds),
    riskRatio: kept(t.binomRatioCI(x1, x1 + y1, x2, x2 + y2, { method: methods.ratio, confLevel })),
    riskDifference: kept(t.binomDiffCI(x1, x1 + y1, x2, x2 + y2, { method: methods.difference, confLevel })),
  };
}

/** One row per subject, as kappa2 reads them: the categories by their position, so that the weights follow the order. */
function kappaOf({ rows, counts }, weight, rs) {
  const ratings = counts.flatMap((row, i) => row.flatMap((count, j) => Array.from({ length: count }, () => [i + 1, j + 1])));
  return rs.tests.kappa2(ratings, { weight, levels: { ratings: rows.map((_, i) => i + 1) } });
}

// The tests of whether the shares changed between two answers: the size of the change stands beside them.
const CHANGES = ['mcnemar', 'stuart-maxwell'];

/**
 * The settings that have a part in a test of this table: { alternative, confLevel, prevalence }. The others are neither shown
 * nor given. "Automatic" is always two-sided: which test it is comes from the data.
 */
export function contingencySettings(test, { rows, columns }) {
  const twoByTwo = rows.length === 2 && columns.length === 2;
  return {
    alternative: test === 'linear-by-linear' || (twoByTwo && ['fisher', 'fisher-midp', 'boschloo'].includes(test)),
    // The intervals of the ratios and the difference beside every test of independence, and of the change of two answers.
    confLevel: test === 'accuracy' || CHANGES.includes(test) || (twoByTwo && !isPairedTest(test)),
    prevalence: test === 'accuracy',
    // Fisher's test has its own odds ratio with its own interval.
    odds: twoByTwo && !isPairedTest(test) && !['accuracy', 'fisher', 'fisher-midp'].includes(test),
    risks: twoByTwo && !isPairedTest(test) && test !== 'accuracy',
  };
}

/** Cramér's V of a table without empty rows or columns: Cohen's w over its largest value for that shape. */
function cramerV(counts, rs) {
  const smaller = Math.min(counts.length, counts[0].length) - 1;
  if (!(smaller > 0)) return null;
  const n = counts.flat().reduce((sum, value) => sum + value, 0);
  try {
    const w = rs.tests.esW2(counts.map((row) => row.map((value) => value / n)));
    return Number.isFinite(w) ? w / Math.sqrt(smaller) : null;
  } catch { return null; }
}

/**
 * Runs the test: { test (the one used), values (the rStats.js result), expected, small, effects, changes }.
 * The table has the outcome in the rows and the groups in the columns; `groups: 'rows'` is one typed the other way round:
 * it is turned for the calculation and the expected counts are turned back.
 */
export function runContingency(table, test, rs, given = {}) {
  if (table.groups === 'rows') {
    const result = runContingency({ ...transposed(table), groups: 'columns' }, test, rs, given);
    const matrix = result.expected?.matrix;
    return matrix ? { ...result, expected: { ...result.expected, matrix: matrix[0].map((_, j) => matrix.map((row) => row[j])) } } : result;
  }
  const { counts, rows, columns } = table;
  const applies = contingencySettings(test, table);
  const alternative = applies.alternative ? given.alternative ?? 'two.sided' : 'two.sided';
  const confLevel = applies.confLevel ? given.confLevel ?? 0.95 : 0.95;
  const prevalence = applies.prevalence && Number.isFinite(given.prevalence) ? { prevalence: given.prevalence } : {};
  const methods = Object.fromEntries(Object.entries(EFFECT_METHODS).map(([name, [usual]]) => [name, given.methods?.[name] ?? usual]));
  const exact = rows.length === 2 && columns.length === 2 ? { alternative, confLevel } : {};
  // Two answers of the same people are not independent: no expected counts of independence there.
  const expected = isPairedTest(test) || test === 'accuracy' ? null : expectedCounts(rs, counts);
  const used = test === 'auto' ? suggestCategorical({ levelCount: rows.length, groupCount: columns.length, expected }).test : test;
  const t = rs.tests;
  const scores = (levels) => levels.map((_, index) => index + 1);
  const sum = (values) => values.reduce((total, value) => total + value, 0);
  const calculate = {
    'n-1-chisq': () => t.chisqTest(counts, { nMinus1: true }),
    chisq: () => t.chisqTest(counts, { correct: false }),
    'chisq-yates': () => t.chisqTest(counts, { correct: true }),
    fisher: () => fisherTestOf(rs, counts, exact),
    'fisher-midp': () => t.fisherTest(counts, { midp: true, ...exact }),
    boschloo: () => boschlooTestOf(rs, counts, { alternative }),
    // The share of the first of the two levels along the other column's levels, in their order.
    'cochran-armitage': () => (columns.length === 2
      ? t.propTrendTest(counts.map((row) => row[0]), counts.map(sum), scores(rows))
      : t.propTrendTest(counts[0], columns.map((_, j) => sum(counts.map((row) => row[j]))), scores(columns))),
    'linear-by-linear': () => t.lblTest(counts, { alternative }),
    accuracy: () => t.diagnosticTests(counts, { confLevel, ...prevalence }),
    // Without the continuity correction, as the chi-squared tests here: with it real changes are easily missed.
    mcnemar: () => t.mcnemarTest(counts, { correct: false }),
    'stuart-maxwell': () => t.stuartMaxwellTest(counts),
    ...Object.fromEntries(Object.entries(KAPPA_WEIGHTS).map(([name, weight]) => [name, () => kappaOf(table, weight, rs)])),
  }[used];
  if (!calculate) throw new RangeError(`Unknown test: ${used}`);
  return { test: used, values: calculate(), expected, small: expectedTooSmall(expected), effects: expected ? effectsOf(table, rs, confLevel, methods) : null, cramerV: expected ? cramerV(counts, rs) : null,
    changes: CHANGES.includes(used) ? pairedShares(counts, rows, confLevel, rs.tests.pairedPropDiffCI) : null };
}
