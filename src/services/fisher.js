// Fisher's and Boschloo's exact tests of a table of counts, for the contingency analysis and Table 1. The exact calculation grows very
// fast with the table: above these sizes it takes seconds and then fails for want of memory, so the p-value is simulated
// (the method line of the result says so). The seed is fixed: the same table gives the same p-value.
const REPLICATES = 99999;
// Tables of many cells take longer for each replicate.
const REPLICATES_LARGE = 19999;
const SEED = 20260101;

export function simulatesFisher(counts) {
  const smaller = Math.min(counts.length, counts[0].length);
  const larger = Math.max(counts.length, counts[0].length);
  if (larger <= 2) return false;
  const n = counts.flat().reduce((sum, count) => sum + count, 0);
  if (smaller === 2) return n > (larger === 3 ? 2000 : larger <= 6 ? 500 : 100);
  return n > (larger === 3 ? 100 : 50);
}

/** How many tables the simulated p-value rests on. */
export const fisherReplicates = (counts) => (counts.length * counts[0].length > 40 ? REPLICATES_LARGE : REPLICATES);

/**
 * Boschloo's test of a 2 × 2 table with the outcome in the rows and the groups in the columns, as Studio counts it.
 * rStats.js takes the two groups as rows, and which margin is fixed changes the p-value. Its estimate is then the
 * share of the first row in the first column minus that in the second.
 */
export const boschlooTestOf = (rs, counts, options = {}) => rs.tests.boschlooTest(counts[0].map((_, column) => counts.map((row) => row[column])), options);

/** `rs`: { tests, distributions or core (setSeed) }; `options`: alternative and confLevel, of a 2 × 2 table only. */
export function fisherTestOf(rs, counts, options = {}) {
  if (!simulatesFisher(counts)) return rs.tests.fisherTest(counts, options);
  (rs.distributions ?? rs.core).setSeed(SEED);
  return rs.tests.fisherTest(counts, { simulatePValue: true, B: fisherReplicates(counts) });
}
