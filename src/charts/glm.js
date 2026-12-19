// GLM diagnostics: the observed-vs-fitted calibration plot and the working-residuals plot, from
// the fitted rStats.js GLM object. Colours come from PlotChart.

/**
 * data: { points: [{ x, y, row }], smooth: [{ x, y }], reference: [{ x, y }], labels: { x, y, row } }
 */
export function glmCalibrationSpec(Plot, context, { points, smooth, reference, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      ...(reference.length ? [Plot.line(reference, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.65 })] : []),
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', title: (d) => labels.row + ' ' + d.row, r: 3.5, opacity: 0.55, tip: true }),
      ...(smooth.length ? [Plot.line(smooth, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth: 2.5 })] : []),
    ],
  };
}

/** data: { points: [{ fitted, residual, row }], labels: { x, y, row } } */
export function glmResidualSpec(Plot, context, { points, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      Plot.ruleY([0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.7 }),
      Plot.dot(points, { x: 'fitted', y: 'residual', stroke: 'currentColor', title: (d) => labels.row + ' ' + d.row, r: 3.5, opacity: 0.75, tip: true }),
    ],
  };
}
