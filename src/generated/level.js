// The confidence level of the intervals beside the result of a generated analysis whose function has no setting for it: `confidence`
// of the form state. It is no argument of the function, and nothing is kept when it is the usual one.
export const USUAL_LEVEL = 0.95;
export const levelOf = (state) => (state?.confidence === undefined ? USUAL_LEVEL : Number(state.confidence));
