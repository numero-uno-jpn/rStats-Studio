import { formulaContrasts, formulaLevels, orderedLevels } from '../../services/data-definitions.js';
import { modelOrder, shownOrder } from '../../services/factor-orders.js';
import { buildCalibrationPlotData } from '../shared.js';
import { toAnalysisData } from '../../services/analysisData.js';
import { variableChecks } from '../require-variables.js';

export async function run({ api, executionDataset, executionLocale, getOption, locale, rs, t }) {
  let result;
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const response = check.variable('glmResponseVariable', 'glmResponse', { numeric: true });
  const observed = executionDataset.rows.map((row) => row[response.name]).filter((value) => value !== null && value !== '' && Number.isFinite(Number(value))).map(Number);
  if (!observed.length) check.noValues(response, 'glmResponse');
  if (['binomial', 'quasibinomial'].includes(getOption('glmFamily')) && !/\bcbind\s*\(/i.test(getOption('glmFormula')) && (observed.some((value) => value !== 0 && value !== 1) || new Set(observed).size !== 2)) throw new Error(t('glmBinaryRequired'));
  if (['poisson', 'quasipoisson', 'negative.binomial'].includes(getOption('glmFamily')) && observed.some((value) => value < 0 || !Number.isInteger(value))) throw new Error(t('glmCountRequired'));
  const theta = Number(getOption('glmTheta'));
  if (getOption('glmFamily') === 'negative.binomial' && !(theta > 0 && Number.isFinite(theta))) throw new Error(t('glmThetaInvalid'));
  const power = Number(getOption('glmPower'));
  if (getOption('glmLink') === 'power' && !Number.isFinite(power)) throw new Error(t('glmPowerInvalid'));
  if (['Gamma', 'inverse.gaussian'].includes(getOption('glmFamily')) && observed.some((value) => value <= 0)) throw new Error(t('glmPositiveRequired'));
  if (!getOption('glmFormula').trim()) throw new Error(t('glmFormulaRequired'));
  const { data, keyFor: analysisKeyFor } = toAnalysisData(executionDataset);
  const startText = String(getOption('glmStart') || '').trim();
  const start = startText ? startText.split(/[;,\s]+/).filter(Boolean).map(Number) : undefined;
  if (start && start.some((value) => !Number.isFinite(value))) throw new Error(t('glmStartInvalid'));
  const epsilon = Number(getOption('glmEpsilon'));
  const maxit = Number(getOption('glmMaxit'));
  if (!(epsilon > 0 && Number.isFinite(epsilon))) throw new Error(t('glmEpsilonInvalid'));
  if (!(Number.isInteger(maxit) && maxit > 0)) throw new Error(t('glmMaxitInvalid'));
  const levelsText = String(getOption('glmLevels') || '').trim();
  let levels;
  if (levelsText) {
    try { levels = JSON.parse(levelsText); } catch { throw new Error(t('glmLevelsInvalid')); }
    if (!levels || typeof levels !== 'object' || Array.isArray(levels)
      || Object.values(levels).some((values) => !Array.isArray(values) || values.some((value) => typeof value !== 'string'))) {
      throw new Error(t('glmLevelsInvalid'));
    }
  }
  // Each factor of the formula: the order kept for it, completed with the categories that came later (as the form shows
  // it), or else the order defined for the column. The order of one factor does not touch the others.
  const formulaTerms = new Set(String(getOption('glmFormula') || '').split(/[^A-Za-z0-9_.]+/));
  for (const variable of executionDataset.variables) {
    const alias = analysisKeyFor(variable.id);
    if (variable.id === response.id || !formulaTerms.has(alias)) continue;
    const kept = Array.isArray(levels?.[alias]) ? levels[alias] : null;
    // A list of levels would make categories of a measurement (an order defined before its scale was changed).
    // Written as factor(v3) it is meant as one, and the order kept for it holds.
    const measured = variable.role === 'continuous' && ['number', 'integer'].includes(variable.type);
    if (measured && !(kept && new RegExp(`\\bfactor\\s*\\(\\s*${alias}\\s*\\)`).test(getOption('glmFormula')))) {
      if (kept) delete levels[alias];
      continue;
    }
    if (!kept && !variable.levels?.length) continue;
    levels ??= {};
    levels[alias] = shownOrder(kept, modelOrder(variable, executionDataset.rows.map((row) => row[variable.name])));
  }
  if (levels) levels = formulaLevels(getOption('glmFormula'), levels);
  const contrasts = {};
  if (getOption('glmFactorContrast')) {
    for (const variable of executionDataset.variables) {
      if (variable.id !== response.id && (['factor', 'text'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role))) {
        const alias = analysisKeyFor(variable.id);
        contrasts[alias] = getOption('glmFactorContrast');
      }
    }
  }
  const formulaContrast = formulaContrasts(getOption('glmFormula'), contrasts);
  const family = getOption('glmFamily') === 'quasi'
    ? { family: 'quasi', variance: getOption('glmQuasiVariance') }
    : getOption('glmFamily') === 'negative.binomial'
      ? { family: 'negative.binomial', theta }
      : getOption('glmFamily');
  const link = getOption('glmLink') === 'power' ? { power } : getOption('glmLink');
  const glmOptions = {
    family, link, naAction: getOption('glmNaAction'), epsilon, maxit,
    ...(getOption('glmWeights') ? { weights: analysisKeyFor(getOption('glmWeights')) } : {}),
    ...(getOption('glmOffset') ? { offset: analysisKeyFor(getOption('glmOffset')) } : {}),
    ...(start ? { start } : {}), ...(Object.keys(formulaContrast).length ? { contrasts: formulaContrast } : {}), ...(levels ? { levels } : {}),
  };
  const fit = rs.glm(getOption('glmFormula'), data, glmOptions);
  const summary = rs.glmSummary(fit);
  const pivots = fit.qr?.pivot?.slice(0, summary.estimate.length) || summary.estimate.map((_, index) => index);
  const confidence = Number(getOption('glmConfidence'));
  if (getOption('glmShowConfint') && !(confidence > 0 && confidence < 1)) throw new Error(t('glmConfidenceInvalid'));
  const dispersionText = String(getOption('glmDispersion') ?? '').trim();
  const dispersion = dispersionText ? Number(dispersionText) : undefined;
  if (dispersionText && getOption('glmShowAnova') && !(dispersion > 0 && Number.isFinite(dispersion))) throw new Error(t('glmDispersionInvalid'));
  let confint = null, confintError = '';
  if (getOption('glmShowConfint')) {
    try { confint = api.tests.glmConfint(fit, { parm: pivots, level: confidence, test: getOption('glmConfintTest') }); }
    catch (error) { confintError = error.message || String(error); }
  }
  let anova = null, anovaError = '';
  if (getOption('glmShowAnova')) {
    try {
      const anovaOptions = {
        ...(getOption('glmAnovaTest') === 'default' ? {} : { test: getOption('glmAnovaTest') === 'none' ? false : getOption('glmAnovaTest') }),
        ...(dispersion === undefined ? {} : { dispersion }),
      };
      anova = api.tests.glmAnova(fit, anovaOptions);
    } catch (error) { anovaError = error.message || String(error); }
  }
  const calibration = buildCalibrationPlotData(fit.fittedValues, fit.y, rs);
  result = { kind: 'glm', values: summary, fit, confint, confintError, anova, anovaError, calibrationData: calibration.points, calibrationSmooth: calibration.smooth };
  return result;
}
