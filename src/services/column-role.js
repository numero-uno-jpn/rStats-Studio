// The default measurement level of a numeric column, as ReactiveStat sets it (analyzeData in
// ReactiveStat/scripts/includes/dataAnalysis.php): continuous when the column has many distinct values
// (at least half of its non-empty values are distinct, or at least 10 distinct values) and at least 90 % of
// its non-empty values are numbers; otherwise categorical. Studio's categorical role is "nominal" (ReactiveStat
// does not tell nominal from ordinal; the user can choose ordinal). See docs/UI_SPECIFICATION.ja.md §4.3.
// Only the default: the user's choice in the column details or the worksheet menu is kept as it is.

export const CONTINUOUS_DISTINCT_RATIO = 0.5;
export const CONTINUOUS_DISTINCT_COUNT = 10;
export const NUMERIC_SHARE = 0.9;

const isEmpty = (value) => value === null || value === undefined || value === ''
  || (typeof value === 'number' && Number.isNaN(value))
  || (typeof value === 'string' && value.trim() === '');

/** 'continuous' or 'nominal' for the values of a numeric column. A column with no values is continuous. */
export function defaultNumericRole(values) {
  const present = [];
  for (const value of values) if (!isEmpty(value)) present.push(value);
  if (!present.length) return 'continuous';
  const numbers = present.filter((value) => Number.isFinite(typeof value === 'number' ? value : Number(String(value).trim())));
  const distinct = new Set(present.map((value) => (typeof value === 'number' ? value : String(value).trim()))).size;
  const manyDistinct = distinct / present.length >= CONTINUOUS_DISTINCT_RATIO || distinct >= CONTINUOUS_DISTINCT_COUNT;
  return manyDistinct && numbers.length / present.length >= NUMERIC_SHARE ? 'continuous' : 'nominal';
}
