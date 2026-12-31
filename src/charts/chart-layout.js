// Where the chart builder places the points of a box plot across their box (drawing only: no statistics). The
// offsets are fixed by the order of the values, so the same data always give the same figure (no random jitter).

import { limitsOf } from '../services/limits.js';

const GOLDEN = 0.6180339887498949;

/** Offsets in [-width, width] for n points, spread evenly by the golden-ratio sequence. */
export function jitterOffsets(n, width) {
  return Array.from({ length: n }, (_, index) => ((((index + 1) * GOLDEN) % 1) * 2 - 1) * width);
}

/**
 * Offsets in [-width, width] that keep points of close values apart: the values are cut into `bins` bands, and the
 * points of a band are placed 0, +step, -step, +2·step, … around the centre.
 */
export function beeswarmOffsets(values, width, bins = 16) {
  const finite = values.filter(Number.isFinite);
  if (!finite.length) return values.map(() => 0);
  const [min, max] = limitsOf(finite);
  const size = (max - min) / bins || 1;
  const band = values.map((value) => (Number.isFinite(value) ? Math.floor((value - min) / size) : null));
  const counts = new Map();
  for (const key of band) if (key !== null) counts.set(key, (counts.get(key) ?? 0) + 1);
  const largest = Math.max(1, ...counts.values());
  const step = Math.min(width / Math.ceil(largest / 2), width / 3);
  const seen = new Map();
  return band.map((key) => {
    if (key === null) return 0;
    const k = seen.get(key) ?? 0;
    seen.set(key, k + 1);
    const offset = k === 0 ? 0 : Math.ceil(k / 2) * step * (k % 2 ? 1 : -1);
    return Math.max(-width, Math.min(width, offset));
  });
}

/**
 * The `breaks` to give rStats.js histPlotData for the histogram settings: a rule ("Sturges", "Scott", "FD"), a number
 * of cells, or the break points from a cell width (and a first break at or below the smallest value). Where the cells
 * start and how wide they are is a choice of presentation; rStats.js counts the values.
 */
export function histogramBreaks(values, { breaks, binCount, binWidth, binStart }) {
  if (breaks === 'count') return Number.isInteger(binCount) && binCount > 0 && binCount <= 1000 ? binCount : 'Sturges';
  if (breaks !== 'width') return breaks;
  const finite = values.filter(Number.isFinite);
  if (!(binWidth > 0) || !finite.length) return 'Sturges';
  const [min, max] = limitsOf(finite);
  const start = Number.isFinite(binStart) && binStart <= min ? binStart : Math.floor(min / binWidth) * binWidth;
  const edges = [start];
  while (edges[edges.length - 1] < max && edges.length <= 1000) edges.push(Number((edges[edges.length - 1] + binWidth).toPrecision(12)));
  if (edges.length < 2) edges.push(start + binWidth);
  return edges.length > 1000 ? 'Sturges' : edges;
}
