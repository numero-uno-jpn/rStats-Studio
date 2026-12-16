export const MAX_PNG_EXPORT_PIXELS = 16_000_000;
export const MAX_PNG_EXPORT_DIMENSION = 16_384;

export function getPngExportDimensions(width, height) {
  const sourceWidth = Number(width);
  const sourceHeight = Number(height);
  if (!Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight) || sourceWidth <= 0 || sourceHeight <= 0) {
    throw new RangeError('Chart dimensions must be positive finite numbers.');
  }

  const scale = Math.min(
    2,
    Math.sqrt(MAX_PNG_EXPORT_PIXELS / (sourceWidth * sourceHeight)),
    MAX_PNG_EXPORT_DIMENSION / Math.max(sourceWidth, sourceHeight),
  );
  return {
    width: Math.max(1, Math.floor(sourceWidth * scale)),
    height: Math.max(1, Math.floor(sourceHeight * scale)),
    scale,
  };
}

// Saving and copying a chart's SVG (PlotChart's menu; the chart builder until it uses PlotChart).

/** The SVG as a standalone file: computed styles inlined, explicit size. */
export function serializeChartSvg(svg) {
  const clone = svg.cloneNode(true);
  const bounds = svg.getBoundingClientRect();
  const width = Math.max(1, Math.ceil(bounds.width || Number(svg.getAttribute('width')) || 640));
  const height = Math.max(1, Math.ceil(bounds.height || Number(svg.getAttribute('height')) || 330));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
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

export function svgBlob(svg) {
  return new Blob([serializeChartSvg(svg).source], { type: 'image/svg+xml;charset=utf-8' });
}

/** The SVG drawn on a white canvas (at most 2x, within the PNG size limits). */
export async function svgToPngBlob(svg) {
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
    const dimensions = getPngExportDimensions(width, height);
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
    return png;
  } finally {
    if (svgUrl) URL.revokeObjectURL(svgUrl);
  }
}

export const canCopyImage = () => typeof window !== 'undefined' && typeof window.ClipboardItem === 'function' && Boolean(navigator.clipboard?.write);

export async function copyPng(svg) {
  const png = await svgToPngBlob(svg);
  await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': png })]);
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * The SVG of a rendered Plot chart as one image. Plot puts a colour legend beside the SVG as HTML
 * (a <figure>), which a saved SVG would lose; it is redrawn here inside the SVG, above the chart,
 * from the chart's colour scale. The element must be in the document (its styles are read later).
 */
export function standaloneChartSvg(chart) {
  const svg = chart.matches?.('svg') ? chart : [...chart.querySelectorAll('svg')].pop();
  const color = chart.scale?.('color');
  if (chart === svg || !color?.domain?.length || !['ordinal', 'categorical'].includes(color.type)) return svg;
  const width = Number(svg.getAttribute('width')) || svg.viewBox.baseVal.width || 640;
  const height = Number(svg.getAttribute('height')) || svg.viewBox.baseVal.height || 360;
  const rowHeight = 22;
  const legend = document.createElementNS(SVG_NS, 'g');
  let x = 8;
  let y = 14;
  color.domain.forEach((value, index) => {
    const text = String(value);
    const itemWidth = 24 + text.length * 7 + 14;
    if (x > 8 && x + itemWidth > width) { x = 8; y += rowHeight; }
    const swatch = document.createElementNS(SVG_NS, 'rect');
    Object.entries({ x, y: y - 9, width: 12, height: 12, fill: color.range[index % color.range.length] }).forEach(([k, v]) => swatch.setAttribute(k, String(v)));
    const label = document.createElementNS(SVG_NS, 'text');
    Object.entries({ x: x + 18, y, 'text-anchor': 'start', 'dominant-baseline': 'auto', fill: 'currentColor' }).forEach(([k, v]) => label.setAttribute(k, String(v)));
    label.textContent = text;
    legend.append(swatch, label);
    x += itemWidth;
  });
  const legendHeight = y + 10;
  const body = document.createElementNS(SVG_NS, 'g');
  body.setAttribute('transform', `translate(0,${legendHeight})`);
  body.append(...svg.childNodes);
  svg.append(legend, body);
  svg.setAttribute('height', String(height + legendHeight));
  svg.setAttribute('viewBox', `0 0 ${width} ${height + legendHeight}`);
  return svg;
}
