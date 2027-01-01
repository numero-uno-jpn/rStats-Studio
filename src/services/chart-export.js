import { dpiOf, withResolution } from './figure-size.js';

export const MAX_PNG_EXPORT_PIXELS = 16_000_000;
export const MAX_PNG_EXPORT_DIMENSION = 16_384;
// A figure larger than this is left out of reports: they are saved in the browser and in project files.
export const MAX_REPORT_FIGURE_CHARS = 1_000_000;

/** The PNG's size: the SVG's times `scale` (2 by default), within the pixel and side limits. */
export function getPngExportDimensions(width, height, scale = 2, maxPixels = MAX_PNG_EXPORT_PIXELS) {
  const sourceWidth = Number(width);
  const sourceHeight = Number(height);
  if (!Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight) || sourceWidth <= 0 || sourceHeight <= 0) {
    throw new RangeError('Chart dimensions must be positive finite numbers.');
  }

  const fitted = Math.min(
    Number(scale) > 0 ? Number(scale) : 2,
    Math.sqrt(maxPixels / (sourceWidth * sourceHeight)),
    MAX_PNG_EXPORT_DIMENSION / Math.max(sourceWidth, sourceHeight),
  );
  return {
    width: Math.max(1, Math.floor(sourceWidth * fitted)),
    height: Math.max(1, Math.floor(sourceHeight * fitted)),
    scale: fitted,
  };
}

// Saving and copying a chart's SVG (PlotChart's menu; the chart builder until it uses PlotChart).

/** The SVG as a standalone file: computed styles inlined, explicit size (in mm when it is printed `widthMm` wide). */
export function serializeChartSvg(svg, { widthMm } = {}) {
  const clone = svg.cloneNode(true);
  const bounds = svg.getBoundingClientRect();
  const width = Math.max(1, Math.ceil(bounds.width || Number(svg.getAttribute('width')) || 640));
  const height = Math.max(1, Math.ceil(bounds.height || Number(svg.getAttribute('height')) || 330));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  if (!clone.hasAttribute('viewBox')) clone.setAttribute('viewBox', `0 0 ${width} ${height}`);
  clone.setAttribute('width', widthMm ? `${widthMm}mm` : String(width));
  clone.setAttribute('height', widthMm ? `${Number((widthMm * height / width).toFixed(2))}mm` : String(height));
  const styleProperties = [
    'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing',
    'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
    'opacity', 'text-anchor', 'dominant-baseline', 'shape-rendering',
  ];
  const sourceNodes = [svg, ...svg.querySelectorAll('*')];
  const cloneNodes = [clone, ...clone.querySelectorAll('*')];
  sourceNodes.forEach((node, index) => {
    const computed = window.getComputedStyle(node);
    styleProperties.forEach((property) => {
      const value = computed.getPropertyValue(property);
      if (value) cloneNodes[index].style.setProperty(property, value);
    });
  });
  return { source: new XMLSerializer().serializeToString(clone), width, height };
}

export function triggerChartDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function svgBlob(svg, options) {
  return new Blob([serializeChartSvg(svg, options).source], { type: 'image/svg+xml;charset=utf-8' });
}

/** The SVG drawn on a white canvas, within the PNG size limits; with `widthMm`, the file says how large it is printed. */
export async function svgToPngBlob(svg, { scale, maxPixels, widthMm } = {}) {
  let svgUrl = '';
  try {
    const { source, width, height } = serializeChartSvg(svg);
    svgUrl = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('The chart could not be converted to PNG.'));
      image.src = svgUrl;
    });
    const dimensions = getPngExportDimensions(width, height, scale, maxPixels);
    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('The chart could not be converted to PNG.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('The chart could not be converted to PNG.');
    if (!widthMm) return png;
    return new Blob([withResolution(new Uint8Array(await png.arrayBuffer()), dpiOf(canvas.width, widthMm))], { type: 'image/png' });
  } finally {
    if (svgUrl) URL.revokeObjectURL(svgUrl);
  }
}

export const canCopyImage = () => typeof window !== 'undefined' && typeof window.ClipboardItem === 'function' && Boolean(navigator.clipboard?.write);

export async function copyPng(svg, options) {
  // The picture is promised, not waited for: some browsers let a page copy only at once after the click.
  await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': svgToPngBlob(svg, options) })]);
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * The chart's own SVG in a rendered Plot chart: the chart itself, or the <figure>'s plot (not a legend's ramp or
 * swatches, which can come after it when the legend is below or on the right).
 */
export function chartSvg(chart) {
  if (chart?.matches?.('svg')) return chart;
  return [...(chart?.children ?? [])].find((element) => element.matches('svg') && !/-ramp(\s|$)/.test(element.getAttribute('class') ?? '')) ?? null;
}

/**
 * The SVG of a rendered Plot chart as one image. Plot puts a colour legend beside the SVG as HTML
 * (a <figure>), which a saved SVG would lose; it is redrawn here inside the SVG, where it was shown (above, below
 * or on the right: the figure's data-legend-position), from the chart's colour scale. The element must be in the
 * document (its styles are read later).
 */
export function standaloneChartSvg(chart) {
  const svg = chartSvg(chart);
  if (chart === svg) return svg;
  const color = chart.scale?.('color');
  const named = color?.domain?.length && ['ordinal', 'categorical'].includes(color.type) ? color.domain : [];
  // The legends of point shapes (swatches with a path) and of a continuous colour (a ramp) are kept as they are drawn.
  const shapes = [...chart.querySelectorAll('[class*="-swatches"] svg')].filter((symbol) => symbol.querySelector('path'));
  const ramps = [...chart.children].filter((element) => element.matches('svg') && /-ramp(\s|$)/.test(element.getAttribute('class') ?? ''));
  if (!named.length && !shapes.length && !ramps.length) return svg;
  const width = Number(svg.getAttribute('width')) || svg.viewBox.baseVal.width || 640;
  const height = Number(svg.getAttribute('height')) || svg.viewBox.baseVal.height || 360;
  const position = chart.dataset?.legendPosition || 'top';
  const right = position === 'right';
  const rowHeight = 22;
  const legend = document.createElementNS(SVG_NS, 'g');
  legend.setAttribute('data-part', 'legend');
  // On the right: one item per row beside the chart; above or below: rows as wide as the chart.
  let x = right ? width + 8 : 8;
  let y = 14;
  let widest = 0;
  let started = false;
  const nextRow = () => { if (started) { x = right ? width + 8 : 8; y += rowHeight; } started = false; };
  const addItem = (text, swatch, attributes) => {
    const itemWidth = 24 + text.length * 7 + 14;
    if (right || (x > 8 && x + itemWidth > width)) nextRow();
    started = true;
    Object.entries({ x, y: y - 9, width: 12, height: 12, ...attributes }).forEach(([k, v]) => swatch.setAttribute(k, String(v)));
    const label = document.createElementNS(SVG_NS, 'text');
    Object.entries({ x: x + 18, y, 'text-anchor': 'start', 'dominant-baseline': 'auto', fill: 'currentColor' }).forEach(([k, v]) => label.setAttribute(k, String(v)));
    label.textContent = text;
    legend.append(swatch, label);
    widest = Math.max(widest, itemWidth);
    if (!right) x += itemWidth;
  };
  named.forEach((value, index) => addItem(String(value), document.createElementNS(SVG_NS, 'rect'), { fill: color.range[index % color.range.length] }));
  nextRow();
  for (const symbol of shapes) addItem(symbol.parentElement.textContent.trim(), symbol.cloneNode(true), { y: y - 10, width: 15, height: 15 });
  for (const ramp of ramps) {
    nextRow();
    const [rampWidth, rampHeight] = ['width', 'height'].map((name) => Number(ramp.getAttribute(name)));
    const copy = ramp.cloneNode(true);
    Object.entries({ x, y: y - 10 }).forEach(([k, v]) => copy.setAttribute(k, String(v)));
    legend.append(copy);
    widest = Math.max(widest, rampWidth);
    y += rampHeight - 10;
    started = true;
  }
  const legendHeight = y + 10;
  const body = document.createElementNS(SVG_NS, 'g');
  if (position === 'top') body.setAttribute('transform', `translate(0,${legendHeight})`);
  if (position === 'bottom') legend.setAttribute('transform', `translate(0,${height})`);
  body.append(...svg.childNodes);
  svg.append(legend, body);
  const [fullWidth, fullHeight] = right ? [width + 8 + widest, Math.max(height, legendHeight)] : [width, height + legendHeight];
  svg.setAttribute('width', String(fullWidth));
  svg.setAttribute('height', String(fullHeight));
  svg.setAttribute('viewBox', `0 0 ${fullWidth} ${fullHeight}`);
  return svg;
}
