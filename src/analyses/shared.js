export function buildCalibrationPlotData(predicted, observed, descriptiveApi) {
  const points = predicted.map((x, index) => ({ x, y: observed[index], row: index + 1 }))
    .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
  let smooth = [];
  if (points.length >= 2 && new Set(points.map((point) => point.x)).size >= 2) {
    const fitted = descriptiveApi.lowess(points.map((point) => point.x), points.map((point) => point.y), { f: 2 / 3 });
    smooth = fitted.x.map((x, index) => ({ x, y: fitted.y[index] }));
  }
  return { points, smooth };
}

export function rowHasNumber(value) { return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)); }
