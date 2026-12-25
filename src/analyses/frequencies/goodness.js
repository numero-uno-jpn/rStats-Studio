// Do the shares of all categories agree with those expected? Pearson's chi-squared test of goodness of fit (chisqTest).
import { readNumbers } from '../../services/number-list.js';

export class GoodnessProblem extends Error {
  constructor(code) { super(code); this.code = code; }
}

/** `rows`: [{ level, count }]; `shares`: null for equal shares, else a text with one number for each of `levels`, in any unit. */
export function goodnessOfFit(rows, levels, shares, { chisqTest }) {
  if (levels.length < 2) throw new GoodnessProblem('few');
  let p = levels.map(() => 1);
  if (shares !== null) {
    const { numbers, bad } = readNumbers(shares);
    if (bad.length || numbers.length !== levels.length || numbers.some((value) => !(value > 0))) throw new GoodnessProblem('shares');
    p = numbers;
  }
  const countOf = new Map(rows.map(({ level, count }) => [String(level), count]));
  const counts = levels.map((level) => countOf.get(String(level)) ?? 0);
  if (!counts.some((count) => count > 0)) throw new GoodnessProblem('few');
  const test = chisqTest(counts, { p, rescaleP: true });
  return { levels: levels.map(String), equal: shares === null, observed: counts, expected: test.expected, stdres: test.stdres, statistic: test.statistic, df: test.parameter, p: test.pValue };
}
