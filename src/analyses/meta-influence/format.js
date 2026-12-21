/** Formatted output for one locale (see analyses/registry.js): rStats.js format(), the leave-one-out table. */
export function format(result, code, { api, options }) {
  return api.formatResult(result.kind === 'meta-influence' ? result.influence : result.values, code, options);
}
