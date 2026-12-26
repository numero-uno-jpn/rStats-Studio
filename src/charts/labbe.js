// L'Abbé plot (meta-analysis): paired group event rates against the identity line and the pooled
// estimate, from rStats.js /plot labbeData (result.plotData.layers). Colours come from PlotChart.

import { lineLegend } from './line-legend.js';

/**
 * data: { studies: [{ x, y, size, label }], identity: [{ x, y }], pooled: [{ x, y, group }], labels: { x, y, pooled } }
 * pooled rows carry a constant `group` field (the translated "pooled estimate" label) so the line
 * picks up its own colour from the theme's series scale; studies and the identity line stay neutral.
 */
export function labbeSpec(Plot, context, { studies, identity, pooled, labels }) {
  const marks = [];
  if (identity.length) marks.push(Plot.line(identity, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.55 }));
  if (pooled.length) marks.push(Plot.line(pooled, { x: 'x', y: 'y', stroke: 'group', strokeWidth: 2.5, tip: true }));
  if (studies.length) {
    marks.push(Plot.dot(studies, {
      x: 'x', y: 'y', r: 'size', fill: 'currentColor', fillOpacity: 0.25, stroke: 'currentColor', tip: true,
      title: (row) => String(row.label ?? row.study ?? 'Study') + ': ' + row.xLabel + ', ' + row.yLabel,
    }));
  }
  const legend = pooled.length ? lineLegend([labels.pooled], { width: context.width, fontSize: context.look?.fontSize }) : null;
  if (legend) marks.push(legend.mark);
  return {
    marginTop: 16 + (legend?.height ?? 0),
    marginLeft: 72,
    marginBottom: 58,
    grid: true,
    color: { domain: pooled.length ? [labels.pooled] : [] },
    x: { label: labels.x },
    y: { label: labels.y },
    marks,
  };
}
