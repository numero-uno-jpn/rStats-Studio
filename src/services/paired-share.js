// The difference of two shares of the same people, with its score interval: Tango (1998), Statistics in Medicine 17:891-908.
// The engine has no function for it. It is calculated here as the one exception (the user's decision of 2027-01-01,
// docs/UI_SPECIFICATION.ja.md §101) until the engine has one: then only `pairedDifference` is replaced.

const HALVINGS = 100; // more than a double can tell apart

/**
 * `only`: how many were in the category at the first answer only, `other`: at the second only, `n`: all of them, `z`: the
 * normal quantile of the level. A difference of 0 has the square root of McNemar's chi-squared without correction as its score.
 */
export function pairedDifference(only, other, n, z) {
  const estimate = (only - other) / n;
  const score = (delta) => {
    // The likeliest share of "the second only" when the difference is delta.
    const b = (2 * n - only + other) * delta - only - other;
    const c = -other * delta * (1 - delta);
    const share = Math.max(0, (Math.sqrt(Math.max(0, b * b - 8 * n * c)) - b) / (4 * n));
    const spread = Math.sqrt(Math.max(0, n * (2 * share + delta * (1 - delta))));
    const distance = only - other - n * delta;
    return spread > 0 ? distance / spread : Math.sign(distance) * Infinity;
  };
  // The score falls as delta grows.
  const where = (from, to, target) => {
    let [low, high] = [from, to];
    for (let i = 0; i < HALVINGS; i += 1) {
      const middle = (low + high) / 2;
      if (score(middle) > target) low = middle; else high = middle;
    }
    return (low + high) / 2;
  };
  return { estimate, confInt: [estimate <= -1 ? -1 : where(-1, estimate, z), estimate >= 1 ? 1 : where(estimate, 1, -z)] };
}

/** Every category of a square table (the first answer in the rows, the second in the columns); null for an empty one. */
export function pairedShares(counts, names, confLevel, qnorm) {
  const sum = (values) => values.reduce((total, value) => total + value, 0);
  const n = sum(counts.map(sum));
  if (!(n > 0) || counts.some((row) => row.length !== counts.length)) return null;
  const z = qnorm((1 + confLevel) / 2);
  const rows = counts.map((row, i) => {
    const [first, second] = [sum(row), sum(counts.map((line) => line[i]))];
    return { name: String(names[i]), first: first / n, second: second / n, ...pairedDifference(first - row[i], second - row[i], n, z) };
  });
  return { confLevel, rows };
}

/** Its table. `first` and `second`: what the two answers are called; `corrected`: the test beside it has the continuity correction. */
export function pairedShareTable({ confLevel, rows }, { first, second, corrected = false }, { T, level }) {
  return {
    id: 'paired',
    title: T('pairedShares', { a: first, b: second }),
    columns: [
      { key: 'name', label: T('pairedCategory'), type: 'text' }, { key: 'first', label: first, type: 'ratio' }, { key: 'second', label: second, type: 'ratio' },
      { key: 'estimate', label: T('proportionDifference'), type: 'ratio' }, { key: 'interval', label: T('ci', { level: level(confLevel) }), type: 'interval' },
    ],
    rows: rows.map(({ confInt, ...row }) => ({ ...row, interval: confInt, unit: 0.5 })),
    notes: [T('pairedSharesAre'), T('pairedSharesMethod'), corrected ? T('pairedSharesCorrected') : '', rows.length > 2 ? T('pairedSharesEach') : ''],
  };
}
