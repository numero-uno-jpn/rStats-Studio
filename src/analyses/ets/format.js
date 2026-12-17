/** Formatted output for one locale (see analyses/registry.js): rStats.js format(), the fit and its forecast. */
export function format(result, code, { api }) {
  return [result.values, result.forecast].filter(Boolean).map((value) => api.formatResult(value, code)).join('\n\n');
}
