// Meta-analysis: the study/pooled-estimate forest plot and the funnel plot, from rStats.js
// /plot forest and funnel data (result.forestData, result.funnelData). Colours come from PlotChart.

/**
 * data: { studies: [{ y, estimate, lower, upper, label, estimateLabel }],
 *         pooled: [{ y, estimate, lower, upper, type, typeLabel }], exponentiate: boolean, labels: { x } }
 */
export function metaAnalysisForestSpec(Plot, context, { studies, pooled, exponentiate, labels }) {
  return {
    marginLeft: 20,
    marginRight: 24,
    marginBottom: 48,
    x: { label: labels.x },
    y: { axis: null, domain: [Math.max(...studies.map((d) => d.y), 1) + 0.6, Math.min(...pooled.map((d) => d.y), 0) - 0.6] },
    marks: [
      Plot.ruleX([exponentiate ? 1 : 0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.65 }),
      Plot.ruleY(studies, { y: 'y', x1: 'lower', x2: 'upper', stroke: 'currentColor', strokeOpacity: 0.8 }),
      Plot.dot(studies, { x: 'estimate', y: 'y', stroke: 'currentColor', title: (d) => d.label + ': ' + d.estimateLabel, r: 4, tip: true }),
      Plot.ruleY(pooled, { y: 'y', x1: 'lower', x2: 'upper', stroke: 'currentColor', strokeWidth: 3 }),
      Plot.dot(pooled, { x: 'estimate', y: 'y', title: (d) => d.typeLabel, r: 6, symbol: 'diamond', fill: 'currentColor', tip: true }),
    ],
  };
}

/** data: { region: [{ xmin, xmax, y }], reference: number, points: [{ x, y }], labels: { x, y, study } } */
export function metaAnalysisFunnelSpec(Plot, context, { region, reference, points, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y, reverse: true },
    marks: [
      Plot.line(region, { x: 'xmin', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45 }),
      Plot.line(region, { x: 'xmax', y: 'y', stroke: 'currentColor', strokeOpacity: 0.45 }),
      Plot.ruleX([reference], { stroke: 'currentColor', strokeDasharray: '4,4' }),
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', title: (d, i) => labels.study + ' ' + (i + 1), r: 4, tip: true }),
    ],
  };
}
