import { computed, toRaw, watch } from 'vue';
import { orderedLevels } from '../services/data-definitions.js';
import { createTranslator } from '../i18n/messages.js';
import { toAnalysisData } from '../services/analysisData.js';
import { formulaColumns, rewriteSettings } from '../services/formula-columns.js';
import { usedRows } from '../services/used-rows.js';

const COLUMN_SETTINGS = /(Variables?|Responses|Predictors|LdaGrouping|CaRows|CaColumns)$|^regressionWeights$/;

/**
 * Dataset-derived choices for the analysis forms (variable lists by type, levels, Cox survival
 * profiles), the GLM and Cox formula builders, and applyDatasetDefaults, which resets variable
 * selections to sensible defaults when a new dataset arrives.
 */
export function useAnalysisChoices(ctx) {
  const {
    analysisVariable, contingencyColumnVariable, contingencyRowVariable, contingencySource, coxFormula, coxPredictorVariables, coxStatusVariable, coxStrataVariable, coxSubgroupExposureVariable, coxSubgroupVariables,
    coxSurvivalProfiles, coxTimeVariable, cumincCencode, cumincStatusVariable, dataset, frequencyTestLevel, frequencyVariable,
    glmFormula, glmLevels, glmPredictorVariables, glmResponseVariable, groupVariable, locale, metaEffectVariable,
    metaSeVariable, metaStudyVariable, multivariateKmeansX, multivariateKmeansY, multivariatePredictors,
    multivariateResponses, multivariateVariables, networkReferenceGroup, networkTreatment1Variable,
    networkTreatment2Variable, networkTreatments, ordinalContrasts, ordinalFormula, ordinalLevels,
    ordinalOffset, ordinalPlotAt, ordinalPlotFrom, ordinalPlotTo, ordinalPlotVariable,
    ordinalPredictorVariables, ordinalResponseVariable, ordinalStart, ordinalWeights, outcomeVariable, regressionContrasts, regressionFormula, regressionLevels,
    predictorVariable, selectedVariableId, survivalGroupVariable, survivalStatusVariable, survivalTimeVariable,
  } = ctx;
  const numericVariables = computed(() => dataset.value.variables.filter((v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous'));

  // The values of the status column in the rows used. The censoring value stays among them when the row filter leaves none of
  // its rows: another one, an event, must not be put in its place.
  const statusLevelsIn = (rows) => {
    const status = dataset.value.variables.find((variable) => variable.id === cumincStatusVariable.value);
    if (!status) return [];
    return [...new Set(rows.map((row) => row[status.name]).filter((value) => value !== null && value !== undefined && value !== '' && !(typeof value === 'number' && Number.isNaN(value))).map((value) => String(value)))];
  };
  const allCumincStatusLevels = computed(() => statusLevelsIn(dataset.value.rows));
  const cumincStatusLevels = computed(() => {
    const used = statusLevelsIn(usedRows(dataset.value));
    const censoring = String(cumincCencode.value);
    return used.includes(censoring) || !allCumincStatusLevels.value.includes(censoring) ? used : [...used, censoring];
  });

  watch(allCumincStatusLevels, (levels) => {
    if (!levels.includes(String(cumincCencode.value))) cumincCencode.value = levels.includes('0') ? '0' : (levels[0] || '');
  }, { immediate: true });

  const numericColumnVariables = computed(() => dataset.value.variables.filter((v) => ['number', 'integer'].includes(v.type)));

  const categoricalVariables = computed(() => dataset.value.variables.filter((v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type))));

  const regressionFactorVariables = computed(() => categoricalVariables.value);

  const coxProfileFormulaSupported = computed(() => !/\b(?:strata|cluster|offset)\s*\(/i.test(coxFormula.value) && !/\bSurv\s*\([^)]*,[^)]*,/.test(coxFormula.value));

  const coxProfileVariables = computed(() => {
    const formula = coxFormula.value || '';
    const response = formula.match(/\bSurv\s*\(\s*(v\d+)\s*,\s*(v\d+)/i);
    const responseNames = new Set(response ? [response[1], response[2]] : []);
    const referenced = new Set([...formula.matchAll(/\bv\d+\b/g)].map((match) => match[0]));
    const factorTerms = new Set([...formula.matchAll(/\bfactor\s*\(\s*(v\d+)\s*\)/gi)].map((match) => match[1]));
    return dataset.value.variables.map((variable) => {
      const formulaName = formulaAlias(variable);
      const isCategorical = categoricalVariables.value.some((candidate) => candidate.id === variable.id) || ['factor', 'text'].includes(variable.type) || factorTerms.has(formulaName);
      return { ...variable, formulaName, profileKind: isCategorical ? 'categorical' : 'numeric' };
    }).filter((variable) => referenced.has(variable.formulaName) && !responseNames.has(variable.formulaName));
  });

  function coxProfileLevels(variable) {
    return [...new Set(usedRows(dataset.value).map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '').map((value) => String(value)))];
  }

  function addCoxSurvivalProfile() {
    const index = coxSurvivalProfiles.value.length + 1;
    const values = Object.fromEntries(coxProfileVariables.value.map((variable) => [variable.id, '']));
    coxSurvivalProfiles.value.push({ id: 'profile-' + Date.now() + '-' + index, label: createTranslator(locale.value)('coxProfile') + ' ' + index, values });
  }

  function removeCoxSurvivalProfile(index) {
    coxSurvivalProfiles.value.splice(index, 1);
  }

  const nonparametricGroupCount = computed(() => {
    const variable = dataset.value.variables.find((v) => v.id === groupVariable.value);
    if (!variable) return 0;
    return new Set(usedRows(dataset.value).map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '')).size;
  });

  function applyDatasetDefaults(imported) {
    const numeric = imported.variables.filter((v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous');
    const categorical = imported.variables.find((v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type)));
    selectedVariableId.value = imported.variables[0]?.id ?? null;
    analysisVariable.value = numeric[0]?.id ?? '';
    multivariateVariables.value = numeric.slice(0, Math.min(4, numeric.length)).map((variable) => variable.id);
    multivariateKmeansX.value = numeric[0]?.id ?? '';
    multivariateKmeansY.value = numeric[1]?.id ?? numeric[0]?.id ?? '';
    multivariateResponses.value = numeric.slice(0, 2).map((variable) => variable.id);
    const predictorDefaults = imported.variables.filter((variable) => !numeric.some((item) => item.id === variable.id) && variable.role !== 'id');
    multivariatePredictors.value = predictorDefaults.slice(0, 1).map((variable) => variable.id);
    outcomeVariable.value = numeric[0]?.id ?? '';
    predictorVariable.value = numeric[1]?.id ?? numeric[0]?.id ?? '';
    groupVariable.value = categorical?.id ?? '';
    const ordinalResponse = imported.variables.find((v) => v.role === 'ordinal' && v.id !== undefined) ?? categorical;
    ordinalResponseVariable.value = ordinalResponse?.id ?? '';
    const ordinalPredictors = numeric.filter((v) => v.id !== ordinalResponseVariable.value);
    const ordinalFallbackPredictors = imported.variables.filter((v) => v.id !== ordinalResponseVariable.value && v.role !== 'id');
    ordinalPredictorVariables.value = (ordinalPredictors.length ? ordinalPredictors : ordinalFallbackPredictors).slice(0, 2).map((v) => v.id);
    ordinalPlotVariable.value = ordinalPredictorVariables.value[0] ?? '';
    ordinalWeights.value = '';
    regressionFormula.value = '';
    ordinalOffset.value = '';
    ordinalStart.value = '';
    ordinalContrasts.value = '{}';
    ordinalLevels.value = '{}';
    ordinalFormula.value = '';
    ordinalPlotFrom.value = '';
    ordinalPlotTo.value = '';
    ordinalPlotAt.value = '{}';
    frequencyVariable.value = categorical?.id ?? imported.variables[0]?.id ?? '';
    frequencyTestLevel.value = '';
    const crossed = imported.variables.filter((v) => v.role !== 'id' && v.role !== 'continuous');
    contingencySource.value = 'data';
    contingencyRowVariable.value = crossed[0]?.id ?? '';
    contingencyColumnVariable.value = crossed[1]?.id ?? '';
    const metaEffect = numeric.find((v) => /effect|estimate|log.?or|log.?hr|^TE$|^yi$/i.test(v.name));
    metaEffectVariable.value = metaEffect?.id ?? '';
    metaSeVariable.value = numeric.find((v) => v.id !== metaEffectVariable.value && /(^|_)se$|^sei$|standard.?error|seTE/i.test(v.name))?.id ?? '';
    metaStudyVariable.value = imported.variables.find((v) => v.id !== metaEffectVariable.value && v.id !== metaSeVariable.value && (v.role === 'nominal' || v.role === 'ordinal' || ['factor', 'text'].includes(v.type)))?.id ?? '';
    networkTreatment1Variable.value = imported.variables.find((v) => /treatment.?1|treat.?1/i.test(v.name))?.id ?? '';
    networkTreatment2Variable.value = imported.variables.find((v) => /treatment.?2|treat.?2/i.test(v.name))?.id ?? '';
    networkReferenceGroup.value = networkTreatments.value[0] ?? '';
    const glmResponse = numeric.find((v) => /score|outcome|response/i.test(v.name)) ?? numeric[1] ?? numeric[0];
    glmResponseVariable.value = glmResponse?.id ?? '';
    glmPredictorVariables.value = numeric.filter((v) => v.id !== glmResponseVariable.value).slice(0, 1).map((v) => v.id);
    glmFormula.value = glmFormulaOfChoice();
    glmLevels.value = '';
    regressionLevels.value = {};
    regressionContrasts.value = {};
    const timeVariable = numeric.find((v) => /time|follow.?up|duration/i.test(v.name)) ?? numeric[0];
    survivalTimeVariable.value = timeVariable?.id ?? '';
    const status = imported.variables.find((v) => ['number', 'integer'].includes(v.type) && /event|status/i.test(v.name))
      ?? imported.variables.find((v) => ['number', 'integer'].includes(v.type) && !['continuous', 'id'].includes(v.role));
    survivalStatusVariable.value = status?.id ?? '';
    survivalGroupVariable.value = categorical?.id ?? '';
    coxTimeVariable.value = timeVariable?.id ?? '';
    coxStatusVariable.value = status?.id ?? '';
    coxPredictorVariables.value = numeric.filter((v) => v.id !== coxTimeVariable.value && v.id !== coxStatusVariable.value).slice(0, 1).map((v) => v.id);
    coxStrataVariable.value = categorical?.id ?? '';
    // Without such columns no formula is left from the data before.
    coxFormula.value = coxFormulaOfChoice();
    coxSurvivalProfiles.value = [];
    coxSubgroupExposureVariable.value = '';
    coxSubgroupVariables.value = [];
    // The columns that are left to choose do not keep the name of a column of the data before.
    const ids = new Set(imported.variables.map((variable) => variable.id));
    for (const [name, option] of Object.entries(ctx.analysisOptionRefs)) {
      if (!COLUMN_SETTINGS.test(name)) continue;
      if (Array.isArray(option.value)) {
        if (option.value.some((id) => !ids.has(id))) option.value = option.value.filter((id) => ids.has(id));
      } else if (option.value && !ids.has(option.value)) option.value = '';
    }
  }

  function formulaAlias(variable, data = dataset.value) {
    return toAnalysisData({ ...data, rows: [] }).keyFor(variable.id);
  }

  // The formula of the columns chosen in the form ('' while one that is needed is missing).
  function glmFormulaOfChoice(data = dataset.value) {
    const response = data.variables.find((v) => v.id === glmResponseVariable.value);
    if (!response) return '';
    const { keyFor } = toAnalysisData({ ...data, rows: [] });
    const terms = glmPredictorVariables.value
      .filter((id) => id !== response.id)
      .map((id) => {
        const variable = data.variables.find((v) => v.id === id);
        if (!variable) return null;
        const alias = keyFor(variable.id);
        return ['factor', 'text'].includes(variable.type) || ['nominal', 'ordinal'].includes(variable.role) ? 'factor(' + alias + ')' : alias;
      }).filter(Boolean);
    return keyFor(response.id) + ' ~ ' + (terms.length ? terms.join(' + ') : '1');
  }
  function buildGlmFormula() { glmFormula.value = glmFormulaOfChoice() || glmFormula.value; }

  function coxFormulaOfChoice(data = dataset.value) {
    const time = data.variables.find((v) => v.id === coxTimeVariable.value);
    const status = data.variables.find((v) => v.id === coxStatusVariable.value);
    if (!time || !status) return '';
    const terms = coxPredictorVariables.value.map((id) => data.variables.find((v) => v.id === id)).filter((v) => v && v.id !== coxStrataVariable.value)
      // Coded numbers are categories, not one slope (with two codes both are the same).
      .map((v) => (['number', 'integer'].includes(v.type) && ['nominal', 'ordinal'].includes(v.role) && orderedLevels(v, data.rows.map((row) => row[v.name])).length > 2 ? 'factor(' + formulaAlias(v, data) + ')' : formulaAlias(v, data)));
    const strata = data.variables.find((v) => v.id === coxStrataVariable.value);
    if (strata) terms.push('strata(' + formulaAlias(strata, data) + ')');
    return 'Surv(' + formulaAlias(time, data) + ', ' + formulaAlias(status, data) + ') ~ ' + (terms.length ? terms.join(' + ') : '1');
  }
  function buildCoxFormula() { coxFormula.value = coxFormulaOfChoice() || coxFormula.value; }

  // The columns were added, deleted, moved or renamed: the formulas in the form keep meaning the same columns, before anything
  // else reads them (services/formula-columns.js). A formula that followed the chosen columns still does.
  const columnsOf = (data) => JSON.stringify((data.allVariables ?? data.variables).map(({ id, name }) => [id, name]));
  const compact = (text) => String(text).replace(/\s+/g, '');
  watch(dataset, (now, before) => {
    if (!before || columnsOf(now) === columnsOf(before)) return;
    const refs = ctx.analysisOptionRefs;
    const followed = [[glmFormula, glmFormulaOfChoice], [coxFormula, coxFormulaOfChoice]].filter(([formula, build]) => compact(formula.value) === compact(build(before)));
    const options = Object.fromEntries(Object.entries(refs).map(([key, control]) => [key, toRaw(control.value)]));
    const written = rewriteSettings(options, { from: formulaColumns(before), to: formulaColumns(now) });
    for (const [key, value] of Object.entries(written)) {
      if (JSON.stringify(value) !== JSON.stringify(options[key])) refs[key].value = value;
    }
    for (const [formula, build] of followed) formula.value = build(now) || formula.value;
  }, { flush: 'sync' });
  return {
    numericVariables, cumincStatusLevels, numericColumnVariables, categoricalVariables,
    regressionFactorVariables, coxProfileFormulaSupported, coxProfileVariables, coxProfileLevels,
    addCoxSurvivalProfile, removeCoxSurvivalProfile, nonparametricGroupCount, applyDatasetDefaults,
    formulaAlias, buildGlmFormula, buildCoxFormula, glmFormulaOfChoice, coxFormulaOfChoice,
  };
}
