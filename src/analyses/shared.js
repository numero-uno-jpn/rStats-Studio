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

/** The name of a study (by its row): its own, or the number of its row in the worksheet (`sourceRows`: all rows, before the row filter). */
export function studyLabeller(dataset, study, sourceRows) {
  const rows = sourceRows ?? dataset.rows;
  const numbers = new Map(rows.map((row, index) => [row.__rowId ?? row, index + 1]));
  return (row) => {
    const name = study ? row[study.name] : null;
    return name !== null && name !== undefined && name !== '' ? String(name) : 'Study ' + (numbers.get(row.__rowId ?? row) ?? dataset.rows.indexOf(row) + 1);
  };
}
