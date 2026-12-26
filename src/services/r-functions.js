// How the calls of the engine are written in R (analysis-code.js). Only functions whose result was compared with R
// belong here (tests/fixtures/r-code/README.md); any other is named in the code as having no R code yet.
// A function gets { args: [R text], nodes, options: { name: node }, write } and gives { code, needs: [packages], ignored: [settings] }.

/**
 * `names`: setting of the engine → argument of R. A function there gives the whole argument from (R text, node); `null`: of no
 * consequence in R. With any other setting R would calculate something else: no code is given then, and the comment names the setting.
 */
function argumentsOf(options, names, write) {
  const written = [];
  const ignored = [];
  for (const [key, node] of Object.entries(options)) {
    // The order of the categories is given to the columns themselves.
    if (key === 'levels' || names[key] === null || (node.kind === 'value' && node.value === null)) continue;
    const name = names[key];
    if (!name) { ignored.push(key); continue; }
    const text = typeof name === 'function' ? name(write(node), node) : `${name} = ${write(node)}`;
    if (text) written.push(text);
  }
  return { written, ignored };
}
const of = (name, names = {}, { needs = [], fixed = [], positional = (args) => args } = {}) => ({ args, nodes, options, write }) => {
  const { written, ignored } = argumentsOf(options, names, write);
  const first = positional(args, options, write, nodes);
  return first && { code: `${name}(${[...first, ...written, ...fixed].join(', ')})`, needs, ignored };
};

// Ordered categories are taken as their numbers.
const ofNumbers = (name, names) => of(name, names, { positional: ([first, ...rest], options, write, nodes) => [nodes[0].kind === 'codes' ? `as.integer(${first})` : first, ...rest] });

const TEST = { alternative: 'alternative', confLevel: 'conf.level' };
const FAMILIES = { gaussian: 'gaussian', binomial: 'binomial', poisson: 'poisson', Gamma: 'Gamma', gamma: 'Gamma', 'inverse.gaussian': 'inverse.gaussian', quasibinomial: 'quasibinomial', quasipoisson: 'quasipoisson' };
const byFormula = (args, options, write, nodes) => nodes[0].kind === 'formula' && [args[0], ...(args[1] ? [`data = ${args[1]}`] : [])];
const yByGroup = ([y, g]) => [`${y} ~ ${g}`];
const surv = (args) => `survival::Surv(${args[0]}, ${args[1]})`;
// A series with its period; `frequency` belongs to the series in R.
const series = (args, options, write) => [options.frequency ? `ts(${args[0]}, frequency = ${write(options.frequency)})` : args[0], ...args.slice(1)];
const META = {
  methodTau: 'method.tau', methodTauCi: 'method.tau.ci', methodRandomCi: 'method.random.ci', level: 'level', levelMa: 'level.ma',
  levelPredict: 'level.predict', levelHetstat: 'level.hetstat', studlab: 'studlab', sm: 'sm',
};
const wald = (level) => (args, options, write) => [args[0], ...(options[level] ? [`level = ${write(options[level])}`] : [])];

export const R_FUNCTIONS = {
  // Descriptive statistics
  mean: ofNumbers('mean'), sd: ofNumbers('sd'), variance: ofNumbers('var'), median: ofNumbers('median'), mad: ofNumbers('mad'), IQR: ofNumbers('IQR'), quantile: ofNumbers('quantile', { type: 'type' }),
  boxplotStats: of('boxplot.stats', { doConf: 'do.conf', coef: 'coef' }), table: of('table', { useNA: 'useNA' }),
  skewness: of('e1071::skewness', { type: 'type' }, { needs: ['e1071'] }), kurtosis: of('e1071::kurtosis', { type: 'type' }, { needs: ['e1071'] }),
  // Tests
  shapiroTest: of('shapiro.test'), lillieTest: of('nortest::lillie.test', {}, { needs: ['nortest'] }), cvmTest: of('nortest::cvm.test', {}, { needs: ['nortest'] }),
  sfTest: of('nortest::sf.test', {}, { needs: ['nortest'] }), adTest: of('nortest::ad.test', {}, { needs: ['nortest'] }),
  grubbsTest: of('outliers::grubbs.test', { twoSided: 'two.sided' }, { needs: ['outliers'] }),
  tTest: of('t.test', { ...TEST, mu: 'mu', paired: 'paired', varEqual: 'var.equal' }),
  wilcoxTest: of('wilcox.test', { ...TEST, mu: 'mu', paired: 'paired', exact: 'exact', correct: 'correct', confInt: 'conf.int', tolRoot: null }),
  varTest: of('var.test', { ...TEST, ratio: 'ratio' }),
  onewayTest: of('oneway.test', { varEqual: 'var.equal' }, { positional: yByGroup }),
  kruskalTest: of('kruskal.test'), bartlettTest: of('bartlett.test'), flignerTest: of('fligner.test'),
  tukeyTest: of('PMCMRplus::tukeyTest', {}, { needs: ['PMCMRplus'] }),
  gamesHowellTest: of('PMCMRplus::gamesHowellTest', {}, { needs: ['PMCMRplus'] }),
  kwAllPairsDunnTest: of('PMCMRplus::kwAllPairsDunnTest', { pAdjustMethod: 'p.adjust.method' }, { needs: ['PMCMRplus'] }),
  corTest: of('cor.test', { ...TEST, method: 'method', exact: 'exact', continuity: 'continuity' }),
  chisqTest: ({ args, options, write }) => {
    // The "N-1" test is not in chisq.test.
    if (options.nMinus1?.value) return null;
    const { written, ignored } = argumentsOf(options, { nMinus1: null, rescaleP: null, correct: 'correct', p: (text) => `p = ${text}, rescale.p = TRUE` }, write);
    return { code: `chisq.test(${[...args, ...written].join(', ')})`, ignored };
  },
  fisherTest: of('fisher.test', { ...TEST, or: 'or' }), mcnemarTest: of('mcnemar.test', { correct: 'correct' }),
  binomTest: of('binom.test', { ...TEST, p: 'p' }), propTest: of('prop.test', { ...TEST, p: 'p', correct: 'correct' }),
  cohensD: of('effectsize::cohens_d', { ci: 'ci', mu: 'mu', paired: 'paired', pooledSd: 'pooled_sd' }, { needs: ['effectsize'] }),
  etaSquared: of('effectsize::eta_squared', { partial: 'partial', ci: 'ci', alternative: 'alternative' }, { needs: ['effectsize'] }), omegaSquared: of('effectsize::omega_squared', { partial: 'partial', ci: 'ci', alternative: 'alternative' }, { needs: ['effectsize'] }),
  // Models
  lm: of('lm', { naAction: null, intercept: null, weights: 'weights' }, { positional: byFormula }),
  confint: of('confint', { level: 'level' }), lmRstandard: of('rstandard'), lmHatvalues: of('hatvalues'), lmCooksDistance: of('cooks.distance'),
  // Compared for linear models only: "const" of other models is scaled in another way.
  vcovHC: of('sandwich::vcovHC', { type: 'type' }, { needs: ['sandwich'], positional: (args, options, write, nodes) => nodes[0].call?.name === 'lm' && args }),
  coeftest: of('lmtest::coeftest', { vcov: 'vcov.', df: 'df' }, { needs: ['lmtest'] }), coefci: of('lmtest::coefci', { vcov: 'vcov.', level: 'level', df: 'df' }, { needs: ['lmtest'] }),
  glm: ({ args, nodes, options, write }) => {
    if (nodes[0].kind !== 'formula') return null;
    const { family, link, ...rest } = options;
    const name = FAMILIES[family?.value ?? 'gaussian'];
    if (!name) return null;
    const { written, ignored } = argumentsOf(rest, { naAction: null, epsilon: null, maxit: null, weights: 'weights', offset: 'offset' }, write);
    return { code: `glm(${[...byFormula(args, options, write, nodes), `family = ${name}(${link?.value ? `link = ${write(link)}` : ''})`, ...written].join(', ')})`, ignored };
  },
  glmSummary: of('summary'), glmAnova: of('anova', {}, { fixed: ['test = "Chisq"'] }), glmHatvalues: of('hatvalues'), glmCooksDistance: of('cooks.distance'),
  glmResiduals: of('residuals', {}, { positional: ([fit, type]) => [fit, ...(type ? [`type = ${type}`] : [])] }),
  coxph: ({ args, nodes, options, write, event }) => {
    if (nodes[0].kind !== 'formula') return null;
    const { written, ignored } = argumentsOf(options, { ties: 'ties', robust: 'robust', confLevel: null, naAction: null }, write);
    // Categories of the event: the engine takes the last one, R would read several events in them.
    const found = /^\s*Surv\(\s*([\p{L}.][\p{L}\p{N}._]*)\s*,\s*([\p{L}.][\p{L}\p{N}._]*)\s*\)/u.exec(nodes[0].value);
    const is = found && event(found[2]);
    const formula = is ? args[0].replace(is.split(' == ')[0], is) : args[0];
    return { code: `survival::coxph(${[formula, ...args.slice(1).map((text) => `data = ${text}`), ...written].join(', ')})`, needs: ['survival'], ignored };
  },
  glmConfint: ({ args, options, write }) => {
    const { test, level, parm, ...rest } = options;
    // R has the limits of the profile in confint(), those of Wald in confint.default().
    const name = { Wald: 'confint.default', wald: 'confint.default', LRT: 'confint', profile: 'confint' }[test?.value ?? 'LRT'];
    return name && { code: `${name}(${[...args, ...(level ? [`level = ${write(level)}`] : [])].join(', ')})`, ignored: Object.keys(rest) };
  },
  // Means of a model
  emmeans: of('emmeans::emmeans', { by: 'by', at: 'at', type: 'type', adjust: 'adjust', level: 'level', weights: 'weights' }, { needs: ['emmeans'] }),
  emtrends: of('emmeans::emtrends', { var: 'var', by: 'by', at: 'at', level: 'level' }, { needs: ['emmeans'] }),
  emmSummary: of('summary', { level: 'level', infer: 'infer', adjust: 'adjust', type: 'type' }), emmTest: of('emmeans::test', { joint: 'joint', adjust: 'adjust' }, { needs: ['emmeans'] }),
  contrast: of('emmeans::contrast', { ref: 'ref', interaction: 'interaction', by: 'by', adjust: 'adjust' }, { needs: ['emmeans'], positional: (args, options, write, nodes) => (nodes[1] && nodes[1].kind !== 'value' ? null : args) }),
  pairs: of('pairs', { adjust: 'adjust', reverse: 'reverse' }, { needs: ['emmeans'] }),
  coxZph: of('survival::cox.zph', { transform: 'transform', global: 'global' }, { needs: ['survival'] }),
  coxphResiduals: of('residuals', { type: 'type' }), survfitCoxph: of('survival::survfit', { confInt: 'conf.int', confType: 'conf.type' }, { needs: ['survival'] }),
  survfit: of('survival::survfit', { group: null, ctype: 'ctype', stype: 'stype', confType: 'conf.type', confInt: 'conf.int', rmean: null, scale: null }, {
    needs: ['survival'], positional: (args, options, write) => [`${surv(args)} ~ ${options.group ? write(options.group) : 1}`],
  }),
  survdiff: of('survival::survdiff', { rho: 'rho' }, { needs: ['survival'], positional: (args) => [`${surv(args)} ~ ${args[2]}`] }),
  lmer: of('lmerTest::lmer', { REML: 'REML', naAction: null }, { needs: ['lme4', 'lmerTest'], positional: byFormula }),
  lmerSummary: of('summary', { ddf: 'ddf' }), confintLmer: of('confint', { method: 'method', level: 'level' }),
  polr: of('MASS::polr', { method: 'method', naAction: null, maxit: null, reltol: null }, { needs: ['MASS'], positional: byFormula, fixed: ['Hess = TRUE'] }),
  polrSummary: of('summary'), clm: of('ordinal::clm', { link: 'link', naAction: null }, { needs: ['ordinal'], positional: byFormula }), clmSummary: of('summary'),
  polrConfint: ({ args, options, write }) => (options.method?.value === 'wald' ? { code: `confint.default(${wald('level')(args, options, write).join(', ')})` } : { code: `confint(${wald('level')(args, options, write).join(', ')})` }),
  // Several columns together
  prcomp: of('prcomp', { center: 'center', scale: 'scale.' }),
  dist: of('dist', { method: 'method', p: 'p', diag: null, upper: null, labels: null }), hclust: of('hclust', { method: 'method', labels: null }), cutree: of('cutree', { k: 'k', h: 'h' }), cmdscale: of('cmdscale', { k: 'k', eig: 'eig', add: 'add', xRet: null, labels: null }),
  // Meta-analysis
  metagen: of('meta::metagen', META, { needs: ['meta'] }), metabias: of('meta::metabias', { method: 'method.bias', methodBias: 'method.bias', kMin: 'k.min' }, { needs: ['meta'] }),
  metainf: of('meta::metainf', { pooled: 'pooled' }, { needs: ['meta'] }), metacum: of('meta::metacum', { pooled: 'pooled' }, { needs: ['meta'] }),
  trimfill: of('meta::trimfill', { ...Object.fromEntries(Object.keys(META).map((key) => [key, null])), maxiter: null }, { needs: ['meta'] }),
  rma: of('metafor::rma', { method: 'method', test: 'test', level: 'level' }, { needs: ['metafor'] }),
  // Time series
  acf: of('acf', { lagMax: 'lag.max', ci: null, naAction: null, frequency: null }, { fixed: ['plot = FALSE'] }), pacf: of('pacf', { lagMax: 'lag.max', naAction: null, frequency: null }, { fixed: ['plot = FALSE'] }),
  ndiffs: of('forecast::ndiffs', { test: 'test', alpha: 'alpha', type: 'type', maxD: 'max.d' }, { needs: ['forecast'] }),
  nsdiffs: of('forecast::nsdiffs', { frequency: null, test: 'test', maxD: 'max.D', alpha: 'alpha' }, { needs: ['forecast'], positional: series }),
  mstl: of('forecast::mstl', { frequency: null, sWindow: 's.window', robust: 'robust', lambda: 'lambda' }, { needs: ['forecast'], positional: series }),
  ets: of('forecast::ets', {
    frequency: null, model: 'model', damped: 'damped', ic: 'ic', nmse: 'nmse', optCrit: 'opt.crit', additiveOnly: 'additive.only', restrict: 'restrict',
    allowMultiplicativeTrend: 'allow.multiplicative.trend',
  }, { needs: ['forecast'], positional: series }),
  forecastEts: of('forecast::forecast', { h: 'h', level: 'level', biasadj: 'biasadj', seed: null }, { needs: ['forecast'] }),
  forecastArima: of('forecast::Arima', { frequency: null, order: 'order', seasonal: 'seasonal', method: 'method', includeMean: 'include.mean', includeDrift: 'include.drift' }, { needs: ['forecast'], positional: series }),
  autoArima: of('forecast::auto.arima', { frequency: null, ic: 'ic', stepwise: 'stepwise', approximation: 'approximation', seasonal: 'seasonal', maxP: 'max.p', maxQ: 'max.q', maxD: 'max.d', maxSeasonalP: 'max.P', maxSeasonalQ: 'max.Q', maxSeasonalD: 'max.D', maxOrder: 'max.order',
    startP: 'start.p', startQ: 'start.q', startSeasonalP: 'start.P', startSeasonalQ: 'start.Q', nmodels: 'nmodels', test: 'test', seasonalTest: 'seasonal.test', stationary: 'stationary',
    alpha: (text) => (text === '0.05' ? '' : `test.args = list(alpha = ${text})`), method: 'method', allowdrift: 'allowdrift', allowmean: 'allowmean' }, { needs: ['forecast'], positional: series }),
  stl: of('stl', { frequency: null, sWindow: 's.window', tWindow: 't.window', sDegree: 's.degree', tDegree: 't.degree', robust: 'robust' }, { positional: series }),
  ...Object.fromEntries([['naive', 'naive'], ['snaive', 'snaive'], ['ses', 'ses'], ['holt', 'holt'], ['hw', 'hw'], ['meanf', 'meanf'], ['rwf', 'rwf'], ['thetaf', 'thetaf']]
    .map(([name, inR]) => [name, of(`forecast::${inR}`, { frequency: null, h: 'h', level: 'level', drift: 'drift', damped: 'damped', seasonal: 'seasonal', initial: 'initial', exponential: 'exponential', alpha: 'alpha' }, { needs: ['forecast'], positional: series })])),
  forecastFromArima: of('forecast::forecast', { h: 'h', level: 'level' }, { needs: ['forecast'] }),
};
