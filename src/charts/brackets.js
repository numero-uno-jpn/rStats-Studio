// Brackets over the groups of a chart, with the p-value of each pair (setting "significance": 'none', 'p' or 'stars').
// The p-values are those of the analysis (rStats.js); this file only places the brackets.
import { formatPValue } from '../services/statistical-format.js';

/** Above this many pairs only those with p < 0.05 are drawn, so that the groups stay readable. */
export const MAX_BRACKETS = 10;

export const stars = (p) => (p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : 'n.s.');

export function pLabel(p, mode, locale) {
  if (mode === 'stars') return stars(p);
  if (p < 0.001) return `p < ${new Intl.NumberFormat(locale, { minimumFractionDigits: 3 }).format(0.001)}`;
  return `p = ${formatPValue(Number(p.toFixed(3)), locale)}`;
}

/** The pairs that are drawn. */
export function shownPairs(pairs) {
  const valid = pairs.filter(({ pValue }) => Number.isFinite(pValue));
  return valid.length > MAX_BRACKETS ? valid.filter(({ pValue }) => pValue < 0.05) : valid;
}

/** The brackets in rows above the data: near pairs lowest; pairs that do not overlap share a row. */
export function bracketLayout(pairs, categories, [min, max]) {
  const step = ((max - min) || Math.abs(max) || 1) * 0.1;
  const rows = [];
  return shownPairs(pairs)
    .map(({ group1, group2, pValue }) => ({ ends: [group1, group2].map((group) => categories.indexOf(String(group))).sort((a, b) => a - b), pValue }))
    .filter(({ ends: [from, to] }) => from >= 0 && from !== to)
    .sort((a, b) => (a.ends[1] - a.ends[0]) - (b.ends[1] - b.ends[0]) || a.ends[0] - b.ends[0])
    .map(({ ends: [x1, x2], pValue }) => {
      let row = rows.findIndex((taken) => taken.every(([from, to]) => x2 <= from || x1 >= to));
      if (row < 0) row = rows.push([]) - 1;
      rows[row].push([x1, x2]);
      const y = max + step * (0.8 + row);
      return { x1: x1 + 0.04, x2: x2 - 0.04, y, foot: y - step * 0.2, pValue };
    });
}

/** The marks; `P` as in charts/chart-orientation.js. */
export function bracketMarks(P, { pairs, categories, extent, mode, locale }) {
  if (!pairs?.length || !['p', 'stars'].includes(mode) || extent?.length !== 2) return [];
  const brackets = bracketLayout(pairs, categories, extent);
  if (!brackets.length) return [];
  const line = { stroke: 'currentColor', strokeWidth: 1.2 };
  return [
    P.ruleY(brackets, { y: 'y', x1: 'x1', x2: 'x2', ...line }),
    ...['x1', 'x2'].map((end) => P.ruleX(brackets, { x: end, y1: 'foot', y2: 'y', ...line })),
    // Room for the text of the highest one.
    P.dot([{ x: brackets[0].x1, y: Math.max(...brackets.map(({ y }) => y)) + (extent[1] - extent[0]) * 0.08 }], { x: 'x', y: 'y', r: 0 }),
    P.text(brackets, { x: (d) => (d.x1 + d.x2) / 2, y: 'y', text: (d) => pLabel(d.pValue, mode, locale), className: 'figure-value', dy: -8, fill: 'currentColor' }),
  ];
}
