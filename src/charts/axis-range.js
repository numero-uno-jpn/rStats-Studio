// Points outside the axis ranges the user set are left out, not drawn on the edge as if their value were there, and
// counted for a note below the chart. Lines have a gap there. Bars, boxes and bands are cut at the edge, as before.

const accessor = (channel) => (typeof channel === 'function' ? channel : typeof channel === 'string' ? (row) => row[channel] : null);

/** Whether a value is within [min, max]; with a little room for rounding errors, and always without a range. */
export function isWithin(value, domain) {
  if (!domain || value === null || value === undefined || !Number.isFinite(Number(value))) return true;
  const room = (domain[1] - domain[0]) * 1e-9;
  return Number(value) >= domain[0] - room && Number(value) <= domain[1] + room;
}

/**
 * Plot with a dot() and line() that keep to the ranges. @param domains { x, y }: [min, max] in the screen's directions, or
 * undefined @returns { Plot, outside: a Set of the rows whose point (or, without points, whose place on a line of
 * `lineRows`) was left out }
 */
export function rangedPlot(Plot, { x, y }, lineRows = null) {
  const outside = new Set();
  if (!x && !y) return { Plot, outside };
  const test = (options) => {
    const [atX, atY] = [accessor(options?.x), accessor(options?.y)];
    return (row, index, all) => (!atX || isWithin(atX(row, index, all), x)) && (!atY || isWithin(atY(row, index, all), y));
  };
  const dot = (data, options) => {
    const rows = Array.from(data);
    const keep = test(options);
    const places = rows.map((row, index) => keep(row, index, rows));
    if (places.every(Boolean)) return Plot.dot(data, options);
    rows.forEach((row, index) => { if (!places[index]) outside.add(row); });
    return Plot.dot(rows.filter((_, index) => places[index]), options);
  };
  const line = (data, options) => {
    const rows = Array.from(data);
    const keep = test(options);
    const atY = accessor(options?.y);
    if (!atY || rows.every((row, index) => keep(row, index, rows))) return Plot.line(data, options);
    if (data === lineRows) rows.forEach((row, index) => { if (!keep(row, index, rows)) outside.add(row); });
    return Plot.line(data, { ...options, y: (row, index, all) => (keep(row, index, all ?? rows) ? atY(row, index, all) : NaN) });
  };
  // Everything else is Plot's own.
  return { Plot: Object.create(Plot, { dot: { value: dot }, line: { value: line } }), outside };
}
