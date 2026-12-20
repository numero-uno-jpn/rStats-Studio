// Where the chart builder places the points of a box plot across their box (drawing only: no statistics). The
// offsets are fixed by the order of the values, so the same data always give the same figure (no random jitter).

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
  const min = Math.min(...finite);
  const size = (Math.max(...finite) - min) / bins || 1;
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
