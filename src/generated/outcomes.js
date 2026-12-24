// What the functions of rStats.js give back or do that a reader of the result cannot make anything of as it is.

/** A step function (the empirical distribution) as its values at the observations: shown, and kept in a saved work. */
export function readable(value, given = []) {
  const [sample] = given;
  if (typeof value !== 'function' || !Array.isArray(sample)) return value;
  const x = [...new Set(sample.filter(Number.isFinite))].sort((a, b) => a - b);
  return { x, 'F(x)': x.map((at) => value(at)) };
}

/** Whether missing values were given to a function that can leave them out but was not told to (options.naRm). */
export function keepsMissing(definition, values) {
  const control = definition.controls.find((item) => item.path === 'options.naRm');
  if (!control || (values['options.naRm'] ?? control.defaultValue) === true) return false;
  return Object.values(values).some((value) => Array.isArray(value) && value.flat().some((item) => Number.isNaN(item)));
}
