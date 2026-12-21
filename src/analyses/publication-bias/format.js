/** Formatted output for one locale (see analyses/registry.js): rStats.js format() of the bias test and of the trim-and-fill fit (only the fit takes the exponentiate option). */
export function format(result, code, { api, options }) {
  return [api.formatResult(result.values, code), result.trimfill && api.formatResult(result.trimfill, code, options)].filter(Boolean).join('\n\n');
}
