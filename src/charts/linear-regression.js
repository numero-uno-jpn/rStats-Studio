// Linear regression: the coefficient forest plot and the observed-vs-fitted calibration plot, from
// rStats.js /plot data (result.coefficientPlotData, result.calibrationData). Colours come from
// PlotChart.

/** data: { rows: [{ term, estimate, lower, upper, titleLabel }], labels: { x } } */
export function linearRegressionCoefficientsSpec(Plot, context, { rows, labels }) {
  return {
    marginLeft: 150,
    marginBottom: 52,
    x: { label: labels.x, grid: true },
    y: { domain: rows.map((row) => row.term) },
    marks: [
      Plot.ruleX([0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.65 }),
      Plot.ruleY(rows, { y: 'term', x1: 'lower', x2: 'upper', stroke: 'currentColor', strokeWidth: 2 }),
      Plot.dot(rows, { x: 'estimate', y: 'term', r: 4, stroke: 'currentColor', title: (row) => row.titleLabel, tip: true }),
    ],
  };
}

/** data: { points: [{ x, y, row }], smooth: [{ x, y }], reference: [{ x, y }], labels: { x, y, row } } */
export function linearRegressionCalibrationSpec(Plot, context, { points, smooth, reference, labels }) {
  return {
    marginLeft: 58,
    marginBottom: 48,
    grid: true,
    x: { label: labels.x },
    y: { label: labels.y },
    marks: [
      ...(reference.length ? [Plot.line(reference, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.65 })] : []),
      Plot.dot(points, { x: 'x', y: 'y', stroke: 'currentColor', r: 3.5, opacity: 0.55, title: (point) => labels.row + ' ' + point.row, tip: true }),
      ...(smooth.length ? [Plot.line(smooth, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth: 2.5 })] : []),
    ],
  };
}
