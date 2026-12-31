import { rowValues } from '../row-values.js';
import { hasAdditions, modelEffects } from '../model-effects.js';
import { robustErrors, withKnownClusters, robustVariance } from '../robust-errors.js';
import { optionText } from '../../i18n/options/index.js';
import { modelInflation } from '../collinearity.js';
import { formulaName, isFactor, mentions } from '../../services/formula-words.js';
import { formulaContrasts, formulaLevels, orderedLevels } from '../../services/data-definitions.js';
import { modelOrder, plainOrders, readOrder, shownOrder } from '../../services/factor-orders.js';
import { buildCalibrationPlotData } from '../shared.js';
import { loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';
import { runCorrelationAnalysis } from '../../services/correlation-analysis.js';
import { partialCorrelation, PartialCorrelationProblem } from '../../services/partial-correlation.js';
import { toAnalysisData } from '../../services/analysisData.js';
import { readNumbers } from '../../services/number-list.js';
import { variableChecks } from '../require-variables.js';

/** The data of the coefficient plot with the limits of the robust errors. */
function withLimits(plot, robust) {
  if (!robust) return plot;
  const coefficients = plot.layers.coefficients.map((row, i) => ({ ...row, lower: robust.lower[i], upper: robust.upper[i] }));
  return { ...plot, layers: { ...plot.layers, coefficients } };
}

export async function run({ api, executionDataset, executionLocale, executionSection, getOption, locale, rs, t }) {
  let result;
  const parseJsonObject = (value, labelKey) => {
    if (!String(value || '').trim()) return {};
    let parsed;
    try { parsed = JSON.parse(value); } catch { throw new Error(t(labelKey)); }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(t(labelKey));
    return parsed;
  };
  if (executionSection === 'regression' && getOption('regressionModelType') === 'ordinal') {
    const ordinalApi = await loadRStatsArea('regression');
    const response = executionDataset.variables.find((variable) => variable.id === getOption('ordinalResponseVariable'));
    const predictors = (getOption('ordinalPredictorVariables') || []).map((id) => executionDataset.variables.find((variable) => variable.id === id)).filter(Boolean);
    if (!response || (!['nominal','ordinal'].includes(response.role) && !['factor','text'].includes(response.type))) throw new Error(t('ordinalResponseRequired'));
    if (!predictors.length || predictors.some((variable) => variable.id === response.id || variable.role === 'id')) throw new Error(t('ordinalPredictorsRequired'));
    const { data, keyFor } = toAnalysisData(executionDataset);
    const responseAlias = keyFor(response.id);
    const terms = predictors.map((variable) => {
      return keyFor(variable.id);
    });
    const customFormula = String(getOption('ordinalFormula') || '').trim();
    const formula = customFormula || responseAlias + ' ~ ' + terms.join(' + ');
    // The order of the categories is that of the outcome chosen in the form: another one would be put in an order nobody chose.
    if (!mentions(formula.split('~')[0], responseAlias)) throw new Error(t('ordinalResponseMismatch'));
    const maxit = Number(getOption('ordinalMaxit'));
    const reltol = Number(getOption('ordinalReltol'));
    const plotN = Number(getOption('ordinalPlotN'));
    if (!Number.isInteger(maxit) || maxit < 1 || !(Number.isFinite(reltol) && reltol > 0)) throw new Error(t('ordinalControlInvalid'));
    if (!Number.isInteger(plotN) || plotN < 2) throw new Error(t('ordinalPlotNInvalid'));
    const contrasts = parseJsonObject(getOption('ordinalContrasts'), 'ordinalContrastsInvalid');
    const keptOrders = parseJsonObject(getOption('ordinalLevels'), 'ordinalLevelsInvalid');
    const levels = plainOrders(keptOrders);
    const shownOrders = {};
    // A kept order is completed with the categories that came later, as the form shows it: their rows would be left out.
    const ownOrder = (variable) => orderedLevels(variable, executionDataset.rows.map((row) => row[variable.name]));
    levels[responseAlias] = shownOrder(keptOrders[responseAlias], ownOrder(response));
    // A list of levels makes categories of coded numbers, too (the probability plot reads no factor()).
    for (const variable of predictors) {
      const coded = ['nominal','ordinal'].includes(variable.role);
      const words = ['factor','text'].includes(variable.type);
      // An order kept while the column was a category does not make one of a measurement.
      if (!coded && !words) { delete levels[keyFor(variable.id)]; continue; }
      const alias = keyFor(variable.id);
      if (!coded && !variable.levels?.length && !keptOrders[alias]) continue;
      const order = modelOrder(keptOrders[alias], ownOrder(variable), (contrasts[alias] ?? 'contr.treatment') === 'contr.treatment');
      levels[alias] = order.levels;
      if (order.shown) shownOrders[alias] = order.shown;
    }
    if (Object.values(levels).some((values) => !Array.isArray(values) || values.some((value) => typeof value !== 'string' || !value) || new Set(values).size !== values.length)) throw new Error(t('ordinalLevelsInvalid'));
    if (Object.values(contrasts).some((value) => !['contr.treatment','contr.sum','contr.helmert'].includes(value))) throw new Error(t('ordinalContrastsInvalid'));
    const polrOptions = { method:getOption('ordinalMethod'), naAction:getOption('ordinalNaAction'), maxit, reltol, levels: formulaLevels(formula, levels),
      ...(Object.keys(contrasts).length ? { contrasts } : {}) };
    const weightId = getOption('ordinalWeights');
    if (weightId) {
      const variable = executionDataset.variables.find((item) => item.id === weightId);
      if (!variable || !['number','integer'].includes(variable.type)) throw new Error(t('ordinalWeightsInvalid'));
      polrOptions.weights = keyFor(weightId);
    }
    const offsetId = getOption('ordinalOffset');
    if (offsetId) {
      const variable = executionDataset.variables.find((item) => item.id === offsetId);
      if (!variable || !['number','integer'].includes(variable.type)) throw new Error(t('ordinalOffsetInvalid'));
      polrOptions.offset = executionDataset.rows.map((row) => {
        const value = row[variable.name];
        return value === null || value === '' || value === undefined ? NaN : Number(value);
      });
    }
    const startText = String(getOption('ordinalStart') || '').trim();
    if (startText) {
      const startValues = startText.split(/[;,\s]+/).filter(Boolean).map(Number);
      if (startValues.some((value) => !Number.isFinite(value))) throw new Error(t('ordinalStartInvalid'));
      polrOptions.start = startValues;
    }
    const ordinalLevel = Number(getOption('ordinalConfidence') ?? 0.95);
    if (!(ordinalLevel > 0 && ordinalLevel < 1)) throw new Error(t('regressionConfidenceInvalid'));
    const fit = ordinalApi.polr(formula, data, polrOptions);
    const summary = ordinalApi.polrSummary(fit);
    // Wald: those from the likelihood take seconds.
    let confint = null;
    try { confint = ordinalApi.polrConfint(fit, { method: getOption('ordinalCiMethod') ?? 'wald', level: ordinalLevel }); } catch { /* the coefficients alone */ }
    const plotVariableId = getOption('ordinalPlotVariable') || predictors[0].id;
    const plotVariable = predictors.find((variable) => variable.id === plotVariableId);
    if (!plotVariable || !mentions(formula, keyFor(plotVariable.id))) throw new Error(t('ordinalPlotVariableRequired'));
    const plotAt = parseJsonObject(getOption('ordinalPlotAt'), 'ordinalPlotAtInvalid');
    const plotApi = await loadRStatsPlot();
    // A range is shown, and counts, only along a number.
    const alongNumber = ['number', 'integer'].includes(plotVariable.type) && !['nominal', 'ordinal'].includes(plotVariable.role);
    const plotFrom = !alongNumber || String(getOption('ordinalPlotFrom') || '').trim() === '' ? undefined : Number(getOption('ordinalPlotFrom'));
    const plotTo = !alongNumber || String(getOption('ordinalPlotTo') || '').trim() === '' ? undefined : Number(getOption('ordinalPlotTo'));
    if ((plotFrom !== undefined && !Number.isFinite(plotFrom)) || (plotTo !== undefined && !Number.isFinite(plotTo)) || (plotFrom !== undefined && plotTo !== undefined && plotFrom >= plotTo)) throw new Error(t('ordinalPlotRangeInvalid'));
    const probabilityPlot = plotApi.ordinalProbData(fit, keyFor(plotVariable.id), { n:plotN, type:getOption('ordinalPlotType'), at:plotAt, ...(plotFrom === undefined ? {} : { from:plotFrom }), ...(plotTo === undefined ? {} : { to:plotTo }) });
    const plotOrder = shownOrders[keyFor(plotVariable.id)];
    if (plotOrder) probabilityPlot.layers.curves = [...probabilityPlot.layers.curves].sort((a, b) => plotOrder.indexOf(String(a.x)) - plotOrder.indexOf(String(b.x)));
    const logistic = polrOptions.method === 'logistic';
    const effects = hasAdditions(formula) ? modelEffects({
      emm: await loadRStatsArea('emmeans'), quantile: (numbers, p) => api.core.quantile(numbers, p), fit, formula, data, level: ordinalLevel, shownOrders,
      ratio: logistic ? 'oddsRatio' : null, link: logistic ? null : polrOptions.method, line: 'against',
    }) : null;
    result = {
      kind:'ordinal-regression', ...(effects ? { effects } : {}), fit, values:summary, summary, ...(confint ? { confint, ciBy: getOption('ordinalCiMethod') === 'profile' ? 'LRT' : 'Wald' } : {}), formula, plotData:probabilityPlot,
      displayFormula:formula, plotVariableName:plotVariable.label || plotVariable.name, nObs:fit.nobs,
      options:{
        regressionModelType:'ordinal', ordinalResponseVariable:response.id, ordinalPredictorVariables:predictors.map((variable)=>variable.id),
        ordinalMethod:polrOptions.method, ordinalConfidence:ordinalLevel, ordinalCiMethod:getOption('ordinalCiMethod') ?? 'wald', ordinalNaAction:polrOptions.naAction, ordinalWeights:weightId, ordinalOffset:offsetId,
        ordinalStart:startText, ordinalMaxit:maxit, ordinalReltol:reltol, ordinalContrasts:getOption('ordinalContrasts'),
        ordinalLevels:getOption('ordinalLevels'), ordinalFormula:customFormula, ordinalPlotVariable:plotVariable.id,
        ordinalPlotType:getOption('ordinalPlotType'), ordinalPlotN:plotN, ordinalPlotFrom:getOption('ordinalPlotFrom'), ordinalPlotTo:getOption('ordinalPlotTo'), ordinalPlotAt:getOption('ordinalPlotAt'),
      },
      warnings:[...(fit.warnings||[]),...(summary.warnings||[])], formatted:api.formatResult(summary,executionLocale),
    };
  } else {
  const check = variableChecks({ executionDataset, getOption, t, executionLocale });
  const outcome = check.variable('outcomeVariable', 'dependent', { numeric: true });
  // A linear model with a formula takes its predictors from there (they may all be categories).
  const written = executionSection === 'regression' && String(getOption('regressionFormula') || '').trim();
  const predictor = check.variable('predictorVariable', 'predictor', { numeric: true, optional: Boolean(written) });
  const { data, keyFor } = toAnalysisData(executionDataset);
  const y = keyFor(outcome.id);
  const x = predictor ? keyFor(predictor.id) : '';
  if (executionSection === 'correlation') {
    const correlation = runCorrelationAnalysis({
      firstValues: executionDataset.rows.map((row) => row[outcome.name]),
      secondValues: executionDataset.rows.map((row) => row[predictor.name]),
      method: getOption('correlationMethod'),
      alternative: getOption('correlationAlternative'),
      confLevel: getOption('correlationConfidence'),
      exact: getOption('correlationExact') === 'auto' ? undefined : getOption('correlationExact') === 'exact',
      continuity: getOption('correlationContinuity'),
    }, api.tests.corTest);
    // Kendall's coefficient has no such test.
    const adjustIds = correlation.method === 'kendall' ? [] : getOption('correlationAdjustVariables') ?? [];
    const others = adjustIds.map((id) => executionDataset.variables.find((variable) => variable.id === id)).filter((variable) => variable && ![outcome.id, predictor.id].includes(variable.id));
    let partial = null;
    if (others.length) {
      try {
        partial = { ...partialCorrelation({ core: rs, tests: api.tests, rows: executionDataset.rows, first: outcome, second: predictor, others, method: correlation.method, alternative: correlation.alternative }), adjusted: others.map(({ id }) => id) };
      } catch (error) { throw error instanceof PartialCorrelationProblem ? new Error(optionText(executionLocale)('correlation.problem.adjust')) : error; }
    }
    result = {
      kind: 'formatted',
      ...(partial ? { partial } : {}),
      values: correlation.values,
      detail: t('correlation'),
      formatted: api.formatResult(correlation.values, locale.value),
      correlationInfo: {
        method: correlation.method,
        alternative: correlation.alternative,
        exact: correlation.exact,
        continuity: correlation.continuity,
        confLevel: correlation.confLevel,
        ...correlation.sampleInfo,
      },
    };
  } else {
    const confidenceLevel = Number(getOption('regressionConfidence'));
    if (!(confidenceLevel > 0 && confidenceLevel < 1)) throw new Error(t('regressionConfidenceInvalid'));
    const customFormula = String(getOption('regressionFormula') || '').trim();
    const formula = customFormula || (y + ' ~ ' + x);
    const lmOptions = {
      ...(customFormula || getOption('regressionIntercept') ? {} : { intercept: false }),
      naAction: getOption('regressionNaAction'),
    };
    const weightVariable = check.variable('regressionWeights', 'regressionWeights', { numeric: true, optional: true });
    if (weightVariable) lmOptions.weights = keyFor(weightVariable.id);
    const contrasts = {};
    const levels = {};
    const shownOrders = {};
    for (const variable of executionDataset.variables.filter((item) => item.role !== 'id' && (['nominal', 'ordinal'].includes(item.role) || ['factor', 'text'].includes(item.type)))) {
      const alias = keyFor(variable.id);
      // A list of levels makes categories of a number. It enters as one only where the formula says factor(age).
      if (variable.id === outcome.id || (['number', 'integer'].includes(variable.type) && !isFactor(formula, alias))) continue;
      const contrast = getOption('regressionContrasts')?.[variable.id];
      if (contrast) contrasts[alias] = contrast;
      const keptLevels = getOption('regressionLevels')?.[variable.id];
      if (Array.isArray(keptLevels) ? keptLevels.length : keptLevels?.base || String(keptLevels || '').trim()) {
        const own = orderedLevels(variable, executionDataset.rows.map((row) => row[variable.name]));
        const kept = readOrder(keptLevels, own);
        if (!kept.length || kept.some((value) => !value) || new Set(kept).size !== kept.length) throw new Error(t('regressionLevelOrderInvalid'));
        const order = modelOrder({ order: kept, base: keptLevels.base }, own, (contrast || 'contr.treatment') === 'contr.treatment');
        levels[alias] = order.levels;
        if (order.shown) shownOrders[alias] = order.shown;
      } else if (variable.levels?.length) {
        levels[alias] = orderedLevels(variable, executionDataset.rows.map((row) => row[variable.name]));
      }
    }
    if (Object.keys(contrasts).length) lmOptions.contrasts = formulaContrasts(formula, contrasts);
    if (Object.keys(levels).length) lmOptions.levels = formulaLevels(formula, levels);
    const errors = getOption('regressionErrors') ?? 'model';
    const O = optionText(executionLocale);
    const pair = variableChecks({ executionDataset, getOption, t: (key) => O(`label.${key}`) ?? t(key), executionLocale });
    pair.variable('outcomeVariable', 'dependent');
    const clusterVariable = errors === 'cluster' ? pair.variable('regressionClusterVariable', 'clusterVariable') : null;
    const clusters = clusterVariable && data[keyFor(clusterVariable.id)];
    const known = withKnownClusters(data, clusters);
    const values = rs.lm(formula, known, lmOptions);
    const robust = errors === 'model' ? null : robustErrors({ rs, fit: values, kind: errors, clusters, level: confidenceLevel });
    const confidenceInterval = robust ? { lower: robust.lower, upper: robust.upper } : api.tests.confint(values, { level: confidenceLevel });
    const plotApi = await loadRStatsPlot();
    const calibration = buildCalibrationPlotData(values.fittedValues, values.fittedValues.map((fitted, index) => fitted + values.residuals[index]), rs);
    // Only a model with an interaction or a curve needs them.
    const effects = hasAdditions(formula) ? modelEffects({
      emm: await loadRStatsArea('emmeans'), quantile: (numbers, p) => rs.quantile(numbers, p), fit: values, formula, data: withKnownClusters(data, clusters), level: confidenceLevel, shownOrders,
      robust: robust && robustVariance({ rs, fit: values, kind: errors, clusters }),
    }) : null;
    let emm = null;
    if (getOption('regressionEmmEnabled')) {
      const selectedIds = getOption('regressionEmmVariables');
      if (!Array.isArray(selectedIds) || selectedIds.length === 0 || new Set(selectedIds).size !== selectedIds.length) throw new Error(t('regressionEmmVariablesRequired'));
      const selectedVariables = selectedIds.map((id) => executionDataset.variables.find((variable) => variable.id === id));
      if (selectedVariables.some((variable) => !variable || !(['nominal','ordinal'].includes(variable.role) || ['factor','text'].includes(variable.type)))) throw new Error(t('regressionEmmVariablesRequired'));
      const byId = getOption('regressionEmmByVariable');
      if (byId && selectedIds.includes(byId)) throw new Error(t('regressionEmmByInvalid'));
      const byVariable = byId ? executionDataset.variables.find((variable) => variable.id === byId) : null;
      if (byId && (!byVariable || !(['nominal','ordinal'].includes(byVariable.role) || ['factor','text'].includes(byVariable.type)))) throw new Error(t('regressionEmmByInvalid'));
      // Shown with the comparisons only.
      const emmAlpha = getOption('regressionEmmComparisons') ? Number(getOption('regressionEmmAlpha')) : 0.05;
      if (!(emmAlpha > 0 && emmAlpha < 1)) throw new Error(t('regressionEmmOptionsInvalid'));
      let advancedEmmOptions;
      try { advancedEmmOptions = JSON.parse(String(getOption('regressionEmmAdvancedOptionsJson') || '{}')); } catch { throw new Error(t('regressionEmmOptionsInvalid')); }
      if (!advancedEmmOptions || typeof advancedEmmOptions !== 'object' || Array.isArray(advancedEmmOptions)) throw new Error(t('regressionEmmOptionsInvalid'));
      // Its columns are written as they are called in the data.
      const { at: typedAt, by: typedBy } = advancedEmmOptions;
      if (typedAt && typeof typedAt === 'object') advancedEmmOptions.at = Object.fromEntries(Object.entries(typedAt).map(([name, given]) => [formulaName(name), given]));
      if (typedBy !== undefined) advancedEmmOptions.by = Array.isArray(typedBy) ? typedBy.map(formulaName) : formulaName(typedBy);
      const emmeansApi = await loadRStatsArea('emmeans');
      const specs = selectedVariables.map((variable) => keyFor(variable.id));
      const intervalAdjust = advancedEmmOptions.adjust ?? getOption('regressionEmmAdjust');
      // The values typed for the numeric columns of the model; a column that has left the formula has no part in it.
      const at = Object.entries(parseJsonObject(getOption('regressionEmmAt') ?? '{}', 'regressionEmmOptionsInvalid')).flatMap(([alias, text]) => {
        const { bad, numbers } = readNumbers(text);
        if (bad.length) throw new Error(t('regressionEmmOptionsInvalid'));
        return numbers.length && mentions(formula.split('~').slice(1).join('~'), alias) ? [[alias, numbers]] : [];
      });
      // The categories as they are ordered in the form, also where the reference is not the first of them.
      const ordered = Object.fromEntries([...selectedVariables, byVariable].filter(Boolean).map(({ id }) => keyFor(id)).filter((alias) => shownOrders[alias]).map((alias) => [alias, shownOrders[alias]]));
      const chosenAt = at.length || Object.keys(ordered).length ? { at:{ ...ordered, ...advancedEmmOptions.at, ...Object.fromEntries(at) } } : {};
      const emmOptions = { ...advancedEmmOptions, ...chosenAt, weights:getOption('regressionEmmWeights'), ...(byVariable ? { by:keyFor(byVariable.id) } : {}) };
      const grid = emmeansApi.emmeans(values, specs, emmOptions);
      const summary = emmeansApi.emmSummary(grid, { level:confidenceLevel, type:getOption('regressionEmmType'), infer:[true,false], adjust:intervalAdjust });
      const emmPlotData = plotApi.emmPlotData(grid, {
        level:confidenceLevel, type:getOption('regressionEmmType'), adjust:intervalAdjust,
        comparisons:Boolean(getOption('regressionEmmComparisons')),
        comparisonAdjust:getOption('regressionEmmComparisonAdjust'), alpha:emmAlpha,
      });
      const interactionFormula = specs.length > 1 ? specs.slice(1).join(' * ') + ' ~ ' + specs[0] : '~ ' + specs[0];
      const interactionOptions = { ...emmOptions };
      delete interactionOptions.adjust;
      const interactionData = plotApi.emmipData(values, interactionFormula, {
        ...interactionOptions, CIs:true, level:confidenceLevel, type:getOption('regressionEmmType'),
      });
      emm = { grid, summary, plotData:emmPlotData, interactionData,
        variableNames:selectedVariables.map((variable) => variable.label || variable.name),
        options:{ variables:selectedIds, byVariable:byId, weights:getOption('regressionEmmWeights'), level:confidenceLevel,
          type:getOption('regressionEmmType'), adjust:intervalAdjust,
          comparisons:Boolean(getOption('regressionEmmComparisons')),
          comparisonAdjust:getOption('regressionEmmComparisonAdjust'), alpha:emmAlpha, advancedOptionsJson:getOption('regressionEmmAdvancedOptionsJson') } };
    }
    const weights = weightVariable && data[keyFor(weightVariable.id)];
    const rows = rowValues(values, executionDataset.rows.length, {
      standardized: rs.lmRstandard, leverage: rs.lmHatvalues, cooks: rs.lmCooksDistance,
    }, (place) => !weights || Number(weights[place]) !== 0);
    result = { kind: 'regression', ...(known !== data ? { ownData: true } : {}), ...(robust ? { robust } : {}), ...(effects ? { effects } : {}), inflation: modelInflation(api, values), rows, values, formula, confidenceInterval, confidenceLevel, plotData: plotApi.lmDiagnosticsData(values), coefficientPlotData: withLimits(plotApi.coefPlotData(values, { level: confidenceLevel }), robust), calibrationData: calibration.points, calibrationSmooth: calibration.smooth, emm, detail: t('regression'), formatted: api.formatResult(values, executionLocale) };
  }
  }
  return result;
}
