// The operations that make a new column from others (docs/UI_SPECIFICATION.ja.md §39). Each one is a pure function of the
// values: { values, type, levels?, role? }. What is statistics (scale, rank, quantile, findInterval, mean, sd) is rStats.js.
import { compileRowExpression } from '../row-filter.js';
import { orderedLevels } from '../data-definitions.js';
import { DATE_METHODS, readDate, timeBetween } from './dates.js';
import { readNumber } from './number-text.js';

const isBlank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
/** A stored value as a number, or null. */
export function numberOf(value) {
  if (isBlank(value)) return null;
  const number = typeof value === 'number' ? value : Number(String(value).trim() || NaN);
  return Number.isFinite(number) ? number : null;
}
const finite = (value) => (Number.isFinite(value) ? value : null);

// ---------- numbers ----------
// Days in each unit, as R's difftime and the Gregorian mean year (365.25 days).
const DAYS = { seconds: 1 / 86400, minutes: 1 / 1440, hours: 1 / 24, days: 1, weeks: 7, months: 365.25 / 12, years: 365.25 };
export const TIME_UNITS = Object.keys(DAYS);

const EACH = {
  log10: (x, { add = 0 }) => (x + add > 0 ? Math.log10(x + add) : null),
  ln: (x, { add = 0 }) => (x + add > 0 ? Math.log(x + add) : null),
  log2: (x, { add = 0 }) => (x + add > 0 ? Math.log2(x + add) : null),
  sqrt: (x) => (x >= 0 ? Math.sqrt(x) : null),
  square: (x) => x * x,
  reciprocal: (x) => (x === 0 ? null : 1 / x),
  abs: Math.abs,
  timeUnit: (x, { from = 'days', to = 'years' }) => (x * DAYS[from]) / DAYS[to],
};
const WHOLE = {
  center: (x, core) => core.scale(x, { scale: false }).scaled.map(([value]) => value),
  standardize: (x, core) => (x.length > 1 && core.sd(x) > 0 ? core.scale(x).scaled.map(([value]) => value) : x.map(() => null)),
  divideSd: (x, core) => { const sd = x.length > 1 ? core.sd(x) : 0; return x.map((value) => (sd > 0 ? value / sd : null)); },
  range01: (x) => {
    const low = x.reduce((a, b) => Math.min(a, b), Infinity);
    const high = x.reduce((a, b) => Math.max(a, b), -Infinity);
    return x.map((value) => (high > low ? (value - low) / (high - low) : null));
  },
  rank: (x, core) => core.rank(x),
};
export const NUMBER_FUNCTIONS = ['log10', 'ln', 'log2', 'sqrt', 'square', 'reciprocal', 'abs', 'center', 'standardize', 'divideSd', 'range01', 'rank', 'timeUnit'];
/** Functions that read the whole column: their result changes when any value changes. */
export const WHOLE_COLUMN_FUNCTIONS = Object.keys(WHOLE);
export const LOG_FUNCTIONS = ['log10', 'ln', 'log2'];

function numbersResult(values) {
  const present = values.filter((value) => value !== null);
  return { values, type: present.length && present.every(Number.isInteger) ? 'integer' : 'number' };
}

function transformNumbers([source], params, { core }) {
  const x = source.values.map(numberOf);
  if (EACH[params.fn]) return numbersResult(x.map((value) => (value === null ? null : finite(EACH[params.fn](value, params)))));
  if (!WHOLE[params.fn]) throw new TypeError('Unknown function: ' + params.fn);
  const present = x.filter((value) => value !== null);
  const computed = present.length ? WHOLE[params.fn](present, core) : [];
  let next = 0;
  return numbersResult(x.map((value) => (value === null ? null : finite(computed[next++]))));
}

// ---------- groups from cut points ----------
/** params: { breaks (ascending), labels (one more than breaks), closed: 'left' | 'right' }. 'left': a value equal to a cut point is in the upper group. */
function cutNumbers([source], { breaks, labels, closed = 'left' }, { core }) {
  const x = source.values.map(numberOf);
  const present = x.filter((value) => value !== null);
  const place = present.length ? core.findInterval(present, breaks, { leftOpen: closed === 'right' }) : [];
  let next = 0;
  return { values: x.map((value) => (value === null ? null : labels[place[next++]])), type: 'text', role: 'ordinal', levels: labels.slice() };
}

export const CUT_METHODS = ['manual', 'width', 'count', 'median', 'sd'];
const decimalsOf = (value) => { const text = String(value); return text.includes('e') ? 6 : (text.split('.')[1] ?? '').length; };
/**
 * The shortest number that divides the values exactly as this one does: 42.6667 between 42 and 43 is 43 when a value equal
 * to the point goes up, 42 when it goes down. A point that would leave a group empty moves to the nearest value.
 */
function shortest(value, x, closed, low, high) {
  const lower = (point) => x.reduce((n, item) => n + ((closed === 'left' ? item < point : item <= point) ? 1 : 0), 0);
  if (closed === 'left' && value <= low) return x.reduce((next, item) => (item > low && item < next ? item : next), high);
  if (closed === 'right' && value >= high) return x.reduce((next, item) => (item < high && item > next ? item : next), low);
  const wanted = lower(value);
  for (let decimals = 0; decimals <= 10; decimals += 1) {
    const size = 10 ** decimals;
    const candidates = [value.toFixed(decimals), Math.ceil(value * size) / size, Math.floor(value * size) / size].map(Number);
    const found = candidates.find((candidate) => lower(candidate) === wanted);
    if (found !== undefined) return found;
  }
  return value;
}
/** Cut points for `groups` groups. Points of equal width and of the SD are rounded to one decimal more than the data. */
export function suggestBreaks(values, method, groups, core, closed = 'left') {
  const x = values.map(numberOf).filter((value) => value !== null);
  if (x.length < 2) return [];
  const low = x.reduce((a, b) => Math.min(a, b));
  const high = x.reduce((a, b) => Math.max(a, b));
  if (!(high > low)) return [];
  const decimals = Math.min(6, x.reduce((most, value) => Math.max(most, decimalsOf(value)), 0) + 1);
  const tidy = (value) => { const rounded = Number(value.toFixed(decimals)); return rounded > low && rounded < high ? rounded : Number(value.toPrecision(12)); };
  let breaks;
  if (method === 'width') breaks = Array.from({ length: groups - 1 }, (_, i) => tidy(low + ((high - low) * (i + 1)) / groups));
  else if (method === 'count') breaks = core.quantile(x, Array.from({ length: groups - 1 }, (_, i) => (i + 1) / groups)).map((value) => shortest(value, x, closed, low, high));
  else if (method === 'median') breaks = [shortest(core.quantile(x, 0.5), x, closed, low, high)];
  else if (method === 'sd') { const mean = core.mean(x); const sd = core.sd(x); breaks = [tidy(mean - sd), tidy(mean + sd)].filter((value) => value > low && value < high); }
  else return [];
  return [...new Set(breaks)].sort((a, b) => a - b);
}

// ---------- values replaced ----------
/** params: { map: { [old text]: new text, or null for missing }, others: 'keep' | 'missing' | 'value', otherValue, numeric } */
function recodeValues([source], { map, others = 'keep', otherValue = '', numeric = false }) {
  const { variable } = source;
  const recoded = (text) => (Object.hasOwn(map, text) ? map[text] : others === 'keep' ? text : others === 'missing' ? null : otherValue);
  const read = (text) => (text === null || text === '' ? null : numeric ? numberOf(text) : text);
  const values = source.values.map((value) => (isBlank(value) ? null : read(recoded(String(value)))));
  if (numeric) return numbersResult(values);
  // The order of the old categories, seen through the new names.
  const order = variable.levels?.length || variable.role === 'ordinal' ? orderedLevels(variable, source.values).map(recoded).filter((text) => text !== null && text !== '') : [];
  return { values, type: 'text', role: variable.role === 'ordinal' ? 'ordinal' : 'nominal', levels: [...new Set(order)] };
}

/** Values that differ only in spaces, width (full or half) or case: [[values, the most frequent first], …]. */
export function similarValues(counts) {
  const groups = new Map();
  for (const { value, count } of counts) {
    const key = value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ value, count });
  }
  return [...groups.values()].filter((group) => group.length > 1).map((group) => group.sort((a, b) => b.count - a.count).map(({ value }) => value));
}

// ---------- expression ----------
function calculate(sources, { expression }, { core, rows, variables, lenient }) {
  const { value } = compileRowExpression(expression, variables, { rows, core });
  const raw = rows.map((row) => {
    try { return value(row); } catch (error) {
      if (lenient && error.code === 'notNumeric') return null;
      throw error;
    }
  });
  const present = raw.filter((item) => item !== null);
  if (present.every((item) => typeof item === 'number')) return numbersResult(raw);
  return { values: raw.map((item) => (item === null ? null : typeof item === 'boolean' ? (item ? 'TRUE' : 'FALSE') : String(item))), type: 'text', role: 'nominal' };
}

// ---------- several columns, row by row ----------
/**
 * params: { stat: 'sum' | 'mean', reversed: [ids], low, high, need }. A reversed item is low + high - x. Rows with fewer
 * than `need` answers are missing; in the others the sum is the mean of the answers times the number of columns.
 */
function totalOfColumns(sources, { stat, reversed = [], low, high, need }, { core, rows }) {
  const columns = sources.map(({ variable, values }) => values.map(numberOf).map((value) => (value !== null && reversed.includes(variable.id) ? low + high - value : value)));
  return numbersResult(rows.map((_, index) => {
    const answers = columns.map((values) => values[index]).filter((value) => value !== null);
    if (!answers.length || answers.length < Math.min(need ?? columns.length, columns.length)) return null;
    if (stat === 'mean') return core.mean(answers);
    return answers.length === columns.length ? core.sum(answers) : core.mean(answers) * columns.length;
  }));
}

/** params: { separator, incomplete: 'missing' | 'join' }. The categories keep the order of those they are made of. */
function combineColumns(sources, { separator, incomplete = 'missing' }, { rows }) {
  const orders = sources.map(({ variable, values }) => new Map(orderedLevels(variable, values).map((level, place) => [level, place])));
  const levels = new Map();
  const values = rows.map((_, index) => {
    const parts = sources.map((source) => (isBlank(source.values[index]) ? null : String(source.values[index])));
    const present = parts.filter((part) => part !== null);
    if (!present.length || (incomplete === 'missing' && present.length < parts.length)) return null;
    const text = present.join(separator);
    if (!levels.has(text)) levels.set(text, parts.map((part, i) => (part === null ? Infinity : orders[i].get(part))));
    return text;
  });
  const inOrder = ([, a], [, b]) => { const at = a.findIndex((place, i) => place !== b[i]); return at < 0 ? 0 : a[at] < b[at] ? -1 : 1; };
  return { values, type: 'text', role: 'nominal', levels: [...levels].sort(inOrder).map(([text]) => text) };
}

// ---------- dates ----------
/**
 * params: { constant: null for the second source column, or a fixed date or time; formats: of the columns; unit; method; whole }.
 * What is left of a unit is cut off before the sign is turned and one is added, as in Reactive stat.
 */
function betweenDates([first, second], { constant = null, formats, unit, method, whole = true }, { rows }) {
  if (!DATE_METHODS.includes(method)) throw new TypeError('Unknown method: ' + method);
  const fixed = constant === null ? null : readDate(constant);
  const [subtract, plus] = method.split('+');
  return numbersResult(rows.map((_, index) => {
    const a = readDate(first.values[index], formats[0]);
    const b = constant === null ? readDate(second.values[index], formats[1]) : fixed;
    if (!a || !b || a.time !== b.time) return null;
    let value = timeBetween(b.ms, a.ms, unit);
    if (whole) value = Math.trunc(value);
    if (subtract === '2-1') value = -value;
    if (subtract === 'abs') value = Math.abs(value);
    return value + (plus ? 1 : 0);
  }));
}

/** params: { decimal: '.' | ',' } */
const numbersInText = ([source], { decimal }) => numbersResult(source.values.map((value) => (isBlank(value) ? null : finite(readNumber(value, decimal) ?? NaN))));

export const OPERATIONS = {
  number: transformNumbers, cut: cutNumbers, recode: recodeValues, parse: numbersInText,
  total: totalOfColumns, combine: combineColumns, dates: betweenDates, expression: calculate,
};
