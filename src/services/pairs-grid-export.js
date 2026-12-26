// The pairs grid as one image (components/PairsGrid.vue, §30): one SVG with the headings, the numbers and every figure
// drawn again in the standard colours (white background) with the same settings (charts/pairs-grid-spec.js). PNG
// copies and downloads go through services/chart-export.js; an SVG download is offered unless the figures hold too
// many points for a reasonable file.
import { pairsCellSpec } from '../charts/pairs-grid-spec.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
export const PAIRS_SVG_MAX_POINTS = 20000;

/** The number of drawn points in the grid's figures (scatter points and box points), to decide whether SVG is offered. */
export function pairsGridPointCount(grid) {
  return grid.cells.flat().reduce((sum, cell) => sum + (cell.points?.length ?? 0) + (cell.outliers?.length ?? 0), 0);
}

const truncate = (text, max) => (text.length > max ? text.slice(0, max - 1) + '…' : text);

function element(name, attributes = {}, text) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * The grid as an <svg> element. `labels` gives { name(variable), numbers(cell) → [[name, value]] } in the UI language
 * (the grid is an exploration); `Plot` is Observable Plot, `colors` the standard theme's (readStandardColors).
 */
export function buildPairsGridSvg(grid, { options, Plot, colors, labels }) {
  const k = grid.variables.length;
  const size = options.cellSize;
  const gap = 4;
  const pad = 16;
  // The statistics beside the names, when they are shown.
  const summaries = grid.variables.map((_, i) => labels.summary?.(i) ?? []);
  const rowHeading = summaries.some((lines) => lines.length) ? 250 : 130;
  const columnHeading = 34;
  const width = pad * 2 + rowHeading + k * size + (k - 1) * gap;
  const height = pad * 2 + columnHeading + k * size + (k - 1) * gap;
  const font = 'system-ui, -apple-system, "Segoe UI", "Hiragino Sans", "Yu Gothic UI", sans-serif';
  const svg = element('svg', { xmlns: SVG_NS, width, height, viewBox: `0 0 ${width} ${height}`, 'font-family': font });
  svg.append(element('rect', { width, height, fill: colors.background || '#ffffff' }));
  const x0 = pad + rowHeading;
  const y0 = pad + columnHeading;
  const cellX = (j) => x0 + j * (size + gap);
  const cellY = (i) => y0 + i * (size + gap);
  grid.variables.forEach((variable, j) => {
    svg.append(element('text', { x: cellX(j) + size / 2, y: pad + columnHeading - 10, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: colors.text }, truncate(labels.name(variable), Math.floor(size / 7))));
    const lines = summaries[j];
    const middle = cellY(j) + size / 2 - lines.length * 7;
    lines.forEach(([name, value], index) => {
      const y = middle + 16 + index * 14;
      svg.append(element('text', { x: x0 - 116, y, 'text-anchor': 'end', 'dominant-baseline': 'middle', 'font-size': 10, fill: colors.muted || colors.text }, name));
      svg.append(element('text', { x: x0 - 10, y, 'text-anchor': 'end', 'dominant-baseline': 'middle', 'font-size': 10, fill: colors.text }, truncate(value, 24)));
    });
    svg.append(element('text', { x: x0 - 10, y: middle, 'text-anchor': 'end', 'dominant-baseline': 'middle', 'font-size': 12, 'font-weight': 700, fill: colors.text }, truncate(labels.name(variable), 18)));
  });
  grid.cells.forEach((row, i) => row.forEach((cell, j) => {
    const x = cellX(j);
    const y = cellY(i);
    svg.append(element('rect', { x: x + 0.5, y: y + 0.5, width: size - 1, height: size - 1, rx: 6, fill: cell.place === 'diagonal' ? (colors.surface || '#f5f6f8') : (colors.background || '#ffffff'), stroke: colors.grid || '#d8dbe2' }));
    if (cell.place === 'numbers') {
      const lines = labels.numbers(cell);
      lines.forEach(([name, value], index) => {
        const ty = y + size / 2 + (index - (lines.length - 1) / 2) * 26;
        svg.append(element('text', { x: x + size / 2 - 6, y: ty, 'text-anchor': 'end', 'dominant-baseline': 'middle', 'font-size': 13, fill: colors.muted || colors.text }, name));
        svg.append(element('text', { x: x + size / 2, y: ty, 'text-anchor': 'start', 'dominant-baseline': 'middle', 'font-size': 18, 'font-weight': 700, fill: colors.text }, value));
      });
      return;
    }
    const figure = Plot.plot({
      ...pairsCellSpec(cell, { showX: i === k - 1, showY: j === 0, options })(Plot, { colors }),
      width: size - 2, height: size - 2,
      style: { color: colors.text, background: 'transparent', fontSize: options.fontSize + 'px', fontFamily: font },
    });
    const inner = figure.matches?.('svg') ? figure : figure.querySelector('svg');
    if (!inner) return;
    inner.setAttribute('x', String(x + 1));
    inner.setAttribute('y', String(y + 1));
    svg.append(inner);
  }));
  return svg;
}

/** Puts the SVG in the document (off screen, standard theme) for its styles to be read; returns a cleanup. */
export function mountOffscreen(svg) {
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-10000px;top:0';
  holder.setAttribute('data-theme', 'standard');
  holder.append(svg);
  document.body.append(holder);
  return () => holder.remove();
}
