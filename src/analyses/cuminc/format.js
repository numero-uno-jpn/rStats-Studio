/** Formatted output for one locale (see analyses/registry.js): rStats.js format(), the fit and, when times were asked for, its estimates at those times. */
export function format(result, code, { api }) {
  return [result.values, result.timepoints].filter(Boolean).map((value) => api.formatResult(value, code)).join('\n\n');
}
