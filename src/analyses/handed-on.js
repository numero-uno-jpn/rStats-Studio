// The fitted model in a result that other analyses go on from (residuals, predictions, …): that of a generated analysis whose
// binding says `fits`, or of one with a form of its own. Without Vue: the worker uses it too.
import { bindingFor } from '../generated/catalog.js';

const MULTIVARIATE = { 'multivariate-cluster': 'hclust', 'multivariate-lda': 'lda', 'multivariate-manova': 'manova', 'multivariate-ca': 'ca' };
const values = (fn) => (result) => [fn, result.values];
/** Section → (result) → [the function that made the model, the model], or null. */
const MADE = {
  regression: (result) => ({ 'ordinal-regression': ['polr', result.fit], regression: ['lm', result.values] })[result.kind],
  glm: (result) => ['glm', result.fit],
  coxph: values('coxph'),
  meta: (result) => (result.kind === 'meta' ? ['metagen', result.values] : null),
  'meta-regression': values('metareg'),
  'network-meta': values('netmeta'),
  decomposition: (result) => (result.method === 'mstl' ? ['mstl', result.values] : null),
  // forecastArima, not arima: what reads the latter knows neither the transformation nor the drift.
  arima: (result) => [result.mode === 'auto' ? 'autoArima' : 'forecastArima', result.values],
  ets: values('ets'),
  cuminc: values('cuminc'),
  multivariate: (result) => (MULTIVARIATE[result.kind] ? [MULTIVARIATE[result.kind], result.values] : null),
};
/** The analysis with a form of its own that is named where a result of the function is asked for: only where its first settings give one (ARIMA starts with orders given by hand). */
const NAMED = {
  lm: 'regression', glm: 'glm', coxph: 'coxph', metagen: 'meta', metareg: 'meta-regression', netmeta: 'network-meta',
  mstl: 'decomposition', forecastArima: 'arima', ets: 'ets', cuminc: 'cuminc',
};

/** Whether results of a section may hold such a model. */
export const mayHandOn = (section) => Boolean(bindingFor(section)?.fits) || Object.hasOwn(MADE, section);

/**
 * { fn, value, robust } of a record ({ section, result }), or null. `robust`: its table has robust errors, which the model itself
 * does not. A model of data the analysis made itself (`ownData`) is not handed on: calculated again from the columns, as the
 * comparison of models does, it would be another one. `handed`: a record that carries the model alone (useAnalysisNotebook.js jobOf).
 */
export function handedOn(record) {
  const result = record?.result;
  if (!result) return null;
  if (record.handed) return { fn: record.handed, value: result.values, robust: false };
  const binding = bindingFor(record.section);
  const [fn, value] = (binding ? binding.fits && [binding.fn, result.values] : !result.ownData && Object.hasOwn(MADE, record.section) && MADE[record.section](result)) || [];
  return value ? { fn, value, robust: Boolean(!binding && result.robust) } : null;
}

/** The section to run for a result of this function, or null. */
export const makerOf = (fn) => NAMED[fn] ?? (bindingFor(`rs:${fn}`)?.fits ? `rs:${fn}` : null);
