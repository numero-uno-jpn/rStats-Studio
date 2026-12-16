/** Formatted output for one locale (see analyses/registry.js): rStats.js format() of each result object. */
export function format(result, code, { api }) {
  return [result.values, result.comparison].filter(Boolean).map((part) => api.formatResult(part, code)).join('\n\n');
}
