import { rowValues } from '../row-values.js';
import { inflationFactors } from '../collinearity.js';
import { hasAdditions, modelEffects } from '../model-effects.js';
import { loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';
import { modelOrder } from '../../services/factor-orders.js';
import { coxCategories } from './categories.js';
import { optionText } from '../../i18n/options/index.js';
import { toAnalysisData } from '../../services/analysisData.js';
import { isFactor, mentions, NAME } from '../../services/formula-words.js';
import { formulaLevels, orderedLevels } from '../../services/data-definitions.js';
import { AnalysisInputError, fillMessage, inputErrorCopy, variableChecks } from '../require-variables.js';
import { eventLevels, storedEventValue } from '../../services/event-coding.js';
import { coxSubgroups } from './subgroups.js';
import { ChangeProblem, withChanges } from './changes.js';

export async function run({ api, executionDataset, executionLocale, executionOptions, getOption, locale, t }) {
  let result;
  if (!getOption('coxFormula').trim()) throw new Error(t('coxFormulaRequired'));
  const confLevel = Number(getOption('coxConfLevel'));
  if (!(confLevel > 0 && confLevel < 1)) throw new Error(t('coxConfLevelInvalid'));
  const analysisFrame = toAnalysisData(executionDataset);
  const formulaData = analysisFrame.data;
  const formula = getOption('coxFormula');
  // The status inside Surv(...) (its last argument): passed as observed, with levels [other value,
  // chosen event value] (services/event-coding.js); the data are not rewritten.
  const survArguments = formula.match(/\bSurv\s*\(([^)]*)\)/i)?.[1].split(',').map((part) => part.trim());
  const statusAlias = survArguments?.[survArguments.length - 1];
  if (statusAlias && survArguments.slice(0, -1).includes(statusAlias)) {
    const both = executionDataset.variables.find((variable) => analysisFrame.keyFor(variable.id) === statusAlias);
    throw new AnalysisInputError(fillMessage(inputErrorCopy(executionLocale).sameColumn, { field: t('survivalTime'), other: t('survivalStatus'), column: both ? both.label || both.name : statusAlias }));
  }
  const levels = {};
  const shownOrders = {};
  for (const variable of coxCategories(executionDataset.variables, formula, analysisFrame.keyFor)) {
    const alias = analysisFrame.keyFor(variable.id);
    const kept = getOption('coxLevels')?.[variable.id];
    if (!kept && !(variable.levels?.length && variable.role !== 'continuous')) continue;
    const order = modelOrder(kept, orderedLevels(variable, executionDataset.rows.map((row) => row[variable.name])));
    levels[alias] = order.levels;
    if (order.shown) shownOrders[alias] = order.shown;
  }
  if (statusAlias && Object.hasOwn(formulaData, statusAlias)) {
    // The event value was chosen for the status column of the form. In a formula written by hand with another one it
    // could mean the opposite.
    const chosen = executionDataset.variables.find((variable) => variable.id === executionOptions.coxStatusVariable);
    if (chosen && analysisFrame.keyFor(chosen.id) !== statusAlias) throw new Error(t('coxStatusMismatch'));
    try {
      levels[statusAlias] = eventLevels(formulaData[statusAlias], storedEventValue(executionOptions, 'coxEventValue'));
    } catch (error) {
      throw new Error(error.code ? t(error.code) : error.message);
    }
  }
  const checks = variableChecks({ executionDataset, getOption, t, executionLocale });
  const weightVariable = checks.variable('coxWeights', 'regressionWeights', { numeric: true, optional: true });
  const weights = weightVariable && formulaData[analysisFrame.keyFor(weightVariable.id)].map((value) => (value === null || value === undefined || value === '' ? NaN : Number(value)));
  if (weights?.some((value) => value <= 0)) throw new Error(optionText(executionLocale)('cox.problem.weights'));
  // With weights that are not whole numbers, robust errors are the rule of the engine unless it is told otherwise.
  const robust = Boolean(getOption('coxRobust'));
  const exact = getOption('coxTies') === 'exact';
  if (exact && (weights || robust)) throw new Error(optionText(executionLocale)('cox.problem.exact'));
  const modelOptions = { ties: getOption('coxTies'), confLevel, ...(weights && !robust ? {} : { robust }), naAction: 'omit', ...(weights ? { weights } : {}) };
  const subgroupIds = getOption('coxSubgroupVariables') ?? [];
  const changeIds = (getOption('coxChangeVariables') ?? []).filter((id) => executionDataset.variables.some((variable) => variable.id === id));
  let changes = null;
  if (changeIds.length) {
    const problem = (key) => new Error(optionText(executionLocale)(`cox.problem.${key}`));
    if (subgroupIds.length) throw problem('changeSubgroups');
    try {
      changes = withChanges({ tests: api.tests, formula, data: formulaData, event: levels[statusAlias]?.[1], columns: changeIds.map(analysisFrame.keyFor) });
    } catch (error) { throw error instanceof ChangeProblem ? problem(error.message) : error; }
    delete levels[statusAlias];
  }
  // The intervals of a person belong together in robust errors.
  const fit = changes
    ? api.tests.coxph(changes.formula, changes.data, { ...modelOptions, ...(weights ? { weights: changes.people.map((i) => weights[i]) } : {}), ...(modelOptions.robust ? { id: changes.people.map(String) } : {}), levels: formulaLevels(changes.formula, levels) })
    : api.tests.coxph(formula, formulaData, { ...modelOptions, levels: formulaLevels(formula, levels) });
  let subgroups = null;
  if (subgroupIds.length) {
    const { subgroupExposure: exposure, subgroupComplex: complex, subgroupCategories: categories } = inputErrorCopy(executionLocale);
    const { variable } = variableChecks({ executionDataset, getOption, t: (key) => (key === 'coxSubgroupExposureVariable' ? optionText(executionLocale)('label.coxSubgroupExposureVariable') : t(key)), executionLocale });
    const named = (item) => ({ variable: item, alias: analysisFrame.keyFor(item.id) });
    subgroups = coxSubgroups({
      api, formula, data: formulaData, levels, options: modelOptions, words: { exposure, complex, categories },
      exposure: named(variable('coxSubgroupExposureVariable', 'coxSubgroupExposureVariable')),
      columns: subgroupIds.map((id) => executionDataset.variables.find((item) => item.id === id)).filter(Boolean).map(named),
    });
  }
  const plotApi = await loadRStatsPlot();
  const plotData = plotApi.coxphForestData(fit);
  if (!plotData.layers.rows.length) throw new Error(t('coxNeedsPredictor'));
  // The rows of people with a change of their own are intervals: no longer those of the data.
  const effects = !changes && hasAdditions(formula) ? modelEffects({
    emm: await loadRStatsArea('emmeans'), quantile: (numbers, p) => api.core.quantile(numbers, p), fit, formula, data: formulaData, level: confLevel, ratio: 'hazardRatio', line: 'against', shownOrders,
  }) : null;
  let phDiagnostics = null;
  let phDiagnosticError = '';
  try {
    phDiagnostics = api.tests.coxZph(fit, { transform: getOption('coxZphTransform'), global: getOption('coxZphGlobal') });
  } catch (error) {
    phDiagnosticError = exact ? optionText(executionLocale)('cox.problem.exactPh') : error.message || String(error);
  }
  let adjustedSurvival = null;
  let adjustedSurvivalError = '';
  if (/\b(?:strata|cluster|offset)\s*\(/i.test(formula) || /\bSurv\s*\([^)]*,[^)]*,/.test(changes?.formula ?? formula)) {
    adjustedSurvivalError = t('coxAdjustedSurvivalUnsupported');
  } else {
    try {
      const profiles = getOption('coxSurvivalProfiles') || [];
      const response = formula.match(new RegExp(`Surv\\s*\\(\\s*(${NAME})\\s*,\\s*(${NAME})`, 'iu'));
      const responseNames = new Set(response ? [response[1], response[2]] : []);
      const profileVariables = executionDataset.variables.map((variable) => {
        const formulaName = analysisFrame.keyFor(variable.id);
        const isCategorical = ['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text'].includes(variable.type) || isFactor(formula, formulaName);
        return { variable, formulaName, isCategorical };
      }).filter(({ formulaName }) => mentions(formula, formulaName) && !responseNames.has(formulaName));
      let newdata;
      let profileLabels;
      if (profiles.length) {
        if (!profileVariables.length) throw new Error(t('coxProfileNoCovariates'));
        profileLabels = profiles.map((profile, index) => String(profile.label || '').trim() || (t('coxProfile') + ' ' + (index + 1)));
        if (new Set(profileLabels).size !== profileLabels.length) throw new Error(t('coxProfileLabelsUnique'));
        newdata = Object.fromEntries(profileVariables.map(({ variable, formulaName, isCategorical }) => {
          const values = profiles.map((profile) => {
            const raw = profile.values?.[variable.id];
            if (raw === '' || raw === null || raw === undefined) throw new Error(t('coxProfileValuesRequired'));
            if (isCategorical) {
              const levels = new Set(executionDataset.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '').map((value) => String(value)));
              if (!levels.has(String(raw))) throw new Error(t('coxProfileInvalidLevel'));
            }
            if (['number', 'integer'].includes(variable.type)) {
              const numeric = Number(raw);
              if (!Number.isFinite(numeric)) throw new Error(t('coxProfileNumericInvalid'));
              return numeric;
            }
            return String(raw);
          });
          return [formulaName, values];
        }));
      } else {
        profileLabels = [t('coxMeanCovariates')];
      }
      const curveConfInt = Number(getOption('coxSurvivalConfInt'));
      if (!(curveConfInt > 0 && curveConfInt < 1)) throw new Error(t('coxSurvivalConfIntInvalid'));
      const curveConfType = getOption('coxSurvivalConfType');
      const timesText = String(getOption('coxSurvivalTimes') || '').trim();
      let requestedTimes;
      if (timesText) {
        const tokens = timesText.split(/[,;\s]+/).filter(Boolean);
        requestedTimes = tokens.map(Number);
        if (!requestedTimes.length || requestedTimes.some((value) => !Number.isFinite(value) || value < 0)) throw new Error(t('coxSurvivalTimesInvalid'));
      }
      const curve = api.tests.survfitCoxph(fit, {
        confInt: curveConfInt,
        confType: curveConfType,
        ...(newdata ? { newdata } : {}),
        ...(requestedTimes ? { times: requestedTimes } : {}),
      });
      if (curve.surv.length !== profileLabels.length) throw new Error(t('coxProfileResultMismatch'));
      const displayCurve = requestedTimes ? curve.at : curve;
      if (!displayCurve || !displayCurve.time.length) throw new Error(t('coxSurvivalTimesNoRows'));
      const times = displayCurve.time;
      const repeatedTimes = profileLabels.flatMap(() => times);
      const repeated = (values) => profileLabels.flatMap((_, index) => values[index] || []);
      const curveFit = {
        strata: profileLabels.flatMap((label) => times.map(() => label)),
        time: repeatedTimes,
        nRisk: profileLabels.flatMap(() => displayCurve.nRisk),
        nEvent: profileLabels.flatMap(() => displayCurve.nEvent),
        nCensor: Array(repeatedTimes.length).fill(0),
        surv: repeated(displayCurve.surv),
        lower: repeated(displayCurve.lower),
        upper: repeated(displayCurve.upper),
        cumhaz: requestedTimes
          ? Array(repeatedTimes.length).fill(NaN)
          : repeated(curve.cumhaz),
        medianRows: profileLabels,
        median: curve.median,
        warnings: curve.warnings,
      };
      adjustedSurvival = { values: curve, profileLabels, confLevel: curveConfInt, fit: curveFit, plotData: plotApi.survPlotData(curveFit) };
    } catch (error) {
      adjustedSurvivalError = t('coxAdjustedSurvivalFailed') + ': ' + (error.message || String(error));
    }
  }
  const omitted = new Set(fit.naAction?.omitted ?? []);
  const used = changes && new Set(changes.people.filter((_, i) => !omitted.has(i))).size;
  const rows = changes ? null : rowValues(fit, executionDataset.rows.length, {
    martingale: (model) => api.tests.coxphResiduals(model, { type: 'martingale' }).flat(),
    deviance: (model) => api.tests.coxphResiduals(model, { type: 'deviance' }).flat(),
  });
  result = { kind: 'coxph', ...(changes ? { ownData: true } : {}), ...(effects ? { effects } : {}), inflation: inflationFactors({ fit, covariance: fit.var, det: api.core.det }), rows, values: fit, plotData, phDiagnostics, phDiagnosticError, adjustedSurvival, adjustedSurvivalError, confLevel, formula, ...(changes ? { changes: { n: used, left: executionDataset.rows.length - used, columns: changes.changed } } : {}), ...(subgroups ? { subgroups } : {}) };
  return result;
}
