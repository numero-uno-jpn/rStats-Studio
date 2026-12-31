<script setup>
import { computed, inject, ref, watch } from 'vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import FactorOrderField from '../../components/fields/FactorOrderField.vue';
import FormField from '../../components/fields/FormField.vue';
import FormulaField from '../../components/fields/FormulaField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import NumberListField from '../../components/fields/NumberListField.vue';
import TextField from '../../components/fields/TextField.vue';
import { optionText } from '../../i18n/options/index.js';
import { formulaAliases } from '../../services/analysisData.js';
import { isFactor, mentions } from '../../services/formula-words.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { buildLinearFormula, sameFormula } from '../../services/linear-formula.js';
import { followChoice, readModel } from '../../services/model-formula.js';
import { settingsRestored } from '../../services/settings-restored.js';
import { usedRows } from '../../services/used-rows.js';
import { ERROR_KINDS } from '../robust-errors.js';

const {
  dataset, locale, ordinalContrasts, ordinalFormula, ordinalPlotAt, ordinalPlotVariable, ordinalPredictorVariables, ordinalResponseVariable, ordinalStart, outcomeVariable, predictorVariable, regressionContrasts, regressionErrors, regressionEmmAdvancedOptionsJson, regressionEmmAt, regressionEmmByVariable, regressionEmmComparisons, regressionEmmEnabled, regressionEmmType, regressionEmmVariables, regressionFactorVariables, regressionFormula, regressionIntercept, regressionModelType, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const nameOf = (variable) => variable.label || variable.name;
const isNumber = (variable) => ['number', 'integer'].includes(variable.type);
const isCategory = (variable) => ['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text'].includes(variable.type);
const levelsOf = (variable) => orderedLevels(variable, usedRows(dataset.value).map((row) => row[variable.name]));
const variableOf = (id) => dataset.value.variables.find((variable) => variable.id === id);
const aliases = computed(() => new Map(formulaAliases(dataset.value).map(({ variable, alias }) => [variable.id, alias])));
const models = computed(() => [['linear', 'regressionLinearModel'], ['ordinal', 'regressionOrdinalLogistic']].map(([value, key]) => ({ value, name: t(key), note: O.value(`choice.regressionModelType.${value}.note`) })));

// An empty formula setting means "the chosen columns": the field shows that formula, and only another one is kept.
// Linear: a single number is the setting `predictorVariable`; anything else is kept as the formula, which the choice is read
// back from (services/model-formula.js).
const picked = ref(null); // the choice while a formula that cannot be read as parts is kept
watch(settingsRestored, () => { picked.value = null; });
const idOf = (alias) => [...aliases.value].find(([, own]) => own === alias)?.[0];
const linearPredictors = computed(() => {
  const written = readModel(regressionFormula.value)?.terms.map(({ name }) => idOf(name));
  const ids = written?.every(Boolean) ? written : (regressionFormula.value.trim() && picked.value) || [predictorVariable.value];
  return ids.filter((id) => variableOf(id) && id !== outcomeVariable.value);
});
const build = (ids, category = (id) => isCategory(variableOf(id))) => buildLinearFormula(aliases.value.get(outcomeVariable.value), ids.map((id) => ({ alias: aliases.value.get(id), category: category(id) })), regressionIntercept.value);
// `predictorVariable` alone enters as a number, also when the column holds codes.
const singleFormula = () => (variableOf(predictorVariable.value) && predictorVariable.value !== outcomeVariable.value ? build([predictorVariable.value], () => false) : '');
const linearFormula = () => (regressionFormula.value.trim() ? build(linearPredictors.value) : singleFormula());
const keptLinear = (text) => (sameFormula(text, singleFormula()) ? '' : text);
const byHand = computed(() => Boolean(regressionFormula.value.trim()) && !sameFormula(regressionFormula.value, linearFormula()));
function keepPredictor(ids) {
  picked.value = ids;
  predictorVariable.value = ids.find((id) => isNumber(variableOf(id)) && !isCategory(variableOf(id))) ?? '';
}
function choosePredictors(ids) {
  const [hand, was] = [byHand.value, build(linearPredictors.value)];
  keepPredictor(ids);
  if (!hand || (!ids.length && readModel(regressionFormula.value))) regressionFormula.value = keptLinear(build(ids));
  else regressionFormula.value = followChoice(regressionFormula.value, was, build(ids)) ?? regressionFormula.value;
}
// From the model builder, after its formula.
function takePredictors(ids) {
  keepPredictor(ids);
  regressionFormula.value = keptLinear(regressionFormula.value);
}
const ordinalFormulaOfChoice = () => {
  const y = aliases.value.get(ordinalResponseVariable.value);
  const terms = ordinalPredictorVariables.value.map((id) => aliases.value.get(id)).filter(Boolean);
  return y && terms.length ? `${y} ~ ${terms.join(' + ')}` : '';
};
const kept = (text, built) => (text.trim() === built ? '' : text);

// Linear: the categories in the model come from the formula.
const terms = computed(() => (regressionFormula.value.trim() || linearFormula()).split('~').slice(1).join('~'));
const inModel = (variable) => mentions(terms.value, aliases.value.get(variable.id));
const asFactor = (variable) => !isNumber(variable) || isFactor(terms.value, aliases.value.get(variable.id));
const factors = computed(() => regressionFactorVariables.value.filter((variable) => inModel(variable) && asFactor(variable)));
const byFactors = computed(() => factors.value.filter((variable) => !regressionEmmVariables.value.includes(variable.id)));
// The numeric columns of the model: the means are taken at a value of each.
const numbersInModel = computed(() => dataset.value.variables.filter((variable) => variable.id !== outcomeVariable.value && isNumber(variable) && inModel(variable) && !asFactor(variable)));
const emmAt = computed(() => readObject(regressionEmmAt.value));
// Written by hand in an earlier version: shown while it holds something, since it still counts.
const handWritten = computed(() => !['', '{}'].includes(regressionEmmAdvancedOptionsJson.value.trim()));
const transformed = computed(() => /\(/.test(regressionFormula.value.split('~')[0]));

// Ordinal
const ordinalResponse = computed(() => [variableOf(ordinalResponseVariable.value)].filter((variable) => variable && isCategory(variable)));
const ordinalPredictors = computed(() => ordinalPredictorVariables.value.map(variableOf).filter(Boolean));
const ordinalFactors = computed(() => ordinalPredictors.value.filter(isCategory));
const ordinalOthers = computed(() => ordinalPredictors.value.filter((variable) => variable.id !== ordinalPlotVariable.value));
const plotAlongNumber = computed(() => { const variable = variableOf(ordinalPlotVariable.value); return Boolean(variable && !isCategory(variable)); });
const readObject = (text) => { try { const value = JSON.parse(text || '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; } catch { return {}; } };
const contrasts = computed(() => readObject(ordinalContrasts.value));
const plotAt = computed(() => readObject(ordinalPlotAt.value));
function withEntry(object, variable, value) {
  const { [aliases.value.get(variable.id)]: _, ...rest } = object;
  return JSON.stringify(value === '' ? rest : { ...rest, [aliases.value.get(variable.id)]: value });
}
// The run splits the starting values at commas and semicolons only.
watch(ordinalStart, (text) => {
  const next = String(text ?? '').replace(/[、，；]/g, ', ').replace(/([^\s,;])\s+(?=[^\s,;])/g, '$1, ');
  if (next !== text) ordinalStart.value = next;
}, { immediate: true });
</script>

<template>
  <ChoiceField id="regression-model-type" name="regressionModelType" label="regressionModelType" :values="models" />
  <template v-if="regressionModelType === 'ordinal'">
    <ColumnField id="ordinal-response" name="ordinalResponseVariable" label="ordinalResponseVariable" kind="category" required />
    <FactorOrderField id="ordinal-levels" outcome name="ordinalLevels" :label-text="O('label.ordinalOrder')" help="ordinalOrder" :variables="ordinalResponse" empty="{}" />
    <ColumnListPicker id="ordinal-predictors" v-model="ordinalPredictorVariables" kind="predictors" required :min="1" :label="t('ordinalPredictorVariables')" :accepts="{ ids: dataset.variables.filter((v) => v.id !== ordinalResponseVariable).map((v) => v.id), reason: 'used' }" :dataset="dataset" :locale="locale" />
    <ChoiceField id="ordinal-method" name="ordinalMethod" label="ordinalMethod" :values="['logistic', 'probit', 'cloglog', 'loglog', 'cauchit']" code />
    <FormulaField id="ordinal-formula" :model-value="ordinalFormula.trim() ? ordinalFormula : ordinalFormulaOfChoice()" label="formula" help="formula" :build="ordinalFormulaOfChoice" :factor="() => false" :coded="({ role }) => ['nominal', 'ordinal'].includes(role)" :choose="(ids) => { ordinalPredictorVariables = ids; }" @update:model-value="ordinalFormula = kept($event, ordinalFormulaOfChoice())" />
    <FactorOrderField id="ordinal-factor-levels" name="ordinalLevels" :label-text="O('label.factorOrder')" help="factorOrder" :variables="ordinalFactors" :compares="({ id }) => (contrasts[aliases.get(id)] || 'contr.treatment') === 'contr.treatment'" empty="{}">
      <template #default="{ variable }">
        <ChoiceField :id="'ordinal-contrast-' + variable.id" :model-value="contrasts[aliases.get(variable.id)] || 'contr.treatment'" label="glmContrasts" help="contrast" set="contrast" :values="['contr.treatment', 'contr.sum', 'contr.helmert']" code @update:model-value="ordinalContrasts = withEntry(contrasts, variable, $event)" />
      </template>
    </FactorOrderField>
    <NumberField id="ordinal-confidence" name="ordinalConfidence" label="regressionConfidence" help="confidence" :min="0.001" :max="0.999" level />
    <h4>{{ t('ordinalProbabilityPlot') }}</h4>
    <ColumnField id="ordinal-plot-variable" name="ordinalPlotVariable" label="ordinalPlotVariable" :variables="ordinalPredictors" required />
    <ChoiceField id="ordinal-plot-type" name="ordinalPlotType" label="ordinalPlotType" :values="['prob', 'cum.prob']" />
    <FormField v-if="ordinalOthers.length" id="ordinal-plot-at" :label="O('label.ordinalPlotAt')" help="ordinalPlotAt" group>
      <div class="option-grid">
        <template v-for="variable in ordinalOthers" :key="variable.id">
          <ChoiceField v-if="isCategory(variable)" :id="'ordinal-plot-at-' + variable.id" :model-value="String(plotAt[aliases.get(variable.id)] ?? '')" :label-text="nameOf(variable)" help="ordinalPlotAt" :values="[{ value: '', name: t('automatic') }, ...levelsOf(variable).map((value) => ({ value, name: value }))]" @update:model-value="ordinalPlotAt = withEntry(plotAt, variable, $event)" />
          <NumberField v-else :id="'ordinal-plot-at-' + variable.id" :model-value="plotAt[aliases.get(variable.id)] ?? ''" :label-text="nameOf(variable)" help="ordinalPlotAt" empty="automatic" @update:model-value="ordinalPlotAt = withEntry(plotAt, variable, $event)" />
        </template>
      </div>
    </FormField>
    <MoreOptions>
      <template v-if="plotAlongNumber">
        <div class="option-grid">
          <NumberField id="ordinal-plot-from" name="ordinalPlotFrom" label="ordinalPlotFrom" help="ordinalPlotRange" empty="automatic" />
          <NumberField id="ordinal-plot-to" name="ordinalPlotTo" label="ordinalPlotTo" help="ordinalPlotRange" empty="automatic" />
        </div>
        <NumberField id="ordinal-plot-n" name="ordinalPlotN" label="ordinalPlotN" :min="2" :step="1" />
      </template>
      <ColumnField id="ordinal-weights" name="ordinalWeights" label="regressionWeights" help="weightsVariable" kind="numeric" empty="none" :exclude="[ordinalResponseVariable]" />
      <ColumnField id="ordinal-offset" name="ordinalOffset" label="ordinalOffset" kind="numeric" empty="none" :exclude="[ordinalResponseVariable]" />
      <ChoiceField id="ordinal-na-action" name="ordinalNaAction" label="ordinalNaAction" help="na" set="na" :values="['omit', 'exclude', 'fail']" code />
      <NumberListField id="ordinal-start" name="ordinalStart" label="ordinalStart" help="startValues" example="0, -1, 1" empty="automatic" />
      <div class="option-grid">
        <NumberField id="ordinal-reltol" name="ordinalReltol" label="ordinalReltol" help="epsilon" :min="0.000000000000001" />
        <NumberField id="ordinal-maxit" name="ordinalMaxit" label="ordinalMaxit" help="maxit" :min="1" :step="1" />
      </div>
    </MoreOptions>
  </template>
  <template v-else>
    <ColumnField id="outcome-variable" name="outcomeVariable" label="dependent" help="regressionOutcome" kind="numeric" required />
    <ColumnListPicker id="predictor-variable" :model-value="linearPredictors" kind="predictors" required :label="t('glmPredictors')" :accepts="{ ids: dataset.variables.filter((v) => v.id !== outcomeVariable).map((v) => v.id), reason: 'used' }" :dataset="dataset" :locale="locale" @update:model-value="choosePredictors" />
    <FormulaField id="regression-formula" :model-value="regressionFormula.trim() ? regressionFormula : linearFormula()" label="formula" help="formula" :build="linearFormula" :choose="takePredictors" @update:model-value="regressionFormula = keptLinear($event)" />
    <FactorOrderField id="regression-levels" name="regressionLevels" :label-text="O('label.factorOrder')" help="factorOrder" :variables="factors" :compares="({ id }) => (regressionContrasts[id] || 'contr.treatment') === 'contr.treatment'" format="list">
      <template #default="{ variable }">
        <ChoiceField :id="'regression-contrast-' + variable.id" :model-value="regressionContrasts[variable.id] || 'contr.treatment'" label="glmContrasts" help="contrast" set="contrast" :values="['contr.treatment', 'contr.sum', 'contr.helmert']" code @update:model-value="regressionContrasts = { ...regressionContrasts, [variable.id]: $event }" />
      </template>
    </FactorOrderField>
    <ChoiceField id="regression-errors" name="regressionErrors" :label-text="O('label.standardErrors')" help="standardErrors" set="standardErrors" :values="ERROR_KINDS" />
    <ColumnField v-if="regressionErrors === 'cluster'" id="regression-cluster" name="regressionClusterVariable" :label-text="O('label.clusterVariable')" help="clusterVariable" kind="any" required :exclude="[outcomeVariable]" />
    <NumberField id="regression-confidence" name="regressionConfidence" label="regressionConfidence" help="confidence" :min="0.001" :max="0.999" level />
    <section class="regression-emm-options">
      <CheckField id="regression-emm-enabled" name="regressionEmmEnabled" label="regressionEmmEnabled" />
      <template v-if="regressionEmmEnabled">
        <p v-if="!factors.length" class="option-field field-warning" role="status">{{ O(regressionFactorVariables.length ? 'regression.emm.noFactor' : 'regression.emm.noColumn') }}</p>
        <template v-else>
          <ColumnListPicker id="regression-emm-variables" v-model="regressionEmmVariables" kind="terms" required :label="t('regressionEmmVariables')" :accepts="{ ids: factors.map((v) => v.id), reason: 'notInModel' }" :dataset="dataset" :locale="locale" />
          <ColumnField v-if="byFactors.length || regressionEmmByVariable" id="regression-emm-by" name="regressionEmmByVariable" label="regressionEmmBy" :variables="byFactors" empty="none" />
          <NumberField id="regression-emm-level" name="regressionEmmLevel" label="regressionEmmLevel" help="confidence" :min="0.001" :max="0.999" :step="0.01" level />
          <ChoiceField v-if="transformed || regressionEmmType !== 'link'" id="regression-emm-type" name="regressionEmmType" label="regressionEmmType" :values="['link', 'response']" code />
          <ChoiceField id="regression-emm-adjust" name="regressionEmmAdjust" label="regressionEmmAdjust" set="emmAdjust" :values="['none', 'tukey', 'scheffe', 'sidak', 'bonferroni']" />
        </template>
      </template>
    </section>
    <MoreOptions>
      <CheckField v-if="!byHand" id="regression-intercept" name="regressionIntercept" label="regressionIntercept" />
      <ColumnField id="regression-weights" name="regressionWeights" label="regressionWeights" help="weightsVariable" kind="numeric" empty="none" :exclude="[outcomeVariable]" />
      <ChoiceField id="regression-na-action" name="regressionNaAction" label="regressionNaAction" help="na" set="na" :values="['omit', 'exclude', 'fail']" code />
      <template v-if="regressionEmmEnabled && factors.length">
        <ChoiceField id="regression-emm-weights" name="regressionEmmWeights" label="regressionEmmWeights" :values="['equal', 'proportional', 'outer', 'cells', 'flat']" code />
        <CheckField id="regression-emm-comparisons" name="regressionEmmComparisons" label="regressionEmmComparisons" />
        <template v-if="regressionEmmComparisons">
          <ChoiceField id="regression-emm-comparison-adjust" name="regressionEmmComparisonAdjust" label="regressionEmmComparisonAdjust" set="emmAdjust" :values="['tukey', 'scheffe', 'sidak', 'bonferroni', 'holm', 'none']" />
          <NumberField id="regression-emm-alpha" name="regressionEmmAlpha" label="regressionEmmAlpha" :min="0.001" :max="0.999" :step="0.01" />
        </template>
        <FormField v-if="numbersInModel.length" id="regression-emm-at" :label="O('label.regressionEmmAt')" help="regressionEmmAt" group>
          <div class="option-grid">
            <NumberListField v-for="variable in numbersInModel" :id="'regression-emm-at-' + variable.id" :key="variable.id" :model-value="emmAt[aliases.get(variable.id)] ?? ''" :label-text="nameOf(variable)" help="regressionEmmAt" example="45, 60" empty="automatic" @update:model-value="regressionEmmAt = withEntry(emmAt, variable, $event)" />
          </div>
        </FormField>
        <TextField v-if="handWritten" id="regression-emm-advanced-options" name="regressionEmmAdvancedOptionsJson" label="regressionEmmAdvancedOptions" :rows="2" json />
      </template>
    </MoreOptions>
  </template>
</template>
