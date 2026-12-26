// Spectral analysis: spectral density, squared coherency / phase of each pair, and the cumulative
// periodogram with its band, from rStats.js spectrum() / cpgram() (result.series, pairs, cumulative).
// The values are drawn as rStats.js returns them; colours come from PlotChart.

import { groupsOf, kindsOfLines, lineLegend } from './line-legend.js';

/** data: { rows: [{ series, freq, spec }], logY, labels: { x, y } } */
export function spectrumDensitySpec(Plot, context, { rows, logY, labels }) {
  const shown = logY ? rows.filter((row) => row.spec > 0) : rows;
  const series = groupsOf(rows, 'series');
  const legend = series.length > 1 ? lineLegend(series, { width: context.width, fontSize: context.look?.fontSize }) : null;
  return {
    marginTop: 14 + (legend?.height ?? 0),
    marginLeft: 64,
    marginBottom: 48,
    x: { label: labels.x },
    y: { label: labels.y, ...(logY ? { type: 'log' } : { zero: true }) },
    color: { domain: series },
    marks: [...kindsOfLines(Plot, shown, series, { field: 'series', x: 'freq', y: 'spec', tip: true }), ...(legend ? [legend.mark] : [])],
  };
}

/** data: { rows: [{ freq, value }], domain: [min, max], labels: { x, y } }; coherence 0–1, phase −π–π */
export function spectrumPairSpec(Plot, context, { rows, domain, labels }) {
  return {
    marginLeft: 64,
    marginBottom: 44,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y, domain },
    marks: [Plot.line(rows, { x: 'freq', y: 'value', stroke: 'currentColor', strokeWidth: 1.6, tip: true })],
  };
}

/** data: { rows: [{ freq, cum }], band: [{ x1, y1, x2, y2 }], labels: { x, y } } */
export function spectrumCumulativeSpec(Plot, context, { rows, band, labels }) {
  return {
    marginLeft: 64,
    marginBottom: 44,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y, domain: [0, 1] },
    marks: [
      Plot.link(band, { x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2', stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.6 }),
      Plot.line(rows, { x: 'freq', y: 'cum', stroke: 'currentColor', strokeWidth: 1.8, tip: true }),
    ],
  };
}
