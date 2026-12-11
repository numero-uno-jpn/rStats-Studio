export function buildFrequencyTable(values) {
  const counts = new Map();
  let missing = 0;
  values.forEach((value, index) => {
    if (value === null || value === undefined || value === '') {
      missing += 1;
      return;
    }
    const key = typeof value + ':' + String(value);
    const current = counts.get(key);
    if (current) current.count += 1;
    else counts.set(key, { level: String(value), count: 1, firstIndex: index });
  });
  const n = values.length - missing;
  const rows = [...counts.values()]
    .sort((a, b) => b.count - a.count || a.firstIndex - b.firstIndex)
    .map(({ level, count }) => ({ level, count, percent: n ? (count / n) * 100 : null }));
  return { n, missing, rows };
}
