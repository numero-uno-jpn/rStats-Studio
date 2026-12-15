// Encode labels as integer codes (a data representation step only), then delegate all counts
// to rStats.js table(). This module must not implement frequency statistics itself.
export function buildFrequencyTable(values, table, { levels: levelOrder = null } = {}) {
  if (typeof table !== 'function') throw new TypeError('rStats.js table() is required for categorical summaries.');
  const levels = [];
  const codesByKey = new Map();
  const codes = values.map((value) => {
    if (value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value))) return NaN;
    const key = typeof value + ':' + String(value);
    let code = codesByKey.get(key);
    if (code === undefined) {
      code = levels.length + 1;
      codesByKey.set(key, code);
      levels.push(String(value));
    }
    return code;
  });
  const result = table(codes, { useNA: 'always' });
  const rows = [];
  let missing = 0;
  for (let index = 0; index < result.values.length; index += 1) {
    const code = result.values[index];
    const count = result.counts[index];
    if (Number.isNaN(code)) {
      missing = count;
      continue;
    }
    const level = levels[code - 1];
    if (level === undefined) continue;
    rows.push({ level, count, percent: null });
  }
  if (levelOrder?.length) {
    const present = new Set(rows.map((row) => row.level));
    for (const level of levelOrder.map(String)) if (!present.has(level)) rows.push({ level, count: 0, percent: null });
    const rank = new Map(levelOrder.map((level, index) => [String(level), index]));
    const position = (row) => rank.get(row.level) ?? levelOrder.length + levels.indexOf(row.level);
    rows.sort((a, b) => position(a) - position(b));
  }
  const n = rows.reduce((total, row) => total + row.count, 0);
  for (const row of rows) row.percent = n ? (row.count / n) * 100 : null;
  return { n, missing, rows };
}
