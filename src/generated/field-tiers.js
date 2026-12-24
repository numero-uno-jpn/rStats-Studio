// Where a setting of a generated form is shown, by its name (docs/UI_SPECIFICATION.ja.md §48): 'basic' is always in sight,
// 'more' is folded, 'tuning' (how the numbers are found, not what is asked) is folded once more inside it. A binding
// overrides it with `basic: [paths]` or `more: [paths]`. Settings that must be filled in are always in sight.
const words = (text) => new Set(text.trim().split(/\s+/));

// What a paper reports about the method: the question, the error rates, the model.
const BASIC = words(`
  alternative tail sides hypothesis side mu null rho0 nullOddsRatio margin delta threshold lowEqbound highEqbound low high eqb eqboundType
  paired varEqual welch method type test model family link measure sm kind dist distribution estimand
  confLevel level ci confInt confidenceLevel levelMa alpha sigLevel power adjust pAdjustMethod
  n n1 n2 k h d w f u v es p1 p2 sd ratio
  frequency lag order seasonal centers nClasses nfactors
  mean stdDev sigma df df1 df2 ncp lowerTail shape rate scale location min max size prob
`);
// Columns that belong to the design; the others (weights, offsets) are extras.
const BASIC_COLUMNS = words('dv between within observed match id by strata cluster blocks group subgroup event waves time1 time2 newdata ai bi ci di mods studlab outcome player1 player2');
const TUNING = words(`
  tol tolerance eps epsilon reltol abstol gtol abseps relTolerance tolInverse tolerChol tolerInf tolRoot timefix maxit maxiter maxIter iterMax iter iterate iterations niter maxpts
  steps step minFactor warnOnly scaleOffset start init initTheta vinit sigma2Init tau2Init rhoInit gamma2Init phiInit startP startQ startSeasonalP startSeasonalQ lStart bStart sStart
  nmax control parscale fnscale ndeps lmm factr pgtol temp tmax nAGQ sparse rngSeed seed nsoln thresh fdev devmax dfmax pmax nmodels approximation optlevel
  gcvpen fp convergence acc laplace checkpd refit nMax restrict nlambda lambdaMinRatio warnOutside warnLargeN warnSmallN outerOk collapseTerms
  cell surface statistics traceHat evaluation evaluationPoints singularOk sJump tJump lJump inner outer transformPars nCond hessian
`);

const lastPart = (path) => path.split('.').at(-1);

/** 'basic', 'more' or 'tuning'. `column`: whether the setting is filled with columns of the data. */
export function tierOf(control, overload, { column = false } = {}) {
  if (control.required || !control.path.includes('.') || overload.basic?.includes(control.path)) return 'basic';
  if (overload.more?.includes(control.path)) return 'more';
  const name = lastPart(control.path);
  if (column) return BASIC_COLUMNS.has(name) ? 'basic' : 'more';
  return control.path.includes('.control.') ? 'tuning' : BASIC.has(name) ? 'basic' : TUNING.has(name) ? 'tuning' : 'more';
}

/** The controls of a form by tier, each in the order given. A form is never empty: without a basic one, the others are in sight. */
export function tiersOf(controls, overload, isColumn) {
  const tiers = { basic: [], more: [], tuning: [] };
  for (const control of controls) tiers[tierOf(control, overload, { column: isColumn(control) })].push(control);
  if (!tiers.basic.length && !overload.formula) return { basic: tiers.more.length ? tiers.more : tiers.tuning, more: [], tuning: tiers.more.length ? tiers.tuning : [] };
  return tiers;
}
