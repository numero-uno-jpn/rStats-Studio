// The names of the choices of a generated form. rstats-ui's own label comes first; a choice it only has the code word for
// ("only0", "knha") gets Studio's (i18n/options/generated.js, or the words of the dedicated screens). Its explanation (`note`)
// is that of the same words on a dedicated screen.

// setting (or function.setting) → the choices of a dedicated screen that mean the same
const SHARED = {
  adjust: ['emmAdjust', 'nonparametricAdjust'], crossAdjust: ['emmAdjust', 'nonparametricAdjust'], weights: 'regressionEmmWeights', alternative: 'alternative', confType: 'survivalConfType', correct: 'nonparametricCorrect', family: 'glmFamily', ic: 'modelCriterion',
  lagMethod: 'modelCriterion', link: ['glmLink', 'ordinalMethod'], linkPhi: 'glmLink', regrid: 'glmLink', transform: 'glmLink', measure: 'metaBinaryMeasure', sm: 'metaBinaryMeasure', methodIncr: 'metaBinaryTo', to: 'metaBinaryTo',
  methodRandomCi: 'metaRandomCiMethod', methodTau: 'metaTauMethod', methodTauCi: 'metaTauCiMethod', naAction: 'na', optCrit: 'etsOptCrit', seasonalTest: 'seasonalDiffTest', ties: 'coxTies', initial: 'smoothingInitial',
  wtNuis: 'regressionEmmWeights', pAdjustMethod: ['emmAdjust', 'nonparametricAdjust'], stdDev: 'qualityStdDev', arMethod: 'spectrumArMethod',
  'pAdjust.method': ['emmAdjust', 'nonparametricAdjust'], 'kmeans.algorithm': 'multivariateKmeansAlgorithm', 'rmaMv.dist': 'distance', 'dist.method': 'distance', 'hclust.method': 'multivariateLinkage',
  'ar.method': 'spectrumArMethod', 'specAr.method': 'spectrumArMethod', 'arima.method': 'arimaMethod', 'forecastArima.method': 'arimaMethod', 'rma.method': 'metaTauMethod', 'rmaMv.method': 'metaTauMethod',
  'metabin.method': 'metaBinaryMethod', 'metainc.method': 'metaBinaryMethod', 'metabias.method': 'metaBiasMethod', 'polr.method': 'ordinalMethod', 'spectrum.method': 'spectrumMethod', 'dunnTest.method': ['emmAdjust', 'nonparametricAdjust'],
  'autoArima.test': 'unitRootTest', 'ndiffs.test': 'unitRootTest', 'nsdiffs.test': 'seasonalDiffTest', 'caCoord.type': 'multivariateCaCoordinateType', 'qcc.type': 'qualityQccType',
};
// setting → the settings of generated.js with the same choices
const SAME = {
  'pwrTTest.type': 'powerTTest.type', ...Object.fromEntries(['h', 'd', 'f', 'f2', 'w', 'r'].map((name) => [name, 'size'])),
  'smoothRoc.kernel': 'density.kernel', 'ciCoords.x': 'coords.x', interaction: 'contrast.method', transform: 'regrid', sm: 'measure', bootCiType: 'boot', bootType: 'boot', colsVary: 'vary', namesVary: 'vary', lDegree: 'degree', sDegree: 'degree', tDegree: 'degree', seasonal: 'type',
  'multiclassRoc.direction': 'roc.direction', 'rocTest.direction': 'roc.direction', 'loess.family': 'smooth.family', 'loessSmooth.family': 'smooth.family', 'aovEz.type': 'Anova.type',
  ...Object.fromEntries(['betaregResiduals', 'loglmResiduals', 'glmResiduals', 'glmRstandard', 'survregResiduals', 'coxphResiduals', 'lmRstandard'].map((fn) => [`${fn}.type`, 'residual'])),
};
// Settings whose choices have the names of a dedicated screen but another meaning there: its explanations would mislead.
const OTHER_MEANING = new Set(['link', 'linkPhi', 'regrid', 'transform', 'loess.family', 'loessSmooth.family', 'hclust.method', 'metabin.method', 'metainc.method']);
// Other spellings of a choice that is listed too, and choices that the form cannot fill: offered only while one is the saved value.
const SPELLINGS = {
  alternative: ['two', 'l', 'g'], confType: ['p', 'a', 'n', 'log-', 'logi'], correct: ['0'], Rscale: ['false', 'true', '0', '1', '2', '3'], dist: ['loggaussian'],
  side: ['2', 'left', 'right', 'both', '+', '-', '<', '>', 'equivalence', '=', '!=', 'two-sided', 'noninferiority', 'nonsuperiority'], what: ['AUC'], scaleEst: ['proposal 2'], bestMethod: ['topleft'], pAdjustMethod: ['fdr'],
  'pAdjust.method': ['fdr'], 'glmnet.family': ['multinomial'], 'contrast.method': ['trt.vs.ctrl1', 'dunnett'], interaction: ['trt.vs.ctrl1', 'dunnett'], breaks: ['Freedman-Diaconis'], 'trimfill.side': [], 'lmerAnova.type': ['1', '2', '3'], 'Anova.type': ['II', 'III'], 'survregPredict.type': ['linear', 'link'], 'vcovHC.type': ['HC'], 'vcovCL.type': ['HC'], 'glmAnova.test': ['LRT'],
};

/**
 * The choices of a control as { value, label, note }, with a name in the language of `O` (optionText) where there is one.
 * `control.offered`: those that work with the data this form takes (a binding's `offered`), and the saved value.
 */
export function choiceNames(control, fn, O, current) {
  const setting = control.path.split('.').at(-1);
  const own = `${fn}.${setting}`;
  const sets = [`gen.${own}`, SAME[own] && `gen.${SAME[own]}`, ...[SHARED[own]].flat(), `gen.${setting}`, SAME[setting] && `gen.${SAME[setting]}`, ...[SHARED[setting]].flat()].filter(Boolean);
  const other = new Set(SPELLINGS[own] ?? SPELLINGS[setting] ?? []);
  const kept = String(current ?? control.defaultValue ?? '');
  const all = control.choices ?? (control.options ?? control.acceptedValues ?? []).map((value) => ({ value }));
  const offers = (code) => !other.has(code) && (!control.offered || control.offered.includes(code));
  return all.filter((choice) => offers(String(choice.value)) || String(choice.value) === kept).map((choice) => {
    const code = String(choice.value);
    const words = OTHER_MEANING.has(setting) || OTHER_MEANING.has(own) ? undefined : sets.map((set) => O(`choice.${set}.${code}.note`)).find(Boolean);
    const note = words ? { note: words } : {};
    if (choice.label !== undefined && String(choice.label) !== code) return { value: choice.value, label: choice.label, ...note };
    const name = sets.map((set) => O(`choice.${set}.${code}`)).find(Boolean);
    if (!name || name.includes(code)) return { value: choice.value, label: name ?? code, ...note };
    // An abbreviation used in papers (REML, HC3) stays beside the name.
    if (/^(?!EQU$|MET$|SMD$|SD$|MR$)[A-Z][A-Z\d]{1,5}m?$/.test(code)) return { value: choice.value, label: `${name} (${code})`, ...note };
    return { value: choice.value, label: name, ...note };
  });
}
