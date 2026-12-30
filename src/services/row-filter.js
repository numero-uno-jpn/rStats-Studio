// Row filter expressions with R / dplyr::filter syntax and semantics, evaluated row by row.
// No eval or new Function: a small tokenizer, a Pratt-style parser and a tree evaluator.
//
//   age >= 40 & group == "Treatment"
//   年齢 (歳) < 65 | severity == "High"
//   !is.na(weight) & score %in% c(1, 2, 3)
//   年齢＞＝４０ ＆ 群＝＝“治療”        (typed with a Japanese keyboard)
//
// A column name is written as it is, also with spaces and symbols: the text is compared with the names of the data, the
// longest first (see columnNames). `Backticks` still work, and settle what can be read in two ways.
//
// The same language computes new columns (compileRowExpression): arithmetic (with ^), comparisons, the functions
// below and, only there, mean(), sd(), median(), min(), max() and sum() of a whole column. These leave missing
// values out (as na.rm = TRUE in R).
//
// Semantics (as dplyr::filter): comparisons with a missing value give NA, logic is three-valued
// (FALSE & NA is FALSE, TRUE | NA is TRUE), and a row is kept only when the condition is TRUE.
// A number and a text that reads as one are compared as numbers. Two texts are equal only when they are the same text:
// the code "01" is not "1", and long IDs are not rounded. Their order is that of the numbers where both read as numbers.

export class RowFilterError extends Error {
  constructor(code, position, detail = '') {
    super(code + (detail ? ': ' + detail : ''));
    this.code = code;
    this.position = position;
    this.detail = detail;
  }
}

// Function name → allowed argument counts (null: any number, for c()).
const FUNCTIONS = new Map([
  ['c', null], ['is.na', [1]], ['log', [1]], ['log10', [1]], ['exp', [1]], ['sqrt', [1]], ['abs', [1]],
  ['round', [1, 2]], ['as.numeric', [1]], ['ifelse', [3]],
  ['log2', [1]], ['floor', [1]], ['ceiling', [1]], ['sin', [1]], ['cos', [1]], ['tan', [1]], ['asin', [1]], ['acos', [1]], ['atan', [1]],
  ['pmin', null], ['pmax', null],
]);
const MATH = {
  log: Math.log, log10: Math.log10, log2: Math.log2, exp: Math.exp, sqrt: Math.sqrt, abs: Math.abs, floor: Math.floor, ceiling: Math.ceil,
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, pmin: Math.min, pmax: Math.max,
};
/** Functions of a whole column: one number for all rows. */
export const COLUMN_FUNCTIONS = ['mean', 'sd', 'median', 'min', 'max', 'sum'];
/** Functions of the values of one row. */
export const ROW_FUNCTIONS = [...FUNCTIONS.keys()];
const CONSTANTS = { TRUE: true, FALSE: false, T: true, F: false, NA: null };

// ---------- column names ----------
// Signs of one character for the operators of two; they are no letters.
const SIGNS = { '≧': '>=', '≥': '>=', '≦': '<=', '≤': '<=', '≠': '!=' };
const WORD = /^(?![≧≥≦≤≠])[A-Za-z_.\u00C0-\uFFFF](?:(?![≧≥≦≤≠])[A-Za-z0-9_.\u00C0-\uFFFF])*/;
const isWordCharacter = (ch) => ch !== undefined && !SIGNS[ch] && /[A-Za-z0-9_.\u00C0-\uFFFF]/.test(ch);
// What a Japanese keyboard types counts as the ordinary characters: full-width letters, digits and signs, curly quotes,
// "、", "×", "÷" and the minus sign. The length stays the same.
const TYPED = { '\u3000': ' ', '“': '"', '”': '"', '„': '"', '‘': "'", '’': "'", '、': ',', '×': '*', '÷': '/', '−': '-' };
const fold = (text) => text.replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0)).replace(/[\u3000“”„‘’、×÷−]/g, (ch) => TYPED[ch]);

/**
 * The names an expression can hold as they are, the longest first. A name that already reads as a calculation or a value
 * ("A-B" beside the columns A and B, "1", "TRUE") is left to that reading, so expressions keep the meaning they had
 * before names were read this way. Those that read other columns are given with `calculation: true`.
 *
 * A column has two names: `name`, which the data use, and `label`, the one of the file ("年齢 (歳)" for "年齢..歳."), which
 * most of the app shows. Both are read; a label only where it is not the name or the label of another column.
 */
function columnNames(variables) {
  const known = new Map(variables.map(({ name }) => [name, name]));
  const labels = variables.map(({ label }) => label);
  for (const { name, label } of variables) {
    if (label && !known.has(label) && labels.indexOf(label) === labels.lastIndexOf(label)) known.set(label, name);
  }
  return [...known].flatMap(([name, column]) => {
    if (!/[\p{L}\p{N}]/u.test(name)) return [];
    let plain = null;
    try { plain = parseRowFilter(name, { columnFunctions: true }); } catch { /* only a name */ }
    const reads = plain && plain.ast.type !== 'column' && plain.columns.every((column) => known.has(column));
    // T and F are only short names for TRUE and FALSE: a column of that name comes first, as in R.
    if (reads && !plain.columns.length && !['T', 'F'].includes(name)) return [];
    return [{ name, column, folded: fold(name), calculation: Boolean(reads && plain.columns.length) }];
  }).sort((a, b) => b.name.length - a.name.length);
}
function nameAt(source, folded, start, names) {
  const found = names.filter((item) => folded.startsWith(item.folded, start)
    && !(isWordCharacter(item.folded.at(-1)) && isWordCharacter(folded[start + item.name.length])));
  const longest = found.filter((item) => item.name.length === found[0].name.length);
  const item = longest.find(({ name }) => source.startsWith(name, start)) ?? longest[0];
  // log(x) is the function, also beside a column "log".
  const isCall = item && (FUNCTIONS.has(item.name) || COLUMN_FUNCTIONS.includes(item.name)) && /^\s*\(/.test(source.slice(start + item.name.length));
  return isCall ? undefined : item;
}

// ---------- tokenizer ----------
function tokenize(source, names = [], { tokens = [], calculations = new Set() } = {}) {
  const folded = fold(source); // read here; the texts in quotes and the names are taken from the source
  const readable = names.filter((item) => !item.calculation);
  let i = 0;
  const push = (type, value, start, end) => tokens.push({ type, value, start, end });
  while (i < source.length) {
    const ch = folded[i];
    if (/\s/.test(ch)) { i++; continue; }
    const start = i;
    if (names.length && ch !== '"' && ch !== "'" && ch !== '`') {
      const longest = nameAt(source, folded, i, names);
      if (longest?.calculation) calculations.add(longest.name);
      const item = nameAt(source, folded, i, readable);
      if (item) { i += item.name.length; push('name', item.column, start, i); continue; }
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(folded[i + 1] ?? ''))) {
      const match = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(folded.slice(i));
      // A whole number too long to be exact (an ID of 17 digits) keeps its digits, as a text.
      push('number', /^\d+$/.test(match[0]) && !Number.isSafeInteger(Number(match[0])) ? match[0] : Number(match[0]), start);
      i += match[0].length;
      continue;
    }
    if (ch === '"' || ch === "'") {
      // An ordinary quote ends at the next ordinary one, so a text may hold “ and ”; a typed one ends at any of its kind.
      const text = source[i] === ch && source.includes(ch, i + 1) ? source : folded;
      let value = '';
      i++;
      while (i < source.length && text[i] !== ch) {
        if (source[i] === '\\' && i + 1 < source.length) { value += source[i + 1]; i += 2; continue; }
        value += source[i++];
      }
      if (i >= source.length) throw new RowFilterError('unterminatedString', start);
      i++;
      push('string', value, start);
      continue;
    }
    if (ch === '`') {
      const end = folded.indexOf('`', i + 1);
      if (end < 0) throw new RowFilterError('unterminatedBacktick', start);
      const quoted = source.slice(i + 1, end);
      push('name', names.find((item) => item.name === quoted)?.column ?? quoted, start, end + 1);
      i = end + 1;
      continue;
    }
    const word = ch === '.' && !/[A-Za-z_]/.test(folded[i + 1] ?? '') ? null : WORD.exec(folded.slice(i))?.[0];
    if (word) {
      const known = FUNCTIONS.has(word) || COLUMN_FUNCTIONS.includes(word) || Object.hasOwn(CONSTANTS, word);
      i += word.length;
      push('word', known ? word : source.slice(start, i), start, i);
      continue;
    }
    if (folded.startsWith('%in%', i)) { push('op', '%in%', start); i += 4; continue; }
    if (SIGNS[ch]) { push('op', SIGNS[ch], start); i++; continue; }
    const two = folded.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||'].includes(two)) { push('op', two, start); i += 2; continue; }
    if ('<>&|!+-*/^(),'.includes(ch)) { push('op', ch, start); i++; continue; }
    throw new RowFilterError('unexpectedCharacter', start, source[i]);
  }
  tokens.push({ type: 'end', value: '', start: source.length });
  return tokens;
}

// ---------- parser ----------
const BINARY = {
  '|': 1, '||': 1,
  '&': 2, '&&': 2,
  '==': 4, '!=': 4, '<': 4, '<=': 4, '>': 4, '>=': 4,
  '%in%': 5,
  '+': 6, '-': 6,
  '*': 7, '/': 7,
  '^': 9, // above the unary minus (8), as in R: -2^2 is -4
};

// Reading and calculating go into an expression part by part: one with more parts inside each other than this (parentheses,
// or conditions joined in a row) would run out of the stack in the middle of it.
export const MAX_DEPTH = 1000;

/** Parse an expression; `variables` are the columns of the data. Returns { ast, columns, positions }: the referenced column names and where each first appears. */
export function parseRowFilter(expression, { columnFunctions = false, variables = [] } = {}) {
  const source = String(expression ?? '');
  if (!source.trim()) throw new RowFilterError('empty', 0);
  const tokens = tokenize(source, columnNames(variables));
  let index = 0;
  const peek = () => tokens[index];
  const next = () => tokens[index++];
  const columns = new Map(); // name -> position of its first use
  const depths = new WeakMap(); // node -> how many are inside each other in it
  const within = (depth, token) => { if (depth > MAX_DEPTH) throw new RowFilterError('tooLong', token.start); return depth; };
  function holding(node, parts, token) {
    let depth = 0;
    for (const part of parts) depth = Math.max(depth, depths.get(part) ?? 0);
    depths.set(node, within(depth + 1, token));
    return node;
  }
  let open = 0;

  function expect(value) {
    const token = peek();
    if (token.type !== 'op' || token.value !== value) {
      throw new RowFilterError(value === ')' ? 'expectedClosingParenthesis' : 'unexpectedToken', token.start, token.value);
    }
    return next();
  }
  function parsePrimary() {
    const token = next();
    if (token.type === 'number') return { type: 'literal', value: token.value, start: token.start };
    if (token.type === 'string') return { type: 'literal', value: token.value, start: token.start };
    if (token.type === 'name') { if (!columns.has(token.value)) columns.set(token.value, token.start); return { type: 'column', name: token.value, start: token.start }; }
    if (token.type === 'word') {
      if (peek().type === 'op' && peek().value === '(') {
        const ofColumn = columnFunctions && COLUMN_FUNCTIONS.includes(token.value);
        if (!ofColumn && !FUNCTIONS.has(token.value)) throw new RowFilterError('unknownFunction', token.start, token.value);
        next();
        const args = [];
        if (!(peek().type === 'op' && peek().value === ')')) {
          do { args.push(parseExpression(0)); } while (peek().type === 'op' && peek().value === ',' && next());
        }
        expect(')');
        const arity = ofColumn ? [1] : FUNCTIONS.get(token.value);
        if ((arity && !arity.includes(args.length)) || (['pmin', 'pmax'].includes(token.value) && !args.length)) throw new RowFilterError('wrongArgumentCount', token.start, token.value);
        return holding({ type: ofColumn ? 'column-call' : 'call', name: token.value, args, start: token.start }, args, token);
      }
      if (Object.prototype.hasOwnProperty.call(CONSTANTS, token.value)) return { type: 'literal', value: CONSTANTS[token.value], start: token.start };
      if (!columns.has(token.value)) columns.set(token.value, token.start);
      return { type: 'column', name: token.value, start: token.start };
    }
    if (token.type === 'op' && token.value === '(') {
      const inner = parseExpression(0);
      expect(')');
      return inner;
    }
    if (token.type === 'op' && (token.value === '!' || token.value === '-')) {
      // Unary operators bind tighter than comparison but looser than arithmetic in R for '!';
      // here '!' takes a whole comparison (as R) and '-' a single operand.
      const operand = token.value === '!' ? parseExpression(3) : parseExpression(8);
      return holding({ type: 'unary', op: token.value, operand, start: token.start }, [operand], token);
    }
    throw new RowFilterError(token.type === 'end' ? 'unexpectedEnd' : 'unexpectedToken', token.start, token.value);
  }
  // Precedence climbing; all binary operators but ^ are left-associative.
  function parseExpression(minPrecedence) {
    open = within(open + 1, peek());
    let left = parsePrimary();
    for (;;) {
      const token = peek();
      const precedence = token.type === 'op' ? BINARY[token.value] : undefined;
      if (precedence === undefined || precedence < minPrecedence) break;
      next();
      const right = parseExpression(token.value === '^' ? precedence : precedence + 1);
      left = holding({ type: 'binary', op: token.value, left, right, start: token.start }, [left, right], token);
      // Comparisons do not chain in R (a < b < c is an error).
      if (precedence === 4 && peek().type === 'op' && BINARY[peek().value] === 4) {
        throw new RowFilterError('chainedComparison', peek().start, peek().value);
      }
    }
    open -= 1;
    return left;
  }
  const ast = parseExpression(1);
  if (peek().type !== 'end') throw new RowFilterError('unexpectedToken', peek().start, peek().value);
  return { ast, columns: [...columns.keys()], positions: columns };
}

// ---------- evaluation ----------
const isNA = (value) => value === null || value === undefined || (typeof value === 'number' && Number.isNaN(value));
// Decimal numbers only: Number() would also read "0x64".
const DECIMAL = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
function asNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string' && DECIMAL.test(value.trim()) && Number.isFinite(Number(value))) return Number(value);
  return undefined;
}
/** As R's round(): the nearer of the two neighbours with that many decimals, the even one when both are as near. */
function rounded(value, digits = 0) {
  const places = Math.round(digits);
  // More decimals than the number has: it stays as it is, as in R.
  if (value === 0 || places > 15 - Math.floor(Math.log10(Math.abs(value)))) return value;
  const power = 10 ** Math.abs(places);
  const scaled = places < 0 ? value / power : value * power;
  const back = (whole) => (places < 0 ? whole * power : whole / power);
  const [low, high] = [back(Math.floor(scaled)), back(Math.ceil(scaled))];
  if (value - low === high - value) return Math.floor(scaled) % 2 === 0 ? low : high;
  return value - low < high - value ? low : high;
}
// Files and calculated columns hold TRUE and FALSE as text.
const LOGICAL_TEXT = new Map([['TRUE', true], ['true', true], ['T', true], ['FALSE', false], ['false', false], ['F', false]]);
const logicalText = (value) => (typeof value === 'string' ? LOGICAL_TEXT.get(value.trim()) : undefined);
// Whole numbers of more digits than a number holds (identifiers) are equal as numbers when they are not: told apart by their digits.
const whole = (value) => (Number.isSafeInteger(value) || (typeof value === 'string' && /^[+-]?[0-9]+$/.test(value.trim())) ? BigInt(String(value).trim().replace('+', '')) : null);
function orderOfEqual(a, b, number) {
  if (Math.abs(number) <= Number.MAX_SAFE_INTEGER) return 0;
  const [x, y] = [whole(a), whole(b)];
  return x === null || y === null || x === y ? 0 : x < y ? -1 : 1;
}
function compare(op, a, b) {
  if (isNA(a) || isNA(b)) return null;
  if (typeof a === 'boolean') b = logicalText(b) ?? b;
  if (typeof b === 'boolean') a = logicalText(a) ?? a;
  if (typeof a === 'string' && typeof b === 'string' && ['==', '!='].includes(op)) return (a === b) === (op === '==');
  const x = asNumber(a);
  const y = asNumber(b);
  let order;
  if (x !== undefined && y !== undefined) order = x === y ? orderOfEqual(a, b, x) : x < y ? -1 : 1;
  else {
    const s = String(a);
    const t = String(b);
    order = s === t ? 0 : s < t ? -1 : 1;
  }
  switch (op) {
    case '==': return order === 0;
    case '!=': return order !== 0;
    case '<': return order < 0;
    case '<=': return order <= 0;
    case '>': return order > 0;
    default: return order >= 0;
  }
}
function asLogical(value, node) {
  if (isNA(value)) return null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  const logical = logicalText(value);
  if (logical !== undefined) return logical;
  throw new RowFilterError('notLogical', node.start);
}
function valuesEqual(a, b) {
  if (isNA(a) || isNA(b)) return isNA(a) && isNA(b);
  return compare('==', a, b) === true;
}

function evaluate(node, row) {
  switch (node.type) {
    case 'column-call': return node.value();
    case 'literal': return node.value;
    case 'column': return row(node.name);
    case 'call': {
      if (node.name === 'is.na') return isNA(evaluate(node.args[0], row));
      if (node.name === 'c') return node.args.map((arg) => evaluate(arg, row));
      if (node.name === 'ifelse') {
        const test = asLogical(evaluate(node.args[0], row), node.args[0]);
        if (test === null) return null;
        return evaluate(node.args[test ? 1 : 2], row);
      }
      const values = node.args.map((arg) => evaluate(arg, row));
      if (values.some(isNA)) return null;
      const numbers = values.map((value) => asNumber(value));
      if (numbers.some((number) => number === undefined)) {
        if (node.name === 'as.numeric') return null;
        throw new RowFilterError('notNumeric', node.start);
      }
      if (node.name === 'as.numeric') return numbers[0];
      if (node.name === 'round') return rounded(...numbers);
      const result = MATH[node.name](...numbers);
      return Number.isFinite(result) ? result : null;
    }
    case 'unary': {
      const value = evaluate(node.operand, row);
      if (node.op === '!') { const logical = asLogical(value, node); return logical === null ? null : !logical; }
      if (isNA(value)) return null;
      const number = asNumber(value);
      if (number === undefined) throw new RowFilterError('notNumeric', node.start);
      return -number;
    }
    default: break;
  }
  const { op } = node;
  if (op === '&' || op === '&&') {
    const left = asLogical(evaluate(node.left, row), node.left);
    if (left === false) return false;
    const right = asLogical(evaluate(node.right, row), node.right);
    if (right === false) return false;
    return left === null || right === null ? null : true;
  }
  if (op === '|' || op === '||') {
    const left = asLogical(evaluate(node.left, row), node.left);
    if (left === true) return true;
    const right = asLogical(evaluate(node.right, row), node.right);
    if (right === true) return true;
    return left === null || right === null ? null : false;
  }
  const left = evaluate(node.left, row);
  const right = evaluate(node.right, row);
  if (op === '%in%') {
    if (Array.isArray(left)) throw new RowFilterError('vectorNotAllowed', node.start);
    const set = Array.isArray(right) ? right : [right];
    return set.some((candidate) => valuesEqual(left, candidate));
  }
  if (Array.isArray(left) || Array.isArray(right)) throw new RowFilterError('vectorNotAllowed', node.start);
  if (['==', '!=', '<', '<=', '>', '>='].includes(op)) return compare(op, left, right);
  if (isNA(left) || isNA(right)) return null;
  const x = asNumber(left);
  const y = asNumber(right);
  if (x === undefined || y === undefined) throw new RowFilterError('notNumeric', node.start);
  if (op === '+') return x + y;
  if (op === '-') return x - y;
  if (op === '*') return x * y;
  if (op === '^') { const power = x ** y; return Number.isFinite(power) ? power : null; }
  return y === 0 ? null : x / y;
}

/**
 * Compile an expression against the dataset variables. Throws RowFilterError for syntax
 * errors and unknown columns. `test(row)` returns true, false or null (NA).
 */
export function compileRowFilter(expression, variables) {
  const { columns, value: evaluateRow } = compileRowExpression(expression, variables);
  const test = (row) => {
    let value = evaluateRow(row);
    if (isNA(value)) return null;
    value = logicalText(value) ?? value;
    if (typeof value !== 'boolean') throw new RowFilterError('notLogical', 0);
    return value;
  };
  return { columns, test };
}

// mean(x), sd(x), …: computed once, when first needed, from the values of all rows (missing ones left out).
function prepareColumnCalls(node, rows, cell, core) {
  if (!node || typeof node !== 'object') return;
  for (const child of [node.left, node.right, node.operand, ...(node.args ?? [])]) prepareColumnCalls(child, rows, cell, core);
  if (node.type !== 'column-call') return;
  let known;
  node.value = () => {
    if (known !== undefined) return known;
    const numbers = [];
    for (const row of rows) {
      const item = evaluate(node.args[0], cell(row));
      if (Array.isArray(item)) throw new RowFilterError('vectorNotAllowed', node.start);
      if (isNA(item)) continue;
      const number = asNumber(item);
      if (number === undefined) throw new RowFilterError('notNumeric', node.start);
      numbers.push(number);
    }
    const result = numbers.length ? core[node.name]?.(numbers) ?? COLUMN_ARITHMETIC[node.name](numbers) : null;
    known = Number.isFinite(result) ? result : null;
    return known;
  };
}
const COLUMN_ARITHMETIC = {
  min: (values) => values.reduce((a, b) => Math.min(a, b)),
  max: (values) => values.reduce((a, b) => Math.max(a, b)),
  sum: (values) => values.reduce((a, b) => a + b, 0),
};

/**
 * Compile an expression that gives one value per row (a number, TRUE/FALSE, text or null for
 * NA), e.g. for a computed column: `weight / (height * height)`, `ifelse(age >= 65, "65+", "<65")`.
 */
export function compileRowExpression(expression, variables, { rows = null, core = null } = {}) {
  const { ast, columns, positions } = parseRowFilter(expression, { columnFunctions: Boolean(rows && core), variables });
  const byName = new Map(variables.map((variable) => [variable.name, variable]));
  for (const name of columns) {
    if (!byName.has(name)) throw new RowFilterError('unknownColumn', positions.get(name), name);
  }
  const numeric = new Set(variables.filter((variable) => ['number', 'integer'].includes(variable.type)).map((variable) => variable.name));
  const cell = (row) => (name) => {
    const raw = row[name];
    if (isNA(raw) || raw === '') return null;
    if (numeric.has(name)) { const number = Number(raw); return Number.isFinite(number) ? number : null; }
    return raw;
  };
  prepareColumnCalls(ast, rows, cell, core);
  const value = (row) => {
    const result = evaluate(ast, cell(row));
    if (Array.isArray(result)) throw new RowFilterError('vectorNotAllowed', 0);
    return isNA(result) ? null : result;
  };
  return { columns, value };
}

/** Keep the rows whose condition is TRUE. Returns { rows, excluded, columns }. */
export function applyRowFilter(rows, variables, expression) {
  const { columns, test } = compileRowFilter(expression, variables);
  const kept = rows.filter((row) => test(row) === true);
  return { rows: kept, excluded: rows.length - kept.length, columns };
}

/**
 * The parts of an expression read as columns, also while it is being written: { columns: [{ start, end, name }],
 * calculations }. `calculations` are column names in it that were read as calculations ("A-B" beside A and B).
 */
export function readColumns(expression, variables) {
  const known = variables.map((variable) => variable.name);
  const tokens = [];
  const calculations = new Set();
  try { tokenize(String(expression ?? ''), columnNames(variables), { tokens, calculations }); } catch (error) { if (!(error instanceof RowFilterError)) throw error; }
  const columns = tokens.filter(({ type, value }, index) => {
    if (!known.includes(value)) return false;
    if (type === 'name') return true;
    const next = tokens[index + 1];
    return type === 'word' && !Object.hasOwn(CONSTANTS, value) && !(next?.type === 'op' && next.value === '(');
  }).map(({ start, end, value }) => ({ start, end, name: value }));
  return { columns, calculations: [...calculations] };
}

/** A value as it is put into an expression, read back as it is. */
export function quoteText(text) {
  if (!/["\\]/.test(text)) return `"${text}"`;
  return /['\\]/.test(text) ? `"${text.replace(/["\\]/g, '\\$&')}"` : `'${text}'`;
}
/**
 * A column name as it is put into an expression: names of more than one word get backticks. columnText() does without
 * them where the columns of the data are known.
 */
export function quoteColumnName(name) {
  const bare = WORD.exec(fold(name))?.[0].length === name.length && !(name[0] === '.' && Number(name[1]) >= 0) && !Object.hasOwn(CONSTANTS, name);
  return bare ? name : '`' + name.replace(/`/g, '') + '`';
}
/** The text that is read as this column of the data: the name shown in the app, as it is, wherever possible. */
export function columnText(variable, variables) {
  return [variable.label, variable.name].find((text) => text && readsAs(text, variable, variables)) ?? quoteColumnName(variable.name);
}
function readsAs(text, variable, variables) {
  const { columns } = readColumns(text, variables);
  return columns.length === 1 && columns[0].name === variable.name && columns[0].start === 0 && columns[0].end === text.length;
}
/**
 * The expression for the columns as they are named after a change (`before`, `after`: the variables, matched by id): each
 * column in it that would be read as another one, or not at all, gets its text of now. Columns that are gone stay, in
 * backticks where their name is part of another one: without A, "A-B" would be read as a column of that name.
 */
export function followNames(expression, before, after) {
  const { columns } = readColumns(expression, before);
  // T and F, short for TRUE and FALSE, stay that when a column of the name comes.
  const tokens = [];
  try { tokenize(expression, columnNames(before), { tokens }); } catch (error) { if (!(error instanceof RowFilterError)) throw error; }
  const constants = tokens.filter(({ type, value }) => type === 'word' && ['T', 'F'].includes(value) && readColumns(value, after).columns.length)
    .map((token) => ({ ...token, text: token.value === 'T' ? 'TRUE' : 'FALSE' }));
  return [...columns, ...constants].sort((a, b) => a.start - b.start).reduceRight((result, { start, end, name, text }) => {
    if (text) return result.slice(0, start) + text + result.slice(end);
    const old = before.find((item) => item.name === name);
    const now = after.find(({ id }) => id === old.id);
    const written = expression.slice(start, end);
    if (!now && written[0] !== '`' && Object.hasOwn(CONSTANTS, written)) return result.slice(0, start) + '`' + old.name + '`' + result.slice(end);
    if (!now && written[0] !== '`' && after.some((item) => [item.name, item.label].some((other) => other && fold(other).includes(fold(written))))) return result.slice(0, start) + '`' + old.name + '`' + result.slice(end);
    if (!now || (now.name === old.name && readsAs(expression.slice(start, end), now, after))) return result;
    return result.slice(0, start) + columnText(now, after) + result.slice(end);
  }, expression);
}

/** The expression with a column's name replaced (its place in texts and in function names is left alone). */
export function renameInExpression(expression, oldName, newName, variables = [{ name: oldName }]) {
  const renamed = { name: newName };
  const text = columnText(renamed, variables.map((variable) => (variable.name === oldName ? renamed : variable)));
  return readColumns(expression, variables).columns.filter(({ name }) => name === oldName)
    .reduceRight((result, { start, end }) => result.slice(0, start) + text + result.slice(end), expression);
}

/** A condition to show as an example, with columns of these data: a number at least the median, and one of the few words. */
export function rowFilterExample({ variables, rows }) {
  const usable = variables.filter(({ role, excluded }) => role !== 'id' && !excluded);
  const values = ({ name }) => rows.slice(0, 1000).map((row) => row[name]).filter((value) => value !== null && value !== undefined && value !== '');
  const parts = [];
  const number = usable.find((variable) => variable.role === 'continuous' && values(variable).some(Number.isFinite));
  if (number) {
    const sorted = values(number).filter(Number.isFinite).sort((a, b) => a - b);
    parts.push(`${columnText(number, variables)} >= ${sorted[Math.floor(sorted.length / 2)]}`);
  }
  const word = usable.find((variable) => ['text', 'factor'].includes(variable.type) && values(variable).length && new Set(values(variable)).size <= 10);
  if (word) parts.push(`${columnText(word, variables)} == ${quoteText(String(values(word)[0]))}`);
  return parts.join(' & ') || 'age >= 40 & group == "Treatment"';
}
