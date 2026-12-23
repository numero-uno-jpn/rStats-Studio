// The names of single rows in a chart: a column the user chose, or else the row numbers.
export function namesOf(rows, variable) {
  return rows.map((row, index) => {
    const value = variable ? row[variable.name] : null;
    return value === null || value === undefined || value === '' ? String(index + 1) : String(value);
  });
}
