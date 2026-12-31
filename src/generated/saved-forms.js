// Generated forms as earlier versions saved them, brought to the form of now without the metadata, so that the settings of a
// card can be compared with those on the screen before the form is there (services/added-settings.js).

// Settings whose default goes by the data or by another setting, though rstats-ui gives one value for it ("inverse" as the link
// of every family). rstats-ui does not pass a value that is the default, so that this one, chosen, was not calculated with.
// Without a default (definition.js), what is chosen is passed. The value here is that of rstats-ui. tests/generated-settings.test.js
export const NO_SINGLE_DEFAULT = {
  betareg: { 'options.linkPhi': 'identity' }, contrast: { 'options.ref': 1 }, coxphResiduals: { 'options.weighted': true },
  emtrends: { 'options.deltaVar': 0.001 }, glmer: { 'options.link': 'inverse' }, jointTests: { 'options.covReduce': 'mean' },
  lowess: { 'options.delta': 1 }, pmvnorm: { 'options.maxpts': 1000000 }, pmvt: { 'options.maxpts': 1000000 }, qcc: { 'options.stdDev': 'UWAVE-R' },
  qmvnorm: { 'options.abseps': 0.000001, 'options.maxpts': 1000000 }, qmvt: { 'options.abseps': 0.000001, 'options.maxpts': 1000000 },
  smoothSpline: { 'options.tol': 0.000001 }, vcovCL: { 'options.type': 'HC1' },
};
// Choices that are numbers, saved as words before.
const NUMBERS = { quantile: ['options.type'], IQR: ['options.type'] };
// The significance level, which these forms had beside the confidence level: it was used instead of it, in ICC unless it was the default.
const ALPHA = { tost: null, ICC: 0.05 };
export const isNumeric = (value) => typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value));

function withoutAlpha(fn, state) {
  if (!Object.hasOwn(ALPHA, fn) || state.values['options.alpha'] === undefined) return state;
  const { 'options.alpha': alpha, ...values } = state.values;
  const used = typeof alpha === 'number' && alpha > 0 && alpha < 1 && alpha !== ALPHA[fn];
  return { ...state, values: used ? { ...values, 'options.confLevel': Number((1 - alpha).toPrecision(12)) } : values };
}

/** The state of the form of `fn`; the same object when there is nothing to change. */
export function savedForm(fn, given) {
  if (!given?.values) return given;
  const state = withoutAlpha(fn, given);
  const wrong = Object.hasOwn(NO_SINGLE_DEFAULT, fn) && !state.chosenOnly ? NO_SINGLE_DEFAULT[fn] : null;
  const words = (Object.hasOwn(NUMBERS, fn) ? NUMBERS[fn] : []).filter((path) => isNumeric(state.values[path]));
  if (!wrong && !words.length) return state;
  const values = { ...state.values };
  // A form of before held the one default without anybody having chosen it, and it was calculated without it.
  for (const [path, value] of Object.entries(wrong ?? {})) if (Object.is(values[path], value)) delete values[path];
  for (const path of words) values[path] = Number(values[path]);
  return { ...state, values, ...(wrong ? { chosenOnly: true } : {}) };
}

/** `generatedForms` of a card or a work: { 'rs:<fn>': state }. */
export const savedForms = (forms) => Object.fromEntries(Object.entries(forms).map(([section, state]) => [section, savedForm(section.replace(/^rs:/, ''), state)]));
