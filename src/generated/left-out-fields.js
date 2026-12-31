// Settings of a function that change nothing in what Studio shows, or say the same as another setting beside them: the forms
// leave them out, and the function decides as it does without them (docs/UI_SPECIFICATION.ja.md §95).
const STEPS = ['level', 'levelPredict', 'levelHetstat', 'methodTauCi'].map((name) => `options.${name}`);

export const LEFT_OUT_FIELDS = {
  // The confidence level says the same, and one of the two is ignored.
  tost: ['options.alpha'],
  ICC: ['options.alpha'],
  // The table of steps has the combined result only, tau² and I² without intervals.
  metacum: STEPS,
  metainf: STEPS,
  // No intervals in the table.
  survreg: ['options.confLevel'],
  pairwiseWilcoxTest: ['options.tolRoot'],
  // Slopes stay on the scale used for fitting; every pair is compared.
  emtrends: ['options.type'],
  pairs: ['options.ref'],
  // Ways of calculating that lead to the same numbers, or that this calculation does not have.
  loess: ['options.traceHat'],
  rmaMv: ['options.sparse'],
  structTS: ['abstol', 'type', 'alpha', 'beta', 'gamma', 'temp', 'tmax'].map((name) => `options.optimControl.${name}`),
};
