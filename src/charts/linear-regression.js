// Linear regression: the observed-vs-fitted calibration plot, from rStats.js /plot data (result.calibrationData).
// Colours come from PlotChart.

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
