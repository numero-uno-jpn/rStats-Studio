import { rowValues } from '../row-values.js';
import { modelInflation } from '../collinearity.js';
import { isFactor, mentions } from '../../services/formula-words.js';
import { formulaContrasts, formulaLevels, orderedLevels } from '../../services/data-definitions.js';
import { distinctValues, eventLevels, storedEventValue } from '../../services/event-coding.js';
import { optionText } from '../../i18n/options/index.js';
import { modelOrder, plainOrders } from '../../services/factor-orders.js';
import { buildCalibrationPlotData } from '../shared.js';
import { toAnalysisData } from '../../services/analysisData.js';
import { inputErrorCopy, variableChecks } from '../require-variables.js';
import { glmSubgroups } from './subgroups.js';
import { ratioOf } from './table.js';
import { loadRStatsArea } from '../../services/rstats.js';
import { hasAdditions, modelEffects } from '../model-effects.js';
import { robustErrors, robustVariance, withKnownClusters } from '../robust-errors.js';

export async function run({ api, executionDataset, executionLocale, executionOptions, getOption, locale, rs, t }) {
  let result;
  const O = optionText(executionLocale);
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const binary = ['binomial', 'quasibinomial'].includes(getOption('glmFamily'));
  const response = check.variable('glmResponseVariable', 'glmResponse');
  const inNumbers = ['number', 'integer'].includes(response.type);
  // A column that goes with the response, and is not the response itself.
  const besides = (option, label, needs = { numeric: true, optional: true }) => {
    const pair = variableChecks({ executionDataset, getOption, t: (key) => O(`label.${key}`) ?? t(key), executionLocale });
    pair.variable('glmResponseVariable', 'glmResponse');
    return pair.variable(option, label, needs);
  };
  // Each row a group: the response has the events, another column the total. The model is that of the shares, weighted by the totals.
  const totals = binary && inNumbers && getOption('glmTrialsVariable') ? besides('glmTrialsVariable', 'glmTrialsVariable') : null;
  if (!totals) besides('glmWeights', 'regressionWeights');
  besides('glmOffset', 'glmOffset');
  // Only a yes/no model can take words: which of the two is modelled was chosen in the form.
  // A Poisson model of a yes or no gives risk ratios (with robust errors: the modified Poisson regression).
  const kinds = distinctValues(executionDataset.rows, response.name);
  const counted = ['poisson', 'quasipoisson'].includes(getOption('glmFamily')) && !inNumbers && kinds.length === 2;
  if (!inNumbers && !binary && !counted) throw new Error(optionText(executionLocale)('glm.problem.words'));
  const observed = executionDataset.rows.map((row) => row[response.name]).filter((value) => value !== null && value !== '' && Number.isFinite(Number(value))).map(Number);
  if (inNumbers ? !observed.length : !kinds.length) check.noValues(response, 'glmResponse');
  if (binary && !totals && !/\bcbind\s*\(/i.test(getOption('glmFormula')) && kinds.length !== 2) throw new Error(t('glmBinaryRequired'));
  if (['poisson', 'quasipoisson', 'negative.binomial'].includes(getOption('glmFamily')) && observed.some((value) => value < 0 || !Number.isInteger(value))) throw new Error(t('glmCountRequired'));
  const theta = Number(getOption('glmTheta'));
  if (getOption('glmFamily') === 'negative.binomial' && !(theta > 0 && Number.isFinite(theta))) throw new Error(t('glmThetaInvalid'));
  const power = Number(getOption('glmPower'));
  if (getOption('glmLink') === 'power' && !Number.isFinite(power)) throw new Error(t('glmPowerInvalid'));
  if (['Gamma', 'inverse.gaussian'].includes(getOption('glmFamily')) && observed.some((value) => value <= 0)) throw new Error(t('glmPositiveRequired'));
  if (!getOption('glmFormula').trim()) throw new Error(t('glmFormulaRequired'));
  const { data: given, keyFor: analysisKeyFor } = toAnalysisData(executionDataset);
  if (totals) {
    if (String(getOption('glmFormula')).split('~')[0].trim() !== analysisKeyFor(response.id)) throw new Error(O('glm.problem.response'));
    const [events, sizes] = [response, totals].map(({ id }) => Array.from(given[analysisKeyFor(id)], (value) => (value === null || value === undefined || value === '' ? null : Number(value))));
    const whole = (value) => Number.isInteger(value) && value >= 0;
    if (events.some((value, i) => value !== null && sizes[i] !== null && !(whole(value) && whole(sizes[i]) && value <= sizes[i]))) throw new Error(O('glm.problem.trials'));
    // A group of nobody says nothing.
    given[analysisKeyFor(response.id)] = events.map((value, i) => (value === null || !sizes[i] ? null : value / sizes[i]));
    given.__trials = sizes.map((size, i) => (events[i] === null ? null : size || null));
  }
  const errors = getOption('glmErrors') ?? 'model';
  const clusterVariable = errors === 'cluster' ? besides('glmClusterVariable', 'clusterVariable', {}) : null;
  const clusters = clusterVariable && given[analysisKeyFor(clusterVariable.id)];
  const data = withKnownClusters(given, clusters);
  const startText = String(getOption('glmStart') || '').trim();
  const start = startText ? startText.split(/[;,\s]+/).filter(Boolean).map(Number) : undefined;
  if (start && start.some((value) => !Number.isFinite(value))) throw new Error(t('glmStartInvalid'));
  const epsilon = Number(getOption('glmEpsilon'));
  const maxit = Number(getOption('glmMaxit'));
  if (!(epsilon > 0 && Number.isFinite(epsilon))) throw new Error(t('glmEpsilonInvalid'));
  if (!(Number.isInteger(maxit) && maxit > 0)) throw new Error(t('glmMaxitInvalid'));
  const levelsText = String(getOption('glmLevels') || '').trim();
  let levels;
  let keptOrders = {};
  const shownOrders = {};
  if (levelsText) {
    try { keptOrders = JSON.parse(levelsText); } catch { throw new Error(t('glmLevelsInvalid')); }
    levels = keptOrders && typeof keptOrders === 'object' && !Array.isArray(keptOrders) ? plainOrders(keptOrders) : null;
    if (!levels || typeof levels !== 'object' || Array.isArray(levels)
      || Object.values(levels).some((values) => !Array.isArray(values) || values.some((value) => typeof value !== 'string'))) {
      throw new Error(t('glmLevelsInvalid'));
    }
  }
  // Each factor of the formula: the order kept for it, completed with the categories that came later (as the form shows
  // it), or else the order defined for the column. The order of one factor does not touch the others.
  for (const variable of executionDataset.variables) {
    const alias = analysisKeyFor(variable.id);
    if (variable.id === response.id || !mentions(getOption('glmFormula'), alias)) continue;
    const kept = keptOrders[alias] ?? null;
    // A list of levels would make categories of a measurement (an order defined before its scale was changed).
    // Written as factor(age) it is meant as one, and the order kept for it holds.
    const measured = variable.role === 'continuous' && ['number', 'integer'].includes(variable.type);
    if (measured && !(kept && isFactor(getOption('glmFormula'), alias))) {
      if (kept) delete levels?.[alias];
      continue;
    }
    if (!kept && !variable.levels?.length) continue;
    levels ??= {};
    const order = modelOrder(kept, orderedLevels(variable, executionDataset.rows.map((row) => row[variable.name])), (getOption('glmFactorContrast') || 'contr.treatment') === 'contr.treatment');
    levels[alias] = order.levels;
    if (order.shown) shownOrders[alias] = order.shown;
  }
  if (levels) levels = formulaLevels(getOption('glmFormula'), levels);
  // The value that is modelled, for the response column as it stands in the formula. 0 and 1 need no list unless 0 is meant.
  let event = null;
  const left = String(getOption('glmFormula')).split('~')[0].trim();
  const written = executionDataset.variables.find((variable) => analysisKeyFor(variable.id) === left);
  if (binary && written && written.id !== response.id) {
    // Another column than the one the value was chosen for: only 1 against 0 is beyond doubt.
    const plain = distinctValues(executionDataset.rows, written.name).every((value) => value === 0 || value === 1);
    if (!plain || !['', '1'].includes(storedEventValue(executionOptions ?? {}, 'glmEventValue'))) throw new Error(optionText(executionLocale)('glm.problem.response'));
  } else if (totals) {
    event = null;
  } else if (binary && !written && !inNumbers) {
    throw new Error(optionText(executionLocale)('glm.problem.response'));
  } else if (binary && kinds.length === 2 && written) {
    const zeroOne = inNumbers && kinds.map(Number).every((value) => value === 0 || value === 1);
    const chosen = storedEventValue(executionOptions ?? {}, 'glmEventValue') || (zeroOne ? '1' : '');
    if (!zeroOne || chosen !== '1') {
      let pair;
      try { pair = eventLevels(kinds, chosen); } catch (error) { throw new Error(error.code ? optionText(executionLocale)('glm.problem.event') : error.message); }
      levels = { ...levels, [analysisKeyFor(response.id)]: pair };
      event = { value: String(pair[1]), other: String(pair[0]) };
    }
  } else if (binary && inNumbers && !/\bcbind\s*\(/i.test(getOption('glmFormula')) && observed.some((value) => value !== 0 && value !== 1)) {
    throw new Error(t('glmBinaryRequired'));
  }
  if (counted) {
    if (written?.id !== response.id) throw new Error(O('glm.problem.response'));
    let pair;
    try { pair = eventLevels(kinds, storedEventValue(executionOptions ?? {}, 'glmEventValue')); } catch (error) { throw new Error(error.code ? O('glm.problem.event') : error.message); }
    event = { value: String(pair[1]), other: String(pair[0]) };
    const key = analysisKeyFor(response.id);
    data[key] = Array.from(data[key], (value) => (value === null || value === undefined || value === '' ? null : Number(String(value) === event.value)));
  }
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
    ...(totals ? { weights: '__trials' } : getOption('glmWeights') ? { weights: analysisKeyFor(getOption('glmWeights')) } : {}),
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
  let confint = null, confintError = '', robust = null;
  if (errors !== 'model') {
    robust = robustErrors({ rs, fit, kind: errors, clusters, level: getOption('glmShowConfint') ? confidence : 0.95 });
    if (getOption('glmShowConfint')) confint = { lower: pivots.map((at) => robust.lower[at]), upper: pivots.map((at) => robust.upper[at]) };
  } else if (getOption('glmShowConfint')) {
    try { confint = api.tests.glmConfint(fit, { parm: pivots, level: confidence, test: getOption('glmConfintTest') }); }
    catch (error) { confintError = error.message || String(error); }
  }
  const ratio = ratioOf(fit, getOption('glmOffset'));
  const formula = String(getOption('glmFormula'));
  // With an offset there is no one level of the outcome to draw, only what changes it.
  const line = getOption('glmOffset') || /\boffset\s*\(/.test(formula) ? 'against' : binary ? 'probability' : 'mean';
  const effects = hasAdditions(formula) ? modelEffects({
    emm: await loadRStatsArea('emmeans'), quantile: (numbers, p) => rs.quantile(numbers, p), fit, formula, data, level: confidence > 0 && confidence < 1 ? confidence : 0.95,
    robust: robust && robustVariance({ rs, fit, kind: errors, clusters }), ratio, link: ratio || fit.link === 'identity' ? null : fit.link, line, shownOrders,
  }) : null;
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
  const subgroupIds = getOption('glmSubgroupVariables') ?? [];
  let subgroups = null;
  // Only a ratio is compared: the form asks for the subgroups where the link gives one.
  if (subgroupIds.length && ratioOf(fit, getOption('glmOffset'))) {
    if (!(confidence > 0 && confidence < 1)) throw new Error(t('glmConfidenceInvalid'));
    const { subgroupExposure: exposure, subgroupComplex: complex, subgroupCategories: categories } = inputErrorCopy(executionLocale);
    const { variable } = variableChecks({ executionDataset, getOption, t: (key) => optionText(executionLocale)(`label.${key}`) ?? t(key), executionLocale });
    const named = (item) => ({ variable: item, alias: analysisKeyFor(item.id) });
    // Starting values and contrasts belong to the whole model; neither changes the ratio of the compared column.
    const { start: _start, contrasts: _contrasts, ...others } = glmOptions;
    subgroups = glmSubgroups({
      api, formula: getOption('glmFormula'), data, levels: levels ?? {}, options: { ...others, naAction: 'omit' }, level: confidence, test: getOption('glmConfintTest'), errors, grouped: Boolean(totals), cluster: clusterVariable && analysisKeyFor(clusterVariable.id), words: { exposure, complex, categories },
      exposure: named(variable('glmSubgroupExposureVariable', 'glmSubgroupExposureVariable')),
      columns: subgroupIds.map((id) => executionDataset.variables.find((item) => item.id === id)).filter(Boolean).map(named),
    });
  }
  // More spread between the groups than the binomial distribution allows makes the errors too small.
  const grouped = totals && {
    totals: totals.id, n: fit.priorWeights.reduce((sum, size) => sum + size, 0), events: Math.round(fit.y.reduce((sum, share, i) => sum + share * fit.priorWeights[i], 0)),
    dispersion: fit.dfResidual > 0 ? rs.glmResiduals(fit, 'pearson').reduce((sum, value) => sum + (value ** 2 || 0), 0) / fit.dfResidual : null,
  };
  const calibration = buildCalibrationPlotData(fit.fittedValues, fit.y, rs);
  const rows = rowValues(fit, executionDataset.rows.length, {
    deviance: (model) => rs.glmResiduals(model, 'deviance'), pearson: (model) => rs.glmResiduals(model, 'pearson'),
    leverage: rs.glmHatvalues, cooks: rs.glmCooksDistance,
  }, (place, index) => fit.usedRows?.[index] !== false);
  result = { kind: 'glm', ...(totals || data !== given ? { ownData: true } : {}), ...(effects ? { effects } : {}), ...(robust ? { robust } : {}), ...(subgroups ? { subgroups } : {}), inflation: modelInflation(api, fit), rows, ...(event ? { event } : {}), ...(grouped ? { grouped } : {}), values: summary, fit, confint, confintError, anova, anovaError, calibrationData: calibration.points, calibrationSmooth: calibration.smooth };
  return result;
}
