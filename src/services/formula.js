import { resolveApiFunction } from '../data/rstats-api-catalogue.js';
import { loadRStatsArea } from './rstats-areas.js';
import { toAnalysisData } from './analysisData.js';

const operatorPrecedence = {
  '||':1, '&&':2, '==':3, '===':3, '!=':3, '!==':3,
  '<':4, '<=':4, '>':4, '>=':4,
  '+':5, '-':5, '*':6, '/':6, '%':6, '^':7, '**':7,
};
const safeMathFunctions = {
  abs:Math.abs, 'Math.abs':Math.abs, acos:Math.acos, 'Math.acos':Math.acos,
  asin:Math.asin, 'Math.asin':Math.asin, atan:Math.atan, 'Math.atan':Math.atan,
  atan2:Math.atan2, 'Math.atan2':Math.atan2, ceil:Math.ceil, 'Math.ceil':Math.ceil,
  cos:Math.cos, 'Math.cos':Math.cos, exp:Math.exp, 'Math.exp':Math.exp,
  floor:Math.floor, 'Math.floor':Math.floor, log:Math.log, 'Math.log':Math.log,
  log10:Math.log10, 'Math.log10':Math.log10, log1p:Math.log1p, 'Math.log1p':Math.log1p,
  max:Math.max, 'Math.max':Math.max, min:Math.min, 'Math.min':Math.min,
  pow:Math.pow, 'Math.pow':Math.pow, round:Math.round, 'Math.round':Math.round,
  sin:Math.sin, 'Math.sin':Math.sin, sqrt:Math.sqrt, 'Math.sqrt':Math.sqrt,
  tan:Math.tan, 'Math.tan':Math.tan, trunc:Math.trunc, 'Math.trunc':Math.trunc,
  hypot:Math.hypot, 'Math.hypot':Math.hypot,
  length:(value) => value == null ? 0 : value.length ?? Object.keys(value).length,
};
function getSafeMathFunction(name) {
  return Object.prototype.hasOwnProperty.call(safeMathFunctions, name) ? safeMathFunctions[name] : undefined;
}

function tokenize(source) {
  const tokens = [];
  const operators = ['===','!==','=>','**','>=','<=','==','!=','&&','||'];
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
          const escapes = { n:'\n', r:'\r', t:'\t', b:'\b', f:'\f', '\\':'\\', '"':'"', "'":"'" };
          value += Object.prototype.hasOwnProperty.call(escapes, escaped) ? escapes[escaped] : escaped;
        } else value += current;
      }
      if (!closed) throw new SyntaxError('Unterminated string at ' + start + '.');
      tokens.push({ type:'string', value, start });
      continue;
    }
    const number = source.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) {
      tokens.push({ type:'number', value:Number(number[0]), start });
      i += number[0].length;
      continue;
    }
    const identifier = source.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$.]*/);
    if (identifier) {
      tokens.push({ type:'identifier', value:identifier[0], start });
      i += identifier[0].length;
      continue;
    }
    const operator = operators.find((item) => source.startsWith(item, i));
    if (operator) {
      tokens.push({ type:'operator', value:operator, start });
      i += operator.length;
      continue;
    }
    if ('+-*/%^!<>'.includes(ch)) {
      tokens.push({ type:'operator', value:ch, start });
      i += 1;
      continue;
    }
    if ('()[]{},:'.includes(ch)) {
      tokens.push({ type:ch, value:ch, start });
      i += 1;
      continue;
    }
    throw new SyntaxError('Unexpected character "' + ch + '" at ' + i + '.');
  }
  tokens.push({ type:'eof', value:'', start:source.length });
  return tokens;
}

export function parseApiExpression(source) {
  if (typeof source !== 'string' || !source.trim()) throw new SyntaxError('Enter an rStats.js expression.');
  const tokens = tokenize(source);
  let index = 0;
  const peek = () => tokens[index];
  const take = (type, value) => {
    const token = peek();
    if (type && token.type !== type) throw new SyntaxError('Expected "' + type + '" at ' + token.start + '.');
    if (value && token.value !== value) throw new SyntaxError('Expected "' + value + '" at ' + token.start + '.');
    index += 1;
    return token;
  };
  const isArrowParameterList = () => {
    let cursor = index + 1;
    const params = [];
    if (tokens[cursor]?.type === ')') cursor += 1;
    else {
      if (tokens[cursor]?.type !== 'identifier') return false;
      params.push(tokens[cursor++].value);
      while (tokens[cursor]?.type === ',') {
        cursor += 1;
        if (tokens[cursor]?.type !== 'identifier') return false;
        params.push(tokens[cursor++].value);
      }
      if (tokens[cursor]?.type !== ')') return false;
      cursor += 1;
    }
    return tokens[cursor]?.type === 'operator' && tokens[cursor]?.value === '=>';
  };
  const parsePrimary = () => {
    const token = peek();
    if (token.type === 'string' || token.type === 'number') {
      take();
      return { type:'literal', value:token.value };
    }
    if (token.type === 'identifier') {
      // The formula language is intentionally not JavaScript. Block ambient runtime globals
      // before parsing so they can never become callable names or callback bindings.
      if (['globalThis', 'window', 'document', 'process', 'require', 'module', 'exports', 'eval', 'Function', 'AsyncFunction', 'GeneratorFunction', 'new', 'import'].includes(token.value)) {
        throw new SyntaxError('Unexpected identifier: ambient JavaScript globals and constructors are not available in formulas.');
      }
      take();
      if (peek().type === 'operator' && peek().value === '=>') {
        take('operator','=>');
        return { type:'lambda', parameters:[token.value], body:parseExpression(0), start:token.start };
      }
      const constants = { true:true, false:false, null:null, NULL:null, undefined:undefined, NaN:NaN, NA:null, Infinity:Infinity, TRUE:true, FALSE:false };
      if (Object.prototype.hasOwnProperty.call(constants, token.value)) return { type:'literal', value:constants[token.value] };
      if (peek().type !== '(') return { type:'identifier', name:token.value };
      take('(');
      const args = [];
      while (peek().type !== ')') {
        args.push(parseExpression(0));
        if (peek().type !== ',') break;
        take(',');
        if (peek().type === ')') break;
      }
      take(')');
      return { type:'call', name:token.value, args, start:token.start };
    }
    if (token.type === '(') {
      if (isArrowParameterList()) {
        take('(');
        const parameters = [];
        while (peek().type !== ')') {
          parameters.push(take('identifier').value);
          if (peek().type !== ',') break;
          take(',');
        }
        take(')');
        take('operator','=>');
        return { type:'lambda', parameters, body:parseExpression(0), start:token.start };
      }
      take('(');
      const value = parseExpression(0);
      take(')');
      return value;
    }
    if (token.type === '[') {
      take('[');
      const items = [];
      while (peek().type !== ']') {
        items.push(parseExpression(0));
        if (peek().type !== ',') break;
        take(',');
        if (peek().type === ']') break;
      }
      take(']');
      return { type:'array', items };
    }
    if (token.type === '{') {
      take('{');
      const entries = [];
      while (peek().type !== '}') {
        const key = peek();
        if (!['identifier','string'].includes(key.type)) throw new SyntaxError('Expected an object key at ' + key.start + '.');
        take();
        take(':');
        entries.push([String(key.value), parseExpression(0)]);
        if (peek().type !== ',') break;
        take(',');
        if (peek().type === '}') break;
      }
      take('}');
      return { type:'object', entries };
    }
    throw new SyntaxError('Expected a value at ' + token.start + '.');
  };
  const parsePostfix = () => {
    let node = parsePrimary();
    while (peek().type === '[') {
      take('[');
      const property = parseExpression(0);
      take(']');
      node = { type:'index', object:node, property };
    }
    return node;
  };
  const parseUnary = () => {
    if (peek().type === 'operator' && ['-','+','!'].includes(peek().value)) {
      const operator = take('operator').value;
      return { type:'unary', operator, value:parseUnary() };
    }
    return parsePostfix();
  };
  const parseExpression = (minimumPrecedence = 0) => {
    let left = parseUnary();
    while (peek().type === 'operator' && Object.prototype.hasOwnProperty.call(operatorPrecedence, peek().value)) {
      const operator = peek().value;
      const precedence = operatorPrecedence[operator];
      if (precedence < minimumPrecedence) break;
      take('operator');
      const rightAssociative = operator === '^' || operator === '**';
      const right = parseExpression(precedence + (rightAssociative ? 0 : 1));
      left = { type:'binary', operator, left, right };
    }
    return left;
  };
  const ast = parseExpression(0);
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
    Object.defineProperty(data, variable.name, { value:values, enumerable:true, writable:true, configurable:true });
    bindings[variable.name] = values;
    bindings[safeName] = values;
  });
  bindings.data = data;
  bindings.df = data;
  bindings.result = previousResult;
  bindings.previousResult = previousResult;
  bindings['Math.PI'] = Math.PI;
  bindings['Math.E'] = Math.E;
  return bindings;
}

function collectApiCalls(node, names = new Set()) {
  if (!node || typeof node !== 'object') return names;
  if (node.type === 'call') {
    if (!['column','col','result','previousResult'].includes(node.name) && !getSafeMathFunction(node.name)) {
      if (!resolveApiFunction(node.name)) throw new ReferenceError('Unknown rStats.js function "' + node.name + '".');
      names.add(node.name);
    }
    node.args.forEach((arg) => collectApiCalls(arg, names));
  } else if (node.type === 'array') node.items.forEach((item) => collectApiCalls(item, names));
  else if (node.type === 'object') node.entries.forEach(([, value]) => collectApiCalls(value, names));
  else if (node.type === 'lambda') collectApiCalls(node.body, names);
  else if (node.type === 'binary') { collectApiCalls(node.left, names); collectApiCalls(node.right, names); }
  else if (node.type === 'unary') collectApiCalls(node.value, names);
  else if (node.type === 'index') { collectApiCalls(node.object, names); collectApiCalls(node.property, names); }
  return names;
}

async function loadFormulaFunctions(ast) {
  const names = collectApiCalls(ast);
  const resolved = [...names].map((name) => [name, resolveApiFunction(name)]);
  const areas = [...new Set(resolved.map(([, item]) => item.area))];
  const modules = {};
  for (const area of areas) modules[area] = await loadRStatsArea(area);
  const functions = new Map();
  for (const [name, item] of resolved) functions.set(name, modules[item.area][item.functionName]);
  return functions;
}

function applyUnary(operator, value) {
  if (operator === '-') return -value;
  if (operator === '+') return +value;
  if (operator === '!') return !value;
  throw new Error('Unsupported unary operator: ' + operator);
}
function applyBinary(operator, left, right) {
  switch (operator) {
    case '+': return left + right;
    case '-': return left - right;
    case '*': return left * right;
    case '/': return left / right;
    case '%': return left % right;
    case '^': case '**': return left ** right;
    case '<': return left < right;
    case '<=': return left <= right;
    case '>': return left > right;
    case '>=': return left >= right;
    case '==': case '===': return left === right;
    case '!=': case '!==': return left !== right;
    case '&&': return Boolean(left) && Boolean(right);
    case '||': return Boolean(left) || Boolean(right);
    default: throw new Error('Unsupported binary operator: ' + operator);
  }
}

function evaluateCallbackNode(node, bindings, functions) {
  if (node.type === 'literal') return node.value;
  if (node.type === 'identifier') {
    if (!(node.name in bindings)) throw new ReferenceError('Unknown callback binding "' + node.name + '".');
    return bindings[node.name];
  }
  if (node.type === 'array') return node.items.map((item) => evaluateCallbackNode(item, bindings, functions));
  if (node.type === 'object') {
    const result = {};
    for (const [key, value] of node.entries) Object.defineProperty(result, key, { value:evaluateCallbackNode(value, bindings, functions), enumerable:true, writable:true, configurable:true });
    return result;
  }
  if (node.type === 'unary') return applyUnary(node.operator, evaluateCallbackNode(node.value, bindings, functions));
  if (node.type === 'binary') return applyBinary(node.operator, evaluateCallbackNode(node.left, bindings, functions), evaluateCallbackNode(node.right, bindings, functions));
  if (node.type === 'index') {
    const object = evaluateCallbackNode(node.object, bindings, functions);
    const property = evaluateCallbackNode(node.property, bindings, functions);
    if (object == null) throw new TypeError('Cannot index a null callback value.');
    return object[property];
  }
  if (node.type === 'call') {
    const fn = node.name === 'column' || node.name === 'col'
      ? (name) => { if (!(name in bindings)) throw new ReferenceError('Unknown dataset column: ' + name); return bindings[name]; }
      : node.name === 'result' || node.name === 'previousResult'
        ? bindings[node.name]
        : getSafeMathFunction(node.name) || functions.get(node.name);
    if (typeof fn !== 'function') throw new ReferenceError('Unknown callback function "' + node.name + '".');
    return fn(...node.args.map((arg) => evaluateCallbackNode(arg, bindings, functions)));
  }
  throw new TypeError('Unsupported callback expression.');
}

async function evaluateNode(node, bindings, functions) {
  if (node.type === 'literal') return node.value;
  if (node.type === 'identifier') {
    if (!(node.name in bindings)) throw new ReferenceError('Unknown formula binding "' + node.name + '".');
    return bindings[node.name];
  }
  if (node.type === 'array') return Promise.all(node.items.map((item) => evaluateNode(item, bindings, functions)));
  if (node.type === 'object') {
    const result = {};
    for (const [key, value] of node.entries) Object.defineProperty(result, key, { value:await evaluateNode(value, bindings, functions), enumerable:true, writable:true, configurable:true });
    return result;
  }
  if (node.type === 'lambda') {
    return (...args) => {
      const scope = Object.create(bindings);
      node.parameters.forEach((name, index) => Object.defineProperty(scope, name, { value:args[index], enumerable:true, writable:true, configurable:true }));
      return evaluateCallbackNode(node.body, scope, functions);
    };
  }
  if (node.type === 'unary') return applyUnary(node.operator, await evaluateNode(node.value, bindings, functions));
  if (node.type === 'binary') return applyBinary(node.operator, await evaluateNode(node.left, bindings, functions), await evaluateNode(node.right, bindings, functions));
  if (node.type === 'index') return (await evaluateNode(node.object, bindings, functions))?.[await evaluateNode(node.property, bindings, functions)];
  if (node.type === 'call') {
    if (node.name === 'column' || node.name === 'col') {
      const columnName = await evaluateNode(node.args[0], bindings, functions);
      if (typeof columnName !== 'string' || !(columnName in bindings)) throw new ReferenceError('Unknown dataset column in column(): ' + columnName);
      return bindings[columnName];
    }
    const fn = node.name === 'result' || node.name === 'previousResult'
      ? bindings[node.name]
      : getSafeMathFunction(node.name) || functions.get(node.name);
    if (typeof fn !== 'function') throw new ReferenceError('Unknown rStats.js or safe math function "' + node.name + '".');
    const args = [];
    for (const arg of node.args) args.push(await evaluateNode(arg, bindings, functions));
    return fn(...args);
  }
  throw new TypeError('Unsupported formula expression.');
}

export async function executeApiExpression(source, dataset, previousResult = null) {
  const ast = parseApiExpression(source);
  const functions = await loadFormulaFunctions(ast);
  return evaluateNode(ast, createBindings(dataset, previousResult), functions);
}

export async function executeApiFormula(source, dataset, previousResult = null) {
  const ast = parseApiCall(source);
  const functions = await loadFormulaFunctions(ast);
  return evaluateNode(ast, createBindings(dataset, previousResult), functions);
}

export function formulaHelpExamples(variableNames = []) {
  const [firstName = 'x', secondName = 'y'] = variableNames;
  const column = (name) => /^[A-Za-z_$][A-Za-z0-9_$.]*$/.test(name) ? name : 'column(' + JSON.stringify(name) + ')';
  const term = (name) => /^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) ? name : String.fromCharCode(96) + name + String.fromCharCode(96);
  const first = column(firstName);
  const second = column(secondName);
  return [
    'mean(' + first + ')',
    'tTest(' + first + ', ' + second + ', { varEqual: false })',
    'lm(' + JSON.stringify(term(firstName) + ' ~ ' + term(secondName)) + ', data)',
    'integrate(x => Math.exp(-x*x), 0, 1)',
    'uniroot(x => x*x - 2, 0, 2)',
  ];
}
