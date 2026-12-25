/** Formatted output for one locale: rStats.js format() of the matching or the weights, of the balance with the names of the columns, and of the models of the outcome. */
export function format({ adjusted, design, outcomeFits = [], values }, code, { api }) {
  const names = design.terms.map((term) => term.name);
  // The propensity score is the first row for weights that have one.
  const rows = values.rows.length > names.length ? [...values.rows.slice(0, values.rows.length - names.length), ...names] : names;
  return [adjusted, { ...values, rows }, ...outcomeFits].map((part) => api.formatResult(part, code)).join('\n\n');
}
