// Shapes Observable Plot has no mark for (sectors, ribbons, circles that overlap), as a Plot mark: Plot takes a function
// that returns an SVG element, so the title, legend, saving, copying and enlarging work as for every other chart.
import { textWidth } from './chart-names.js';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * @param draw ({ add, width, height, left, top, right, bottom }) => void; `add(name, attributes, text)` appends an element;
 *   `scales`: Plot's { x, y } functions
 *   (attributes `title`: its tooltip) and returns it
 */
export function svgMark(draw) {
  return (index, scales, values, { width, height, marginLeft, marginTop, marginRight, marginBottom }, { document }) => {
    const root = document.createElementNS(SVG, 'g');
    const add = (name, { title, ...attributes } = {}, text) => {
      const element = document.createElementNS(SVG, name);
      for (const [key, value] of Object.entries(attributes)) if (value !== undefined && value !== null) element.setAttribute(key, value);
      if (text !== undefined) element.textContent = text;
      if (title) element.appendChild(document.createElementNS(SVG, 'title')).textContent = title;
      root.appendChild(element);
      return element;
    };
    draw({ add, width, height, left: marginLeft, top: marginTop, right: width - marginRight, bottom: height - marginBottom, scales });
    return root;
  };
}

/** A mark without shapes that gives the chart its colour scale, for the legend. */
export const legendMark = (Plot) => Plot.dot([], { x: 0, y: 0, fill: (d) => d });

/** A text over shapes: with a halo of the background. */
export const haloText = (background) => ({ fill: 'currentColor', stroke: background || 'white', 'stroke-width': 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' });

/**
 * Names beside the points of a chart: above, right, left or below, wherever there is room; a name without room is left out.
 * @param points [{ x, y, name, r }] in the axes' values, the more important first
 * @param lines texts at the top left (an equation), which the names keep clear of
 */
export const nameLabels = (points, { fontSize, background, lines = [] }) => svgMark(({ add, left, right, top, bottom, scales }) => {
  const taken = lines.map((line, i) => [left + 6, top + i * fontSize * 1.4, textWidth(line, fontSize), fontSize * 1.4]);
  lines.forEach((line, i) => add('text', { 'data-text': 'value', x: left + 6, y: top + (i + 0.8) * fontSize * 1.4, 'text-anchor': 'start', 'font-size': fontSize, ...haloText(background) }, line));
  // Clear of the other points too, unless there are so many that hardly a name would be left.
  if (points.length <= 500) for (const { x, y, r = 3 } of points) taken.push([scales.x(x) - r * 0.7, scales.y(y) - r * 0.7, r * 1.4, r * 1.4]);
  for (const { x, y, name, r = 3 } of points) {
    const [px, py] = [scales.x(x), scales.y(y)];
    if (!name || !Number.isFinite(px) || !Number.isFinite(py)) continue;
    const [w, h] = [textWidth(name, fontSize), fontSize * 1.15];
    const spots = [[px - w / 2, py - r - h - 2], [px + r + 4, py - h / 2], [px - r - 4 - w, py - h / 2], [px - w / 2, py + r + 3]];
    const spot = spots.find(([a, b]) => a >= left - 4 && a + w <= right + 8 && b >= top - 6 && b + h <= bottom && taken.every(([c, d, cw, ch]) => a + w < c || c + cw < a || b + h < d || d + ch < b));
    if (!spot) continue;
    taken.push([...spot, w, h]);
    add('text', { 'data-text': 'name', x: spot[0], y: spot[1] + h / 2, dy: '0.35em', 'text-anchor': 'start', 'font-size': fontSize, ...haloText(background) }, name);
  }
});
