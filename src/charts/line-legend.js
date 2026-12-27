// The legend of a chart with a line per group, drawn in the figure: each group has its own kind of line besides its
// colour, so that a print without colours can be read, and the legend shows both.
import { svgMark } from './svg-mark.js';
import { textWidth } from './chart-names.js';

const DASHES = [null, '7,3', '2,3', '9,3,2,3', '12,4', '4,2,1,2'];
/** The kind of line of a group, by its place among the groups. */
export const dashOf = (index) => DASHES[index % DASHES.length];

/** The groups of rows in the order they come. */
export const groupsOf = (rows, field) => [...new Set(rows.map((row) => row[field]))];
/** A line for each group, each of its own kind. */
export const kindsOfLines = (Plot, rows, groups, { field, ...options }) => groups.map((group, index) => Plot.line(rows.filter((row) => row[field] === group), { stroke: field, strokeWidth: 1.8, ...(dashOf(index) ? { strokeDasharray: dashOf(index) } : {}), ...options }));

/** { height, mark }: the names in rows across `width`, after the name of the column they come from. */
export function lineLegend(groups, { width, title = '', fontSize = 12 }) {
  const [ROW, SAMPLE] = [18, 26].map((px) => Math.round(px * Math.max(1, fontSize / 12)));
  let x = title ? textWidth(title, fontSize) + 14 : 0;
  let row = 0;
  const places = groups.map((group, index) => {
    const needed = SAMPLE + 6 + textWidth(group, fontSize) + 16;
    // The "…" menu stands at the top right.
    if (x > 0 && x + needed > width - 60) { x = 0; row += 1; }
    const place = { group, index, x, y: row * ROW + ROW / 2 };
    x += needed;
    return place;
  });
  const mark = svgMark(({ add, scales }) => {
    const text = { 'text-anchor': 'start', dy: '0.35em', 'font-size': fontSize, fill: 'currentColor' };
    if (title) add('text', { ...text, x: 4, y: ROW / 2, 'font-weight': 600 }, title);
    for (const { group, index, x: left, y } of places) {
      add('line', { x1: left + 4, x2: left + 4 + SAMPLE, y1: y, y2: y, stroke: scales.color(group), 'stroke-width': 2, 'stroke-dasharray': dashOf(index) });
      add('text', { ...text, 'data-text': 'name', x: left + SAMPLE + 10, y }, group);
    }
  });
  return { height: (row + 1) * ROW + 4, mark };
}
