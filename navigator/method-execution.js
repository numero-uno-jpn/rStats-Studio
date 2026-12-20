function factorValue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;
  if (typeof value === "number" && Number.isNaN(value)) return null;
  return String(value);
}

/**
 * Execute the verified Pearson chi-square test for independence.
 * Factor preparation is limited to converting category labels to strings and
 * mapping missing cells to null; all contingency-table statistics are delegated
 * to the pinned rStats.js chisqTest implementation.
 *
 * @param {Record<string, unknown[]>} data Column-oriented data currently loaded in the browser.
 * @param {string} columnA Name of the first selected categorical column.
 * @param {string} columnB Name of the second selected categorical column.
 * @param {(x: readonly (string | null)[], y: readonly (string | null)[], options: { correct: boolean }) => object} chisqTest rStats.js public test function.
 * @returns {{ methodId: string, columnA: string, columnB: string, result: object }}
 */
export function executePearsonChiSquare(data, columnA, columnB, chisqTest) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("A column-oriented dataset is required.");
  }
  if (typeof columnA !== "string" || !columnA || typeof columnB !== "string" || !columnB) {
    throw new TypeError("Two selected column names are required.");
  }
  if (columnA === columnB) throw new Error("Select two distinct categorical columns.");
  const x = data[columnA];
  const y = data[columnB];
  if (!Array.isArray(x) || !Array.isArray(y)) throw new Error("A selected categorical column is unavailable.");
  if (x.length !== y.length) throw new Error("Selected categorical columns have different row counts.");
  if (typeof chisqTest !== "function") throw new TypeError("The pinned rStats.js chisqTest export is unavailable.");

  const result = chisqTest(x.map(factorValue), y.map(factorValue), { correct: true });
  if (!result || typeof result !== "object") throw new TypeError("rStats.js chisqTest returned an invalid result.");
  return { methodId: "pearson-chi-square-independence", columnA, columnB, result };
}
