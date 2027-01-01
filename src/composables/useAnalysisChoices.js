import { computed, toRaw, watch } from 'vue';
import { orderedLevels } from '../services/data-definitions.js';
import { createTranslator } from '../i18n/messages.js';
import { toAnalysisData } from '../services/analysisData.js';
import { isFactor, mentions, NAME } from '../services/formula-words.js';
import { formulaColumns, rewriteSettings } from '../services/formula-columns.js';
import { coxFormulaOf, followedFormulas, glmFormulaOf, rebuiltFormulas } from '../services/model-formulas.js';
import { followedRowFilters } from '../services/analysis-rows.js';
import { groupChoices, GROUP_SECTIONS, GROUP_SETTINGS } from '../services/group-choices.js';
import { usedRows } from '../services/used-rows.js';

const COLUMN_SETTINGS = /(Variables?|Responses|Predictors|LdaGrouping|CaRows|CaColumns|psCovariates|didCovariates)$|^(regressionWeights|glmWeights|glmOffset|coxWeights)$/;

/**
 * Dataset-derived choices for the analysis forms (variable lists by type, levels, Cox survival
 * profiles), the GLM and Cox formula builders, and applyDatasetDefaults, which resets variable
 * selections to sensible defaults when a new dataset arrives.
 */
export function useAnalysisChoices(ctx) {
  const {
    analysisVariable, contingencyColumnVariable, contingencyRowVariable, contingencySource, contingencyStrataVariable, correlationAdjustVariables, coxChangeVariables, coxFormula, coxPredictorVariables, coxStatusVariable, coxStrataVariable, coxSubgroupExposureVariable, coxSubgroupVariables,
    coxLevels, coxSurvivalProfiles, coxTimeVariable, cumincCencode, cumincStatusVariable, dataset, didCovariates, didFirstTreated, didGroupVariable, didOutcomeVariable, didTimeVariable, didTreatedValue, frequencyGoodness, frequencyShares, frequencyTestLevel, frequencyVariable,
    glmFormula, glmLevels, glmPredictorVariables, glmClusterVariable, glmTrialsVariable, regressionClusterVariable, glmResponseVariable, glmSubgroupExposureVariable, glmSubgroupVariables, groupVariable, locale, metaEffectVariable,
    metaSeVariable, metaStudyVariable, multivariateCanonicalFirst, multivariateCanonicalSecond, multivariateMcaVariables, multivariateMcaSupplementary, multivariateKmeansX, multivariateKmeansY, multivariatePredictors,
    multivariateResponses, multivariateVariables, networkReferenceGroup, networkTreatment1Variable,
    networkTreatment2Variable, networkTreatments, ordinalContrasts, ordinalFormula, ordinalLevels,
    ordinalOffset, ordinalPlotAt, ordinalPlotFrom, ordinalPlotTo, ordinalPlotVariable,
    ordinalPredictorVariables, ordinalResponseVariable, ordinalStart, ordinalWeights, outcomeVariable, regressionContrasts, regressionFormula, regressionLevels,
    predictorVariable, psCovariates, psOutcomeType, psTerms, psTreatedValue, psTreatmentVariable, selectedVariableId, survivalGroupVariable, survivalStatusVariable, survivalTimeVariable,
  } = ctx;
  const numericVariables = computed(() => dataset.value.variables.filter((v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous'));

  // The values of the status column in the rows used. The censoring value stays among them when the row filter leaves none of
  // its rows: another one, an event, must not be put in its place.
  const statusLevelsIn = (rows) => {
    const status = dataset.value.variables.find((variable) => variable.id === cumincStatusVariable.value);
    if (!status) return [];
    return orderedLevels(status, rows.map((row) => row[status.name]));
  };
  const allCumincStatusLevels = computed(() => statusLevelsIn(dataset.value.rows));
  const cumincStatusLevels = computed(() => {
    const used = statusLevelsIn(usedRows(dataset.value));
    const censoring = String(cumincCencode.value);
    return used.includes(censoring) || !allCumincStatusLevels.value.includes(censoring) ? used : [...used, censoring];
  });

  watch(allCumincStatusLevels, (levels) => {
    // Without the column the choice is kept: it comes back when the deletion is undone.
    if (levels.length && !levels.includes(String(cumincCencode.value))) cumincCencode.value = levels.includes('0') ? '0' : (levels[0] || '');
  }, { immediate: true });

  const numericColumnVariables = computed(() => dataset.value.variables.filter((v) => ['number', 'integer'].includes(v.type)));

  const categoricalVariables = computed(() => dataset.value.variables.filter((v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type))));

  const regressionFactorVariables = computed(() => categoricalVariables.value);

  const coxProfileFormulaSupported = computed(() => !/\b(?:strata|cluster|offset)\s*\(/i.test(coxFormula.value) && !/\bSurv\s*\([^)]*,[^)]*,/.test(coxFormula.value));

  const coxProfileVariables = computed(() => {
    const formula = coxFormula.value || '';
    const response = formula.match(new RegExp(`Surv\\s*\\(\\s*(${NAME})\\s*,\\s*(${NAME})`, 'iu'));
    const responseNames = new Set(response ? [response[1], response[2]] : []);
    return dataset.value.variables.map((variable) => {
      const formulaName = formulaAlias(variable);
      const isCategorical = categoricalVariables.value.some((candidate) => candidate.id === variable.id) || ['factor', 'text'].includes(variable.type) || isFactor(formula, formulaName);
      return { ...variable, formulaName, profileKind: isCategorical ? 'categorical' : 'numeric' };
    }).filter((variable) => mentions(formula, variable.formulaName) && !responseNames.has(variable.formulaName));
  });

  function coxProfileLevels(variable) {
    return orderedLevels(variable, usedRows(dataset.value).map((row) => row[variable.name]));
  }

  function addCoxSurvivalProfile() {
    const index = coxSurvivalProfiles.value.length + 1;
    const values = Object.fromEntries(coxProfileVariables.value.map((variable) => [variable.id, '']));
    coxSurvivalProfiles.value.push({ id: 'profile-' + Date.now() + '-' + index, label: createTranslator(locale.value)('coxProfile') + ' ' + index, values });
  }

  function removeCoxSurvivalProfile(index) {
    coxSurvivalProfiles.value.splice(index, 1);
  }

  // The test the form for groups leads to with these data (services/group-choices.js), for the guides and the literature.
  const groupTestChoices = computed(() => (GROUP_SECTIONS.includes(ctx.section.value)
    ? groupChoices(ctx.section.value, Object.fromEntries(GROUP_SETTINGS.map((name) => [name, ctx[name].value])), dataset.value, usedRows(dataset.value)) : null));

  function applyDatasetDefaults(imported) {
    ctx.analysisRowFilters.value = {};
    const numeric = imported.variables.filter((v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous');
    const categorical = imported.variables.find((v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type)));
    selectedVariableId.value = imported.variables[0]?.id ?? null;
    analysisVariable.value = numeric[0]?.id ?? '';
    multivariateVariables.value = numeric.slice(0, Math.min(4, numeric.length)).map((variable) => variable.id);
    multivariateKmeansX.value = numeric[0]?.id ?? '';
    for (const list of [multivariateCanonicalFirst, multivariateCanonicalSecond, multivariateMcaVariables, multivariateMcaSupplementary]) list.value = [];
    multivariateKmeansY.value = numeric[1]?.id ?? numeric[0]?.id ?? '';
    multivariateResponses.value = numeric.slice(0, 2).map((variable) => variable.id);
    const numericIds = new Set(numeric.map(({ id }) => id));
    const predictorDefaults = imported.variables.filter((variable) => !numericIds.has(variable.id) && variable.role !== 'id');
    multivariatePredictors.value = predictorDefaults.slice(0, 1).map((variable) => variable.id);
    outcomeVariable.value = numeric[0]?.id ?? '';
    predictorVariable.value = numeric[1]?.id ?? numeric[0]?.id ?? '';
    groupVariable.value = categorical?.id ?? '';
    // Which columns hold one person's measurements cannot be guessed.
    ctx.repeatedVariables.value = [];
    ctx.compareBy.value = 'mean';
    ctx.groupsGoal.value = 'auto';
    ctx.repeatedControl.value = '';
    ctx.controlGroup.value = '';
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
    frequencyGoodness.value = 'none';
    frequencyShares.value = '';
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
    const twoGroups = imported.variables.find((v) => v.role !== 'id' && ['nominal', 'ordinal'].includes(v.role) && orderedLevels(v, imported.rows.map((row) => row[v.name])).length === 2);
    const status = imported.variables.find((v) => ['number', 'integer'].includes(v.type) && /event|status/i.test(v.name))
      ?? imported.variables.find((v) => ['number', 'integer'].includes(v.type) && !['continuous', 'id'].includes(v.role));
    survivalStatusVariable.value = status?.id ?? '';
    survivalGroupVariable.value = categorical?.id ?? '';
    psTreatmentVariable.value = twoGroups?.id ?? '';
    psTreatedValue.value = '';
    // Which columns are the outcome and the time is for the user to say.
    didGroupVariable.value = twoGroups?.id ?? '';
    for (const option of [didOutcomeVariable, didTimeVariable, didTreatedValue, didFirstTreated]) option.value = '';
    didCovariates.value = [];
    psCovariates.value = [];
    psTerms.value = [];
    // The outcome is asked for once the groups are alike.
    psOutcomeType.value = 'none';
    coxTimeVariable.value = timeVariable?.id ?? '';
    coxStatusVariable.value = status?.id ?? '';
    coxPredictorVariables.value = numeric.filter((v) => v.id !== coxTimeVariable.value && v.id !== coxStatusVariable.value).slice(0, 1).map((v) => v.id);
    // No strata: a column that stratifies gets no hazard ratio, and is not offered as a covariate.
    coxStrataVariable.value = '';
    // Without such columns no formula is left from the data before.
    coxFormula.value = coxFormulaOfChoice();
    coxSurvivalProfiles.value = [];
    coxSubgroupExposureVariable.value = '';
    coxSubgroupVariables.value = [];
    coxChangeVariables.value = [];
    coxLevels.value = {};
    glmSubgroupExposureVariable.value = '';
    glmSubgroupVariables.value = [];
    glmClusterVariable.value = '';
    glmTrialsVariable.value = '';
    correlationAdjustVariables.value = [];
    contingencyStrataVariable.value = '';
    regressionClusterVariable.value = '';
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
  const chosen = () => Object.fromEntries(Object.entries(ctx.analysisOptionRefs).map(([key, control]) => [key, toRaw(control.value)]));
  const glmFormulaOfChoice = (data = dataset.value) => glmFormulaOf(chosen(), data);
  function buildGlmFormula() { glmFormula.value = glmFormulaOfChoice() || glmFormula.value; }

  const coxFormulaOfChoice = (data = dataset.value) => coxFormulaOf(chosen(), data);
  function buildCoxFormula() { coxFormula.value = coxFormulaOfChoice() || coxFormula.value; }
  // The formulas of the columns that the settings begin with.
  if (!glmFormula.value) buildGlmFormula();
  if (!coxFormula.value) buildCoxFormula();

  // The columns were added, deleted, moved or renamed, or have another type or scale: the formulas in the form keep meaning the
  // same columns, before anything else reads them (services/formula-columns.js). One that followed the chosen columns still does.
  const columnsOf = (data) => JSON.stringify((data.allVariables ?? data.variables).map(({ id, name, type, role }) => [id, name, type, role]));
  watch(dataset, (now, before) => {
    if (!before || columnsOf(now) === columnsOf(before)) return;
    const refs = ctx.analysisOptionRefs;
    const options = chosen();
    const followed = followedFormulas(options, before);
    const written = rewriteSettings(options, { from: formulaColumns(before), to: formulaColumns(now) });
    // The columns that are gone are named when it is run (analysis-dependencies.js unusableColumns).
    for (const [key, build] of [['glmFormula', glmFormulaOf], ['coxFormula', coxFormulaOf]]) if (followed.includes(key)) written[key] = build(written, now) || written[key];
    Object.assign(written, rebuiltFormulas(followed.filter((key) => key === 'regressionFormula'), options, written, before, now));
    written.analysisRowFilters = followedRowFilters(options.analysisRowFilters, before.allVariables ?? before.variables, now.allVariables ?? now.variables);
    for (const [key, value] of Object.entries(written)) {
      if (JSON.stringify(value) !== JSON.stringify(options[key])) refs[key].value = value;
    }
  }, { flush: 'sync' });
  return {
    numericVariables, cumincStatusLevels, numericColumnVariables, categoricalVariables,
    regressionFactorVariables, coxProfileFormulaSupported, coxProfileVariables, coxProfileLevels,
    addCoxSurvivalProfile, removeCoxSurvivalProfile, groupTestChoices, applyDatasetDefaults,
    formulaAlias, buildGlmFormula, buildCoxFormula, glmFormulaOfChoice, coxFormulaOfChoice,
  };
}
