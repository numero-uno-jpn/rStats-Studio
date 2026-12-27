// Which columns a field that takes several columns offers, decided from the data themselves: the measurement level alone
// is not enough (answers from 1 to 5 are imported as categories). Fields: `columnKinds` of the generated bindings.
const isMissing = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
const isNumber = (variable) => ['number', 'integer'].includes(variable.type);
const looksNumeric = (value) => typeof value === 'number' || (String(value).trim() !== '' && Number.isFinite(Number(value)));

// Why a column with words is no numbers: a few entries such as "<0.01" among numbers can be repaired, words cannot.
function whyNotNumeric(variable, values) {
  if (variable.type === 'date') return { reason: 'date' };
  const words = values.filter((value) => !looksNumeric(value));
  if (!words.length) return { reason: 'numbersAsText' };
  return words.length <= values.length / 2 ? { reason: 'mixed', example: String(words[0]) } : { reason: 'text' };
}

const RULES = {
  // Numbers, coded answers included.
  numeric: (variable, values) => (isNumber(variable) ? null : whyNotNumeric(variable, values)),
  // Categories, grades, or few different whole numbers.
  classes(variable, values) {
    const count = new Set(values.map(String)).size;
    if (isNumber(variable) && values.some((value) => !Number.isInteger(value))) return { reason: 'amounts' };
    return count > 20 ? { reason: 'tooManyValues' } : null;
  },
  // Numbers, or the steps of an ordered scale; words without an order can be given one.
  measured(variable, values) {
    if (variable.role === 'ordinal') return null;
    const why = RULES.numeric(variable, values);
    return why?.reason === 'text' ? { reason: 'noOrder' } : why;
  },
  binary: (variable, values) => (isNumber(variable) ? (values.every((value) => value === 0 || value === 1) ? null : { reason: 'notBinary' }) : { reason: 'notBinary' }),
  counts: (variable, values) => (!isNumber(variable) ? whyNotNumeric(variable, values) : values.every((value) => Number.isInteger(value) && value >= 0) ? null : { reason: 'notCounts' }),
  // Codes of categories that the function takes as numbers only.
  codes: (variable, values) => RULES.numeric(variable, values) ?? RULES.classes(variable, values),
  notId: () => null,
  any: () => null,
  all: () => null, // empty columns too
};

// kind of a field (`kind.*` in i18n/column-picker.js says what to choose) → the rule of its columns
export const COLUMN_KINDS = {
  items: 'numeric', measurements: 'measured', conditions: 'numeric', binaryConditions: 'binary', variables: 'numeric', covariates: 'numeric', modelColumns: 'numeric',
  ratings: 'numeric', raters: 'classes', raterCodes: 'codes', counts: 'counts', squareCounts: 'counts', wins: 'counts', cells: 'numeric',
  distances: 'numeric', covariance: 'numeric', series: 'numeric', subgroups: 'numeric', scores: 'numeric', contrasts: 'numeric',
  factors: 'classes', dimensions: 'classes', predictors: 'notId', terms: 'any', columns: 'any', anyColumn: 'all',
};

/**
 * { candidates, left: [{ variable, reason, example? }] } for a field of the kind. `accepts` narrows the columns further:
 * { ids, reason }, for the variables of a fitted model or the scales a formula takes.
 */
export function columnCandidates(dataset, kind, accepts = null) {
  const rule = COLUMN_KINDS[kind] ?? 'any';
  const candidates = [];
  const left = [];
  for (const variable of dataset.variables) {
    const values = dataset.rows.map((row) => row[variable.name]).filter((value) => !isMissing(value));
    const why = rule === 'all' ? null : variable.role === 'id' && rule !== 'any' ? { reason: 'identifier' } : !values.length ? { reason: 'empty' } : RULES[rule](variable, values) ?? (accepts && !accepts.ids.includes(variable.id) ? { reason: accepts.reason } : null);
    if (why) left.push({ variable, ...why });
    else candidates.push(variable);
  }
  return { candidates, left };
}

/** The least and the greatest number of columns of a field; a square table has as many columns as rows. */
export const columnLimits = ({ min = 0, max = Infinity, square = false }, dataset) => (square ? { min: dataset.rows.length, max: dataset.rows.length } : { min, max });

/** What is wrong with the number of columns chosen: { code: 'tooFew' | 'tooMany', count } or null. */
export function columnCountProblem(count, { min = 0, max = Infinity, required = false } = {}) {
  const least = required ? Math.max(1, min) : min;
  if (count < least && (required || count > 0)) return { code: 'tooFew', count: least - count };
  return count > max ? { code: 'tooMany', count: count - max } : null;
}
