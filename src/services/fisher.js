// Fisher's exact test of a table of counts, for the contingency analysis and Table 1. The exact calculation grows very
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

/** `rs`: { tests, distributions or core (setSeed) } */
export function fisherTestOf(rs, counts) {
  if (!simulatesFisher(counts)) return rs.tests.fisherTest(counts);
  (rs.distributions ?? rs.core).setSeed(SEED);
  return rs.tests.fisherTest(counts, { simulatePValue: true, B: counts.length * counts[0].length > 40 ? REPLICATES_LARGE : REPLICATES });
}
