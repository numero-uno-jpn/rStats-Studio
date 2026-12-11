import { resolveApiFunction } from '../data/rstats-api-catalogue.js';
import { loadRStatsArea } from './rstats-areas.js';
import { toAnalysisData } from './analysisData.js';

function tokenize(source) {
  const tokens = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) { i += 1; continue; }
    const start = i;
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      let value = '';
      let closed = false;
      while (i < source.length) {
        const current = source[i++];
        if (current === quote) { closed = true; break; }
        if (current === '\\') {
          if (i >= source.length) throw new SyntaxError('Unterminated escape at ' + start + '.');
          const escaped = source[i++];
          const escapes = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '\\': '\\', '"': '"', "'": "'" };
          value += Object.prototype.hasOwnProperty.call(escapes, escaped) ? escapes[escaped] : escaped;
        } else value += current;
      }
      if (!closed) throw new SyntaxError('Unterminated string at ' + start + '.');
      tokens.push({ type: 'string', value, start });
      continue;
    }
    const number = source.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) {
      tokens.push({ type: 'number', value: Number(number[0]), start });
      i += number[0].length;
      continue;
    }
    const identifier = source.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$.-]*/);
    if (identifier) {
      tokens.push({ type: 'identifier', value: identifier[0], start });
      i += identifier[0].length;
      continue;
    }
    if ('()[]{},:-'.includes(ch)) {
      tokens.push({ type: ch, value: ch, start });
      i += 1;
      continue;
    }
    throw new SyntaxError('Unexpected character "' + ch + '" at ' + i + '.');
  }
  tokens.push({ type: 'eof', value: '', start: source.length });
  return tokens;
}

export function parseApiExpression(source) {
  if (typeof source !== 'string' || !source.trim()) throw new SyntaxError('Enter an rStats.js expression.');
  const tokens = tokenize(source);
  let index = 0;
  const peek = () => tokens[index];
  const take = (type) => {
    const token = peek();
    if (type && token.type !== type) throw new SyntaxError('Expected "' + type + '" at ' + token.start + '.');
    index += 1;
    return token;
  };
  const parseValue = () => {
    const token = peek();
    if (token.type === 'string' || token.type === 'number') { take(); return { type: 'literal', value: token.value }; }
    if (token.type === '-') {
      take('-');
      const value = parseValue();
      if (value.type !== 'literal' || typeof value.value !== 'number') throw new SyntaxError('Unary minus is only supported for numeric literals at ' + token.start + '.');
      return { type: 'literal', value: -value.value };
    }
    if (token.type === '[') {
      take('[');
      const items = [];
      while (peek().type !== ']') {
        items.push(parseValue());
        if (peek().type !== ',') break;
        take(',');
        if (peek().type === ']') break;
      }
      take(']');
      return { type: 'array', items };
    }
    if (token.type === '{') {
      take('{');
      const entries = [];
      while (peek().type !== '}') {
        const key = peek();
        if (!['identifier', 'string'].includes(key.type)) throw new SyntaxError('Expected an object key at ' + key.start + '.');
        take();
        take(':');
        entries.push([String(key.value), parseValue()]);
        if (peek().type !== ',') break;
        take(',');
        if (peek().type === '}') break;
      }
      take('}');
      return { type: 'object', entries };
    }
    if (token.type === '(') {
      take('(');
      const value = parseValue();
      take(')');
      return value;
    }
    if (token.type === 'identifier') {
      take();
      const constants = { true: true, false: false, null: null, NULL: null, NaN: NaN, NA: null, Infinity: Infinity, TRUE: true, FALSE: false };
      if (Object.prototype.hasOwnProperty.call(constants, token.value)) return { type: 'literal', value: constants[token.value] };
      if (peek().type !== '(') return { type: 'identifier', name: token.value };
      take('(');
      const args = [];
      while (peek().type !== ')') {
        args.push(parseValue());
        if (peek().type !== ',') break;
        take(',');
        if (peek().type === ')') break;
      }
      take(')');
      return { type: 'call', name: token.value, args, start: token.start };
    }
    throw new SyntaxError('Expected a value at ' + token.start + '.');
  };
  const ast = parseValue();
  if (peek().type !== 'eof') throw new SyntaxError('Unexpected trailing input at ' + peek().start + '.');
  return ast;
}

export function parseApiCall(source) {
  const ast = parseApiExpression(source);
  if (ast.type !== 'call') throw new SyntaxError('The expression must be an rStats.js function call.');
  if (!resolveApiFunction(ast.name)) throw new ReferenceError('Unknown rStats.js function "' + ast.name + '".');
  return ast;
}

function createBindings(dataset, previousResult) {
  const data = toAnalysisData(dataset).data;
  const bindings = Object.create(null);
  dataset.variables.forEach((variable, index) => {
    const values = dataset.rows.map((row) => row[variable.name] ?? null);
    const safeName = 'v' + (index + 1);
    data[safeName] = values;
    Object.defineProperty(data, variable.name, { value: values, enumerable: true, writable: true, configurable: true });
    bindings[variable.name] = values;
    bindings[safeName] = values;
  });
  bindings.data = data;
  bindings.df = data;
  bindings.result = previousResult;
  bindings.previousResult = previousResult;
  return bindings;
}

async function evaluateNode(node, bindings) {
  if (node.type === 'literal') return node.value;
  if (node.type === 'identifier') {
    if (!Object.prototype.hasOwnProperty.call(bindings, node.name)) throw new ReferenceError('Unknown formula binding "' + node.name + '".');
    return bindings[node.name];
  }
  if (node.type === 'array') return Promise.all(node.items.map((item) => evaluateNode(item, bindings)));
  if (node.type === 'object') {
    const result = {};
    for (const [key, value] of node.entries) Object.defineProperty(result, key, { value: await evaluateNode(value, bindings), enumerable: true, writable: true, configurable: true });
    return result;
  }
  if (node.type === 'call') {
    if (node.name === 'column' || node.name === 'col') {
      const columnName = await evaluateNode(node.args[0], bindings);
      if (typeof columnName !== 'string' || !Object.prototype.hasOwnProperty.call(bindings, columnName)) throw new ReferenceError('Unknown dataset column in column(): ' + columnName);
      return bindings[columnName];
    }
    const resolved = resolveApiFunction(node.name);
    if (!resolved) throw new ReferenceError('Unknown rStats.js function "' + node.name + '".');
    const module = await loadRStatsArea(resolved.area);
    const fn = module[resolved.functionName];
    if (typeof fn !== 'function') throw new TypeError(node.name + ' is not a callable runtime export in /' + resolved.area + '.');
    const args = [];
    for (const arg of node.args) args.push(await evaluateNode(arg, bindings));
    return fn(...args);
  }
  throw new TypeError('Unsupported formula expression.');
}

export async function executeApiExpression(source, dataset, previousResult = null) {
  const ast = parseApiExpression(source);
  return evaluateNode(ast, createBindings(dataset, previousResult));
}

export async function executeApiFormula(source, dataset, previousResult = null) {
  const ast = parseApiCall(source);
  return evaluateNode(ast, createBindings(dataset, previousResult));
}

export function formulaHelpExamples(variableNames = []) {
  const [firstName = 'x', secondName = 'y'] = variableNames;
  const column = (name) => /^[A-Za-z_$][A-Za-z0-9_$.-]*$/.test(name) ? name : 'column(' + JSON.stringify(name) + ')';
  const term = (name) => /^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) ? name : String.fromCharCode(96) + name + String.fromCharCode(96);
  const first = column(firstName);
  const second = column(secondName);
  return [
    'mean(' + first + ')',
    'tTest(' + first + ', ' + second + ', { varEqual: false })',
    'lm(' + JSON.stringify(term(firstName) + ' ~ ' + term(secondName)) + ', data)',
    'pnorm(1.96, { lowerTail: true })',
  ];
}
