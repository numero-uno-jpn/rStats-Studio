// The difference of two shares of the same people, with its score interval (Tango 1998): docs/UI_SPECIFICATION.ja.md §101.

/**
 * Every category of a square table (the first answer in the rows, the second in the columns) against all the others; null for
 * an empty one. `pairedPropDiffCI`: the function of the engine.
 */
export function pairedShares(counts, names, confLevel, pairedPropDiffCI) {
  const sum = (values) => values.reduce((total, value) => total + value, 0);
  const n = sum(counts.map(sum));
  if (!(n > 0) || counts.some((row) => row.length !== counts.length)) return null;
  const rows = counts.map((row, i) => {
    const both = row[i];
    const [only, other] = [sum(row) - both, sum(counts.map((line) => line[i])) - both];
    const { estimate, confInt, proportions: [first, second] } = pairedPropDiffCI([[both, only], [other, n - both - only - other]], { confLevel });
    return { name: String(names[i]), first, second, estimate, confInt: [...confInt] };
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
