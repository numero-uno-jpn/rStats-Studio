// Row filter expressions with R / dplyr::filter syntax and semantics, evaluated row by row.
// No eval or new Function: a small tokenizer, a Pratt-style parser and a tree evaluator.
//
//   age >= 40 & group == "Treatment"
//   `年齢 (歳)` < 65 | severity == "High"
//   !is.na(weight) & score %in% c(1, 2, 3)
//
// Semantics (as dplyr::filter): comparisons with a missing value give NA, logic is three-valued
// (FALSE & NA is FALSE, TRUE | NA is TRUE), and a row is kept only when the condition is TRUE.
// Values are compared as numbers when both sides read as numbers, otherwise as text.

export class RowFilterError extends Error {
  constructor(code, position, detail = '') {
    super(code + (detail ? ': ' + detail : ''));
    this.code = code;
    this.position = position;
    this.detail = detail;
  }
}

const FUNCTIONS = new Set(['c', 'is.na']);
const CONSTANTS = { TRUE: true, FALSE: false, T: true, F: false, NA: null };

// ---------- tokenizer ----------
function tokenize(source) {
  const tokens = [];
  let i = 0;
  const push = (type, value, start) => tokens.push({ type, value, start });
  while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) { i++; continue; }
    const start = i;
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(source[i + 1] ?? ''))) {
      const match = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(source.slice(i));
      push('number', Number(match[0]), start);
      i += match[0].length;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let value = '';
      i++;
      while (i < source.length && source[i] !== ch) {
        if (source[i] === '\\' && i + 1 < source.length) { value += source[i + 1]; i += 2; continue; }
        value += source[i++];
      }
      if (i >= source.length) throw new RowFilterError('unterminatedString', start);
      i++;
      push('string', value, start);
      continue;
    }
    if (ch === '`') {
      const end = source.indexOf('`', i + 1);
      if (end < 0) throw new RowFilterError('unterminatedBacktick', start);
      push('name', source.slice(i + 1, end), start);
      i = end + 1;
      continue;
    }
    if (/[A-Za-z_À-￿]/.test(ch) || (ch === '.' && /[A-Za-z_]/.test(source[i + 1] ?? ''))) {
      const match = /^[A-Za-z_.À-￿][A-Za-z0-9_.À-￿]*/.exec(source.slice(i));
      push('word', match[0], start);
      i += match[0].length;
      continue;
    }
    if (source.startsWith('%in%', i)) { push('op', '%in%', start); i += 4; continue; }
    const two = source.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||'].includes(two)) { push('op', two, start); i += 2; continue; }
    if ('<>&|!+-*/(),'.includes(ch)) { push('op', ch, start); i++; continue; }
    throw new RowFilterError('unexpectedCharacter', start, ch);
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
};

/** Parse an expression. Returns { ast, columns, positions }: the referenced column names and where each first appears. */
export function parseRowFilter(expression) {
  const source = String(expression ?? '');
  if (!source.trim()) throw new RowFilterError('empty', 0);
  const tokens = tokenize(source);
  let index = 0;
  const peek = () => tokens[index];
  const next = () => tokens[index++];
  const columns = new Map(); // name -> position of its first use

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
        if (!FUNCTIONS.has(token.value)) throw new RowFilterError('unknownFunction', token.start, token.value);
        next();
        const args = [];
        if (!(peek().type === 'op' && peek().value === ')')) {
          do { args.push(parseExpression(0)); } while (peek().type === 'op' && peek().value === ',' && next());
        }
        expect(')');
        if (token.value === 'is.na' && args.length !== 1) throw new RowFilterError('wrongArgumentCount', token.start, 'is.na');
        return { type: 'call', name: token.value, args, start: token.start };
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
      return { type: 'unary', op: token.value, operand, start: token.start };
    }
    throw new RowFilterError(token.type === 'end' ? 'unexpectedEnd' : 'unexpectedToken', token.start, token.value);
  }
  // Precedence climbing; all binary operators are left-associative.
  function parseExpression(minPrecedence) {
    let left = parsePrimary();
    for (;;) {
      const token = peek();
      const precedence = token.type === 'op' ? BINARY[token.value] : undefined;
      if (precedence === undefined || precedence < minPrecedence) break;
      next();
      const right = parseExpression(precedence + 1);
      left = { type: 'binary', op: token.value, left, right, start: token.start };
      // Comparisons do not chain in R (a < b < c is an error).
      if (precedence === 4 && peek().type === 'op' && BINARY[peek().value] === 4) {
        throw new RowFilterError('chainedComparison', peek().start, peek().value);
      }
    }
    return left;
  }
  const ast = parseExpression(1);
  if (peek().type !== 'end') throw new RowFilterError('unexpectedToken', peek().start, peek().value);
  return { ast, columns: [...columns.keys()], positions: columns };
}

// ---------- evaluation ----------
const isNA = (value) => value === null || value === undefined || (typeof value === 'number' && Number.isNaN(value));
function asNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return undefined;
}
function compare(op, a, b) {
  if (isNA(a) || isNA(b)) return null;
  const x = asNumber(a);
  const y = asNumber(b);
  let order;
  if (x !== undefined && y !== undefined) order = x === y ? 0 : x < y ? -1 : 1;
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
  throw new RowFilterError('notLogical', node.start);
}
function valuesEqual(a, b) {
  if (isNA(a) || isNA(b)) return isNA(a) && isNA(b);
  return compare('==', a, b) === true;
}

function evaluate(node, row) {
  switch (node.type) {
    case 'literal': return node.value;
    case 'column': return row(node.name);
    case 'call': {
      if (node.name === 'is.na') return isNA(evaluate(node.args[0], row));
      return node.args.map((arg) => evaluate(arg, row));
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
  return y === 0 ? null : x / y;
}

/**
 * Compile an expression against the dataset variables. Throws RowFilterError for syntax
 * errors and unknown columns. `test(row)` returns true, false or null (NA).
 */
export function compileRowFilter(expression, variables) {
  const { ast, columns, positions } = parseRowFilter(expression);
  const byName = new Map(variables.map((variable) => [variable.name, variable]));
  for (const name of columns) {
    if (!byName.has(name)) throw new RowFilterError('unknownColumn', positions.get(name), name);
  }
  const numeric = new Set(variables.filter((variable) => ['number', 'integer'].includes(variable.type)).map((variable) => variable.name));
  const test = (row) => {
    const value = evaluate(ast, (name) => {
      const raw = row[name];
      if (isNA(raw) || raw === '') return null;
      if (numeric.has(name)) { const number = Number(raw); return Number.isFinite(number) ? number : null; }
      return raw;
    });
    if (Array.isArray(value)) throw new RowFilterError('vectorNotAllowed', 0);
    if (isNA(value)) return null;
    if (typeof value !== 'boolean') throw new RowFilterError('notLogical', 0);
    return value;
  };
  return { columns, test };
}

/** Keep the rows whose condition is TRUE. Returns { rows, excluded, columns }. */
export function applyRowFilter(rows, variables, expression) {
  const { columns, test } = compileRowFilter(expression, variables);
  const kept = rows.filter((row) => test(row) === true);
  return { rows: kept, excluded: rows.length - kept.length, columns };
}

/** Quote a column name for an expression: plain R names stay bare, others get backticks. */
export function quoteColumnName(name) {
  return /^[A-Za-z.][A-Za-z0-9._]*$/.test(name) && !/^\.\d/.test(name) && !(name in CONSTANTS) ? name : '`' + name.replace(/`/g, '') + '`';
}
