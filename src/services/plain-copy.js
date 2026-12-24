// What can go from one thread to another: plain data. Functions (a fit that can predict) and the properties the engine
// hides under symbols stay behind.
import { toRaw } from 'vue';

const keepsItself = (value) => ArrayBuffer.isView(value) || value instanceof Date || value instanceof RegExp || value instanceof ArrayBuffer;

/** A copy without functions and without Vue's proxies; objects that are used twice, or in a circle, stay so. */
export function plainCopy(source, seen = new Map()) {
  const value = toRaw(source);
  if (typeof value === 'function' || typeof value === 'symbol') return undefined;
  if (typeof value !== 'object' || value === null || keepsItself(value)) return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Map) {
    const copy = new Map();
    seen.set(value, copy);
    for (const [key, item] of value) copy.set(plainCopy(key, seen), plainCopy(item, seen));
    return copy;
  }
  if (value instanceof Set) {
    const copy = new Set();
    seen.set(value, copy);
    for (const item of value) copy.add(plainCopy(item, seen));
    return copy;
  }
  const copy = Array.isArray(value) ? new Array(value.length) : {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) if (typeof value[key] !== 'function') copy[key] = plainCopy(value[key], seen);
  return copy;
}

/** post(message), and once more with a plain copy when the message holds something that cannot be sent. */
export function postPlain(post, message) {
  try { post(message); } catch (error) {
    if (error?.name !== 'DataCloneError') throw error;
    post(plainCopy(message));
  }
}
