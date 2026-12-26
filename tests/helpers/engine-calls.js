// What the analyses hand to rStats.js: every call of its functions with the arguments as they were at that moment.
// To be imported before anything that loads src/services/rstats-areas.js.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, next) {
    if (!url.endsWith('/src/services/rstats-areas.js')) return next(url, context);
    const source = readFileSync(new URL(url), 'utf8');
    const call = 'settle(Reflect.apply(target, thisArg, args))';
    if (source.split(call).length !== 2 || !source.includes('function tagErrors(fn, area, name)')) throw new Error('rstats-areas.js has changed: ' + call);
    const spied = source.replace(call, () => `globalThis.__engineCall(name, args, () => ${call})`);
    return { format: 'module', shortCircuit: true, source: spied };
  },
});

let calls = null;
let results = new WeakMap();
// Only the words of the output, or the functions of a locale.
const WORDING = /^(format|locale)/;

function plain(value) {
  if (typeof value === 'function') return '(function)';
  if (typeof value === 'number') return Number.isFinite(value) ? value : String(value);
  if (value === undefined) return '(undefined)';
  if (value === null || typeof value !== 'object') return value;
  // A result handed on to another function: named, not repeated.
  if (results.has(value)) return results.get(value);
  if (Array.isArray(value) || ArrayBuffer.isView(value)) return Array.from(value, plain);
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, plain(item)]));
}

globalThis.__engineCall = (name, args, call) => {
  if (!calls || WORDING.test(name)) return call();
  const own = calls;
  const entry = { name, args: args.map(plain) };
  own.push(entry);
  const label = `(result of ${name} ${own.length})`;
  const result = call();
  if (result && typeof result === 'object') results.set(result, label);
  return result;
};

/** The calls made while `action` runs: { calls: [{ name, args }], value }. */
export async function engineCalls(action) {
  calls = [];
  results = new WeakMap();
  try {
    const value = await action();
    return { calls, value };
  } finally { calls = null; }
}
