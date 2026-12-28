// The main values of a calculation, as comments in the R code of "Check the code" (docs/UI_SPECIFICATION.ja.md §82.2):
// whoever runs the code compares them with what R prints. They are the numbers of the result object, not the text on the screen.

const DIGITS = 7; // as many as R prints
const MOST_ROWS = 12;
const MOST_VALUES = 6;

const isList = (value) => Array.isArray(value) || ArrayBuffer.isView(value);
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isNumbers = (value) => isList(value) && value.length > 0 && Array.prototype.every.call(value, (item) => item === null || typeof item === 'number') && Array.prototype.some.call(value, isNumber);
const isMatrix = (value) => Array.isArray(value) && value.length > 0 && value.every(isList);
const isObject = (value) => value !== null && typeof value === 'object' && !isList(value);
/** As R writes numbers: 1.619422e-06, not 0.000001619422. */
function number(value) {
  if (!isNumber(value)) return 'NA';
  const short = Number(value.toPrecision(DIGITS));
  return short !== 0 && Math.abs(short) < 1e-4 ? short.toExponential().replace(/e([+-])(\d)$/, 'e$10$2') : String(short);
}
const shown = (value) => (typeof value === 'string' ? value : number(value));
const pair = (name, value) => `${name} = ${number(value)}`;

/** At most so many rows, and how many more there are. */
const few = (rows) => (rows.length > MOST_ROWS ? [...rows.slice(0, MOST_ROWS), `... ${rows.length - MOST_ROWS} more`] : rows);
const vector = (values) => {
  const items = Array.from(values);
  return `${items.slice(0, MOST_VALUES).map(number).join(', ')}${items.length > MOST_VALUES ? `, ... (${items.length} values)` : ''}`;
};

/** Pairs of groups: a matrix of p-values. */
function pairs({ pValue, statistic, rowNames, colNames }) {
  return rowNames.flatMap((row, i) => colNames.flatMap((column, j) => (isNumber(pValue[i]?.[j])
    ? [`${row} - ${column}: ${[...(isNumber(statistic?.[i]?.[j]) ? [pair('statistic', statistic[i][j])] : []), pair('p-value', pValue[i][j])].join(', ')}`]
    : [])));
}

const COLUMNS = [
  ['estimate', ['estimate', 'coefficients']],
  ['std. error', ['stdError', 'se']],
  ['statistic', ['statistic', 'tValue', 'zValue', 'zval']],
  ['p-value', ['pValue', 'pval']],
  ['lower', ['lower', 'ci.lb']],
  ['upper', ['upper', 'ci.ub']],
];
/** Coefficients: lists of the same length, a row for each. */
function coefficients(value, names) {
  // The limits of a Cox regression are those of the hazard ratio, not of the coefficient beside them.
  const wanted = COLUMNS.filter(([label]) => !(value.loglik && ['lower', 'upper'].includes(label)));
  const lists = wanted.map(([label, keys]) => [label, keys.map((key) => value[key]).find(isNumbers)]).filter(([, list]) => list);
  const length = lists[0]?.[1].length;
  const same = lists.filter(([, list]) => list.length === length);
  if (!length || (!names && same.length < 2)) return [];
  return Array.from({ length }, (_, i) => `${names?.length === length ? names[i] : `[${i + 1}]`}: ${same.map(([label, list]) => pair(label, list[i])).join(', ')}`);
}

/** A test: its statistic with the degrees of freedom, the p-value, the estimate and its interval, by the names R has. */
function test(value) {
  const list = (item) => (item === undefined || item === null ? [] : isList(item) ? Array.from(item) : [item]);
  const named = (values, names, other) => list(values).filter((item) => typeof item === 'number').map((item, i) => pair(list(names)[i] || `${other}${i ? i + 1 : ''}`, item));
  const first = [...named(value.statistic, value.statisticName, 'statistic'), ...named(value.parameter ?? value.df, value.parameterName, 'df'), ...named(value.pValue, null, 'p-value')];
  const estimates = named(value.estimate, value.estimateNames, 'estimate');
  if (isNumbers(value.confInt)) estimates.push(`${isNumber(value.confLevel) ? `${number(value.confLevel * 100)}% ` : ''}CI = ${vector(value.confInt)}`);
  return [first, estimates].filter((items) => items.length).map((items) => items.join(', '));
}

const NOT_A_RESULT = /^(confLevel|level|warnings|iter|code|nCond|rank|converged|two|mode|n|nobs|nObs|N|nd|size|lag|nUsed|origN|taper|pad|order|frequency|runLength|nsigmas|M|m|p|k\.all|inputRowCount|famSize|records|nStart|dfNull)$/;
const NOT_PARTS = /^(_|warnings|dataUsage|formulaInfo|model|curves|qr)/;
/** The single numbers of a result, by the names they have in it. */
const single = (value) => Object.entries(value).filter(([key, item]) => isNumber(item) && !key.startsWith('_') && !NOT_A_RESULT.test(key)).slice(0, 8).map(([key, item]) => pair(key, item));

/** Lines of text with the main values of a result; none where it has no numbers to compare. */
export function appValues(value) {
  if (isNumber(value)) return [number(value)];
  if (isNumbers(value)) return [vector(value)];
  // The grid of estimated means has no values yet: its summary has them.
  if (!isObject(value) || value.emmGrid) return [];
  if (isObject(value.anova)) return appValues(value.anova); // repeated measurements: the table of the tests
  const { rowNames, colNames, rows, columns, table, values, data } = value;
  if (isMatrix(value.pValue) && rowNames && colNames) return few(pairs(value));
  const matrix = [table, values].find(isMatrix);
  const [down, across] = [rowNames ?? rows, colNames ?? columns];
  if (matrix && isList(down) && isList(across)) return few(matrix.map((row, i) => `${down[i]}: ${Array.from(row).map((item, j) => pair(across[j], item)).join(', ')}`));
  if (isList(columns) && isObject(data)) {
    const length = data[columns[0]]?.length ?? 0;
    return few(Array.from({ length }, (_, i) => columns.map((name) => `${name} = ${shown(data[name]?.[i])}`).join(', ')));
  }
  if (isNumber(value.pValue) && (isNumber(value.statistic) || isNumbers(value.statistic) || isNumber(value.estimate))) return test(value);
  const names = value.names ?? value.coefNames ?? rowNames;
  const lines = coefficients(isObject(value.coefTable) ? value.coefTable : value, isList(names) ? names : null);
  const rest = single(value);
  if (isObject(value.fStatistic) && isNumber(value.fStatistic.value)) rest.push(pair('F', value.fStatistic.value), pair('df1', value.fStatistic.numdf), pair('df2', value.fStatistic.dendf));
  if (!lines.length && isNumber(value.estimate)) return test(value);
  const made = [...few(lines), ...(rest.length ? [rest.join(', ')] : [])];
  // Nothing of the usual form: the first lists of numbers, by their names (the standard deviations of components, for one).
  if (made.length) return made;
  const lists = Object.entries(value).filter(([key, item]) => !key.startsWith('_') && isNumbers(item)).slice(0, 3).map(([key, item]) => `${key}: ${vector(item)}`);
  if (lists.length) return lists;
  // Or in the parts: the sensitivity and the like of a diagnostic test, the test of each cause.
  const parts = Object.entries(value).filter(([key]) => !NOT_PARTS.test(key)).flatMap(([key, item]) => (Array.isArray(item) ? item.map((one, i) => [`${key} ${i + 1}`, one]) : [[key, item]]));
  return few(parts.filter(([, item]) => isObject(item)).flatMap(([key, item]) => (single(item).length ? [`${key}: ${single(item).join(', ')}`] : [])));
}
