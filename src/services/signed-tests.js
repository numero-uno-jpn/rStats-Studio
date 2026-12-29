// The tests of paired differences (or of the distances from one value) that do not assume a normal distribution: Wilcoxon's
// signed-rank test and the sign test, which is the exact binomial test of the number of positive differences.
import { limitsOf } from './limits.js';

const isNumber = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));

/** As signedTests, with the results of the engine themselves in `engine` (none without any difference). */
export function signedResults({ first, second = null, mu = 0, alternative = 'two.sided' }, tests) {
  const places = [...first.keys()].filter((i) => isNumber(first[i]) && (!second || isNumber(second[i])));
  const x = places.map((i) => Number(first[i]));
  const y = second ? places.map((i) => Number(second[i])) : null;
  const differences = x.map((value, i) => value - (y ? y[i] : 0) - mu);
  // 0.3 − 0.1 − 0.2 is no difference, and 0.3 − 0.1 and 0.2 − 0 share a rank: the last binary digits say nothing.
  const size = limitsOf([...x, ...(y ?? []), mu].map(Math.abs))[1] || 1;
  const rounded = differences.map((value) => Math.round((value / size) * 1e11) / 1e11);
  const sign = rounded.map(Math.sign);
  const count = (wanted) => sign.filter((value) => value === wanted).length;
  const [positive, negative, ties] = [count(1), count(-1), count(0)];
  const base = { n: x.length, positive, negative, ties, alternative };
  if (!(positive + negative)) return { ...base, wilcoxon: null, sign: null, engine: [] };
  const ranks = tests.wilcoxTest(rounded, { mu: 0, alternative });
  const binomial = tests.binomTest(positive, positive + negative, { p: 0.5, alternative });
  return {
    ...base,
    engine: [ranks, binomial],
    wilcoxon: { statistic: ranks.statistic, p: ranks.pValue, exact: /exact/i.test(ranks.method) },
    sign: { p: binomial.pValue },
  };
}

/** { n, positive, negative, ties, wilcoxon: { statistic, p, exact } | null, sign: { p } | null }; `second` is null for one sample. */
export function signedTests(input, tests) {
  const { engine: _engine, ...found } = signedResults(input, tests);
  return found;
}
