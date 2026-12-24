// The settings of the calculation (lme4's `control`) for a mixed model: most are taken without any effect, and the others only
// decide which odd data stop it. None of them is asked for.
export const MIXED_CONTROL = [
  'optimizer', 'restart_edge', 'boundary.tol', 'calc.derivs', 'use.last.params', 'sparseX', 'standardize.X', 'autoscale',
  'check.nobs.vs.rankZ', 'check.nobs.vs.nlev', 'check.nlev.gtreq.5', 'check.nlev.gtr.1', 'check.nobs.vs.nRE', 'check.rankX', 'check.scaleX', 'check.formula.LHS', 'check.conv.nobsmax', 'check.conv.nparmax', 'check.conv.grad', 'check.conv.hess', 'check.conv.singular', 'check.response.not.const',
  'optCtrl', 'mod.type', 'tolPwrss', 'compDev', 'nAGQ0initStep',
].map((name) => `options.control.${name}`);
