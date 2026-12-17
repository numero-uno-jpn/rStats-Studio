/** Formatted output for one locale (see analyses/registry.js): rStats.js format(), the fit and its summary. */
export function format(result, code, { api }) {
  return result.kind === 'glm'
    ? api.formatResult(result.fit, code) + '\n\n' + api.formatResult(result.values, code)
    : api.formatResult(result.values, code);
}
