// With the exact test of a proportion: rStats.js's text of the test (the table is shown beside it either way).
export function format(result, code, { api, options }) {
  return api.formatResult(result.proportionTest?.values ?? result.values, code, options);
}
