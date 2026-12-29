// Jspreadsheet CE gives all rows to a function as its arguments in two places: getData() and, for the rows below it, a row put
// between others. From about 120,000 rows on that fails ("Maximum call stack size exceeded"): an edit stayed in the grid only.

/** From this number of rows on, Studio does these itself. */
export const LONG_FROM = 50_000;

/** Has instance.getData() (Studio's own use and the library's, for the corner of the selection) read long data row by row. */
export function readLongData(instance, from = LONG_FROM) {
  const own = instance.getData;
  instance.getData = (highlighted, processed, ...as) => {
    const { data } = instance.options;
    if (data.length < from || as.some(Boolean)) return own.call(instance, highlighted, processed, ...as);
    let width = 0;
    for (const row of data) if (row.length > width) width = row.length;
    const found = [];
    for (let y = 0; y < data.length; y += 1) {
      const values = [];
      for (let x = 0; x < width; x += 1) {
        if (highlighted && !instance.records[y][x].element.classList.contains('highlight')) continue;
        values.push(processed ? instance.records[y][x].element.innerHTML : data[y][x]);
      }
      if (values.length) found.push(values);
    }
    return found;
  };
}

/** Whether the library can put a row above or below the row y: it moves all rows after it at once. */
export const canInsertBeside = (instance, y, from = LONG_FROM) => instance.options.data.length - y < from;
