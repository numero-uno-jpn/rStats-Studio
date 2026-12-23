// Does a result change with the order of the rows? Compared: the output as shown, and every number and text in the value
// at its place (the figures and other analyses read it).
import { loadRStats } from '../../src/services/rstats.js';

function shuffled(rows, seed) {
  let state = seed;
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 2 ** 32; };
  const next = rows.slice();
  for (let i = next.length - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [next[i], next[j]] = [next[j], next[i]]; }
  return next;
}
export const otherOrders = (rows) => [rows.slice().reverse(), shuffled(rows, 11), shuffled(rows, 12)];

function leavesOf(value) {
  const found = [];
  const visit = (item, path) => {
    if (typeof item === 'function' || item === undefined) return;
    if (item && typeof item === 'object') { for (const [key, entry] of Object.entries(item)) visit(entry, path + '.' + key); return; }
    found.push([path, item]);
  };
  visit(value, '');
  return found;
}
const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Object.is(a, b) || Math.abs(a - b) <= 1e-6 * Math.max(1e-3, Math.abs(a), Math.abs(b)) : a === b);

export async function sameResult(a, b) {
  const api = await loadRStats();
  if (api.formatResult(a, 'en') !== api.formatResult(b, 'en')) return false;
  const [x, y] = [leavesOf(a), leavesOf(b)];
  return x.length === y.length && x.every(([path, item], index) => path === y[index][0] && same(item, y[index][1]));
}
