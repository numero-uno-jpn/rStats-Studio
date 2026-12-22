<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import FormField from '../../components/fields/FormField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import TextField from '../../components/fields/TextField.vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import { optionText } from '../../i18n/options/index.js';
import { etsModelProblem, etsModelValues, notPositive, seriesValues } from '../ets/model-choice.js';

const {
  arimaAutoD, arimaAutoSeasonalD, arimaD, arimaIncludeConstant, arimaLambda, arimaMaxSeasonalD, arimaMaxSeasonalP, arimaMaxSeasonalQ, arimaSeasonal, arimaSeasonalD, arimaSeasonalP, arimaSeasonalQ, arimaStationary, arimaStepwise, dataset, etsAdditiveOnly, etsBeta, etsDamped, etsGamma, etsLambda, etsModel, etsPhi, etsRestrict, forecastCompareFrequency, forecastCompareFutureXreg, forecastCompareHoltExponential, forecastCompareHorizon, forecastCompareHwSeasonal, forecastCompareInitialWindow, forecastCompareModels, forecastCompareOrderVariable, forecastCompareReference, forecastCompareSesInitial, forecastCompareTslmSeason, forecastCompareTslmTrend, forecastCompareValueVariable, forecastCompareXregVariables, locale, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const LEVELS = [80, 90, 95, 99].map((value) => ({ value, name: `${value}%` }));
const GROUPS = [
  ['simple', ['naive', 'snaive', 'meanf', 'rwf']],
  ['smoothing', ['ses', 'holt', 'hw', 'ets', 'thetaf']],
  ['models', ['stlf', 'tslm', 'auto-arima', 'arima']],
  ['croston', ['croston', 'croston-sba', 'croston-sbj']],
];
const uses = (...ids) => ids.some((id) => forecastCompareModels.value.includes(id));
const toggle = (id, on) => { forecastCompareModels.value = on ? [...forecastCompareModels.value, id] : forecastCompareModels.value.filter((item) => item !== id); };
const nameOf = (id) => O.value(`choice.forecastMethod.${id}`);
const settingsOf = (id) => O.value('forecast.settings', { name: nameOf(id) });
const values = computed(() => seriesValues(dataset.value, forecastCompareValueVariable.value));
const positiveNeeded = computed(() => notPositive(values.value));
const seasonal = computed(() => forecastCompareFrequency.value > 1);

// The conditions of run.js, said before running.
const seasonalOrders = computed(() => [arimaSeasonalP, arimaSeasonalD, arimaSeasonalQ].some((order) => order.value > 0));
const needsSeason = computed(() => ['hw', 'stlf', 'tslm'].filter((id) => uses(id) && (id !== 'tslm' || forecastCompareTslmSeason.value)));
const neededWindow = computed(() => {
  const m = Number(forecastCompareFrequency.value);
  const autoSeasonal = arimaSeasonal.value && Number(arimaMaxSeasonalP.value) + Number(arimaMaxSeasonalQ.value) + Number(arimaMaxSeasonalD.value) > 0;
  return Math.max(2,
    uses('snaive') ? m + 1 : 0, uses('hw') ? m + 3 : 0, uses('stlf') ? 2 * m + 1 : 0,
    uses('tslm') ? (forecastCompareTslmSeason.value ? m + 2 : forecastCompareTslmTrend.value ? 3 : 2) : 0,
    uses('ets') && m > 1 && !etsModel.value.endsWith('N') ? 2 * m : 0,
    m > 1 && ((uses('arima') && seasonalOrders.value) || (uses('auto-arima') && autoSeasonal)) ? 2 * m + 1 : 0);
});
const windowProblem = computed(() => (Number(forecastCompareInitialWindow.value) < neededWindow.value ? O.value('forecast.problem.window', { n: neededWindow.value }) : ''));

const limits = computed(() => ({ restrict: etsRestrict.value, additiveOnly: etsAdditiveOnly.value }));
const models = computed(() => etsModelValues(O.value, etsModel.value, limits.value));
const modelProblem = computed(() => etsModelProblem(etsModel.value, limits.value, forecastCompareFrequency.value, values.value));
const trend = computed(() => etsModel.value[1] !== 'N');

const dropSeasonal = () => { for (const order of [arimaSeasonalP, arimaSeasonalD, arimaSeasonalQ]) order.value = 0; };
const differences = computed(() => Number(arimaD.value) + Number(arimaSeasonalD.value));
const isEmpty = (value) => String(value ?? '').trim() === '';

const xregNames = computed(() => forecastCompareXregVariables.value.map((id) => { const variable = dataset.value.variables.find((item) => item.id === id); return variable ? variable.label || variable.name : id; }).join(', '));
const xregReady = computed(() => {
  const lines = forecastCompareFutureXreg.value.trim().split(/\r?\n/).map((line) => (line.trim() ? line.trim().split(/[,;\t ]+/).map(Number) : []));
  return lines.length === Number(forecastCompareHorizon.value) && lines.every((line) => line.length === forecastCompareXregVariables.value.length && line.every(Number.isFinite));
});
</script>

<template>
  <ColumnField id="fc-value-variable" name="forecastCompareValueVariable" label="etsSeriesVariable" help="seriesValue" kind="numeric" required :exclude="[forecastCompareOrderVariable]" />
  <ColumnField id="fc-order-variable" name="forecastCompareOrderVariable" label="arimaOrder" help="seriesOrder" empty="arimaWorksheetOrder" :exclude="[forecastCompareValueVariable]" />
  <div class="option-grid">
    <NumberField id="fc-frequency" name="forecastCompareFrequency" label="etsFrequency" help="seriesFrequency" :min="1" :step="1" />
    <NumberField id="fc-horizon" name="forecastCompareHorizon" label="etsForecastHorizon" help="validationHorizon" :min="1" :step="1" />
    <NumberField id="fc-initial-window" name="forecastCompareInitialWindow" label="tscvInitialWindow" help="validationWindow" :min="2" :step="1">
      <p v-if="windowProblem" class="field-warning" role="status">{{ windowProblem }}</p>
    </NumberField>
  </div>
  <FormField id="fc-models" class="fc-methods" :label="t('forecastCompareModels')" help="forecastCompareModels" required group>
    <div v-for="[group, ids] in GROUPS" :key="group">
      <p class="fc-methods-group">{{ O(`forecast.group.${group}`) }}</p>
      <div class="option-grid">
        <!-- What each method does is written below it, so there is no (i). -->
        <CheckField v-for="id in ids" :id="'fc-method-' + id" :key="id" :label-text="nameOf(id)" :help="''" :note="O(`choice.forecastMethod.${id}.note`)" :model-value="uses(id)" @update:model-value="toggle(id, $event)" />
      </div>
    </div>
    <p v-if="forecastCompareModels.length < 2" class="field-warning" role="status">{{ O('forecast.problem.two') }}</p>
    <p v-if="!seasonal && needsSeason.length" class="field-warning" role="status">{{ O('forecast.problem.frequency', { names: needsSeason.map(nameOf).join(' / ') }) }}</p>
  </FormField>
  <ChoiceField id="fc-reference" name="forecastCompareReference" label="forecastCompareReference" set="forecastMethod" :values="forecastCompareModels">
    <p v-if="!forecastCompareModels.includes(forecastCompareReference)" class="field-warning" role="status">{{ O('forecast.problem.reference') }}</p>
  </ChoiceField>
  <ChoiceField id="fc-alternative" name="forecastCompareAlternative" label="forecastCompareAlternative" :values="['two.sided', 'less', 'greater']" />
  <ChoiceField id="fc-level" name="forecastCompareLevel" label="arimaForecastLevel" help="forecastLevel" :values="LEVELS" />

  <MoreOptions v-if="uses('rwf')" :title="settingsOf('rwf')">
    <CheckField id="fc-rwf-drift" :label-text="O('label.forecastCompareDrift')" name="forecastCompareDrift" />
  </MoreOptions>
  <MoreOptions v-if="uses('ses')" :title="settingsOf('ses')">
    <ChoiceField id="fc-ses-initial" name="forecastCompareSesInitial" label="forecastCompareInitial" help="smoothingInitial" set="smoothingInitial" :values="['optimal', 'simple']" />
    <NumberField id="fc-ses-alpha" name="forecastCompareSesAlpha" help="etsAlpha" :label-text="O('label.etsAlpha')" :min="forecastCompareSesInitial === 'simple' ? 0 : 0.0001" :max="forecastCompareSesInitial === 'simple' ? 1 : 0.9999" empty="automatic" />
  </MoreOptions>
  <MoreOptions v-if="uses('holt')" :title="settingsOf('holt')">
    <CheckField id="fc-holt-damped" name="forecastCompareHoltDamped" help="smoothingDamped" :label-text="O('label.smoothingDamped')" />
    <CheckField id="fc-holt-exponential" name="forecastCompareHoltExponential" :label-text="O('label.forecastCompareHoltExponential')" />
    <p v-if="forecastCompareHoltExponential && positiveNeeded" class="field-warning fc-warning" role="status">{{ O('series.problem.positive') }}</p>
    <ChoiceField id="fc-holt-initial" name="forecastCompareHoltInitial" label="forecastCompareInitial" help="smoothingInitial" set="smoothingInitial" :values="['optimal', 'simple']" />
  </MoreOptions>
  <MoreOptions v-if="uses('hw')" :title="settingsOf('hw')">
    <ChoiceField id="fc-hw-seasonal" name="forecastCompareHwSeasonal" label="forecastCompareSeasonal" :values="['additive', 'multiplicative']">
      <p v-if="forecastCompareHwSeasonal === 'multiplicative' && positiveNeeded" class="field-warning" role="status">{{ O('series.problem.positive') }}</p>
    </ChoiceField>
    <CheckField id="fc-hw-damped" name="forecastCompareHwDamped" help="smoothingDamped" :label-text="O('label.smoothingDamped')" />
    <ChoiceField id="fc-hw-initial" name="forecastCompareHwInitial" label="forecastCompareInitial" help="smoothingInitial" set="smoothingInitial" :values="['optimal', 'simple']" />
  </MoreOptions>
  <MoreOptions v-if="uses('tslm')" :title="settingsOf('tslm')">
    <CheckField id="fc-tslm-trend" name="forecastCompareTslmTrend" label="forecastCompareTslmTrend" />
    <CheckField id="fc-tslm-season" name="forecastCompareTslmSeason" label="forecastCompareTslmSeason" />
  </MoreOptions>
  <MoreOptions v-if="uses('croston', 'croston-sba', 'croston-sbj')" :title="settingsOf('croston')">
    <NumberField id="fc-croston-alpha" name="forecastCompareCrostonAlpha" label="forecastCompareCrostonAlpha" :min="0" :max="1" :step="0.01" />
  </MoreOptions>
  <MoreOptions v-if="uses('ets')" :title="settingsOf('ets')" open>
    <ChoiceField id="fc-ets-model" name="etsModel" label="etsModel" :values="models">
      <p v-if="modelProblem" class="field-warning" role="status">{{ O(modelProblem) }}</p>
    </ChoiceField>
    <ChoiceField v-if="trend || etsDamped === 'yes'" id="fc-ets-damped" name="etsDamped" label="etsDamped" :values="['auto', 'yes', 'no']">
      <p v-if="!trend" class="field-warning" role="status">{{ O('ets.problem.damped') }}</p>
    </ChoiceField>
    <NumberField id="fc-ets-lambda" name="etsLambda" help="boxCoxLambda" :label-text="O('label.boxCoxLambda')" empty="etsNoTransform">
      <p v-if="etsLambda !== '' && positiveNeeded" class="field-warning" role="status">{{ O('series.problem.positive') }}</p>
    </NumberField>
    <CheckField v-if="etsLambda !== ''" id="fc-ets-bias-adj" name="etsForecastBiasAdj" label="etsForecastBiasAdj" help="forecastBiasAdj" />
    <ChoiceField id="fc-ets-ic" name="etsIc" label="etsInformationCriterion" help="modelCriterion" set="modelCriterion" :values="['aicc', 'aic', 'bic']" />
    <CheckField id="fc-ets-restrict" name="etsRestrict" :label-text="O('label.etsRestrict')" />
    <CheckField id="fc-ets-additive-only" name="etsAdditiveOnly" :label-text="O('label.etsAdditiveOnly')" />
    <CheckField v-if="etsModel[1] === 'Z' && !etsAdditiveOnly" id="fc-ets-multiplicative-trend" name="etsAllowMultiplicativeTrend" :label-text="O('label.etsAllowMultiplicativeTrend')" />
    <ChoiceField id="fc-ets-optcrit" name="etsOptCrit" label="etsEstimationCriterion" :values="['lik', 'mse']" />
    <div class="option-grid">
      <NumberField id="fc-ets-alpha" name="etsAlpha" :label-text="O('label.etsAlpha')" :min="0.0001" :max="0.9999" empty="automatic" />
      <NumberField v-if="trend || etsBeta !== ''" id="fc-ets-beta" name="etsBeta" :label-text="O('label.etsBeta')" :min="0.0001" :max="0.9999" empty="automatic" />
      <NumberField v-if="!etsModel.endsWith('N') || etsGamma !== ''" id="fc-ets-gamma" name="etsGamma" :label-text="O('label.etsGamma')" :min="0.0001" :max="0.9999" empty="automatic" />
      <NumberField v-if="(trend && etsDamped !== 'no') || etsPhi !== ''" id="fc-ets-phi" name="etsPhi" :label-text="O('label.etsPhi')" :min="0.8" :max="0.98" empty="automatic" />
      <NumberField id="fc-ets-npaths" name="etsNpaths" :label-text="O('label.etsNpaths')" :min="1" :step="1" empty="automatic" />
      <NumberField id="fc-ets-seed" name="etsSeed" label="etsRandomSeed" :min="-2147483647" :max="2147483647" :step="1" empty="automatic" />
    </div>
  </MoreOptions>
  <MoreOptions v-if="uses('arima')" :title="settingsOf('arima')" open>
    <div class="option-grid arima-orders">
      <NumberField id="fc-arima-p" name="arimaP" :label-text="O('label.arimaP')" :min="0" :step="1" />
      <NumberField id="fc-arima-d" name="arimaD" :label-text="O('label.arimaD')" :min="0" :step="1" />
      <NumberField id="fc-arima-q" name="arimaQ" :label-text="O('label.arimaQ')" :min="0" :step="1" />
    </div>
    <p v-if="!seasonal && seasonalOrders" class="field-warning fc-warning" role="status">{{ O('arima.problem.seasonal') }} <button type="button" class="ui-button ui-button--text" @click="dropSeasonal">{{ O('arima.use.nonseasonal') }}</button></p>
    <div v-if="seasonal || seasonalOrders" class="option-grid arima-orders">
      <NumberField id="fc-arima-sp" name="arimaSeasonalP" help="arimaSP" :label-text="O('label.arimaSP')" :min="0" :step="1" />
      <NumberField id="fc-arima-sd" name="arimaSeasonalD" help="arimaSD" :label-text="O('label.arimaSD')" :min="0" :step="1" />
      <NumberField id="fc-arima-sq" name="arimaSeasonalQ" help="arimaSQ" :label-text="O('label.arimaSQ')" :min="0" :step="1" />
    </div>
    <ChoiceField id="fc-arima-constant" name="arimaIncludeConstant" label="forecastCompareArimaConstant" :values="['auto', 'yes', 'no']" />
    <template v-if="arimaIncludeConstant === 'auto'">
      <CheckField v-if="differences === 0" id="fc-arima-include-mean" name="arimaIncludeMean" label="arimaIncludeMean" />
      <CheckField v-if="differences < 2" id="fc-arima-include-drift" name="arimaIncludeDrift" label="arimaIncludeDrift" />
    </template>
    <ChoiceField id="fc-arima-method" name="arimaMethod" label="arimaMethod" :values="['CSS-ML', 'ML', 'CSS']" code />
  </MoreOptions>
  <MoreOptions v-if="uses('auto-arima')" :title="settingsOf('auto-arima')">
    <CheckField id="fc-arima-seasonal" name="arimaSeasonal" label="forecastCompareArimaSeasonal" />
    <ChoiceField id="fc-arima-ic" name="arimaIc" label="arimaInformationCriterion" help="modelCriterion" set="modelCriterion" :values="['aicc', 'aic', 'bic']" />
    <CheckField id="fc-arima-stepwise" name="arimaStepwise" label="arimaStepwise" />
    <CheckField id="fc-arima-approximation" name="arimaApproximation" label="arimaApproximation" />
    <NumberField v-if="arimaStepwise" id="fc-arima-nmodels" name="arimaNmodels" label="arimaSearchLimit" :min="1" :step="1" />
    <NumberField v-else id="fc-arima-max-order" name="arimaMaxOrder" label="arimaMaxOrder" :min="0" :step="1" />
    <div class="option-grid">
      <NumberField id="fc-arima-max-p" name="arimaMaxP" help="arimaMax" :label-text="O('label.arimaMax', { name: 'p' })" :min="0" :step="1" />
      <NumberField id="fc-arima-max-q" name="arimaMaxQ" help="arimaMax" :label-text="O('label.arimaMax', { name: 'q' })" :min="0" :step="1" />
      <template v-if="arimaSeasonal">
        <NumberField id="fc-arima-max-P" name="arimaMaxSeasonalP" help="arimaMax" :label-text="O('label.arimaMax', { name: 'P' })" :min="0" :step="1" />
        <NumberField id="fc-arima-max-Q" name="arimaMaxSeasonalQ" help="arimaMax" :label-text="O('label.arimaMax', { name: 'Q' })" :min="0" :step="1" />
      </template>
    </div>
    <div v-if="arimaStepwise" class="option-grid">
      <NumberField id="fc-arima-start-p" name="arimaStartP" help="arimaStart" :label-text="O('label.arimaStart', { name: 'p' })" :min="0" :step="1" />
      <NumberField id="fc-arima-start-q" name="arimaStartQ" help="arimaStart" :label-text="O('label.arimaStart', { name: 'q' })" :min="0" :step="1" />
      <template v-if="arimaSeasonal">
        <NumberField id="fc-arima-start-P" name="arimaStartSeasonalP" help="arimaStart" :label-text="O('label.arimaStart', { name: 'P' })" :min="0" :step="1" />
        <NumberField id="fc-arima-start-Q" name="arimaStartSeasonalQ" help="arimaStart" :label-text="O('label.arimaStart', { name: 'Q' })" :min="0" :step="1" />
      </template>
    </div>
    <CheckField id="fc-arima-stationary" name="arimaStationary" label="arimaStationary" />
    <template v-if="!arimaStationary">
      <div class="option-grid">
        <NumberField id="fc-arima-d-auto" name="arimaAutoD" label="forecastCompareArimaFixedD" help="arimaFixedD" :min="0" :step="1" empty="automatic" />
        <NumberField v-if="arimaSeasonal" id="fc-arima-D-auto" name="arimaAutoSeasonalD" label="forecastCompareArimaFixedSeasonalD" help="arimaFixedD" :min="0" :step="1" empty="automatic" />
      </div>
      <template v-if="isEmpty(arimaAutoD)">
        <ChoiceField id="fc-arima-test" name="arimaTest" label="arimaUnitRootTest" help="unitRootTest" set="unitRootTest" :values="['kpss', 'adf', 'pp']" />
        <div class="option-grid">
          <NumberField id="fc-arima-alpha" name="arimaAlpha" label="forecastCompareArimaAlpha" help="unitRootAlpha" :min="0.01" :max="0.1" :step="0.01" />
          <NumberField id="fc-arima-max-d" name="arimaMaxD" label="arimaMaxDifferencing" :min="0" :step="1" />
        </div>
      </template>
      <template v-if="arimaSeasonal && isEmpty(arimaAutoSeasonalD)">
        <ChoiceField id="fc-arima-seasonal-test" name="arimaSeasonalTest" label="arimaSeasonalTest" help="seasonalDiffTest" set="seasonalDiffTest" :values="['seas', 'ocsb']" />
        <NumberField id="fc-arima-max-D" name="arimaMaxSeasonalD" label="arimaMaxSeasonalDifferencing" help="arimaMaxD" :min="0" :step="1" />
      </template>
      <CheckField id="fc-arima-allow-drift" name="arimaAllowDrift" label="arimaAllowDrift" />
    </template>
    <CheckField id="fc-arima-allow-mean" name="arimaAllowMean" label="arimaAllowMean" />
  </MoreOptions>
  <p v-if="uses('auto-arima') && arimaSeasonal && !seasonal" class="field-warning fc-warning" role="status">{{ O('arima.problem.autoSeasonal') }} <button type="button" class="ui-button ui-button--text" @click="arimaSeasonal = false">{{ O('arima.use.autoNonseasonal') }}</button></p>
  <template v-if="uses('arima', 'auto-arima')">
    <MoreOptions :title="O('forecast.settings.arimaBoth')">
      <ChoiceField id="fc-arima-lambda" name="arimaLambda" label="arimaBoxCox" :values="['none', 'auto']">
        <p v-if="arimaLambda === 'auto' && positiveNeeded" class="field-warning" role="status">{{ O('series.problem.positive') }}</p>
      </ChoiceField>
      <CheckField v-if="arimaLambda === 'auto'" id="fc-arima-bias-adj" name="arimaBiasAdj" label="arimaBiasAdj" help="forecastBiasAdj" />
    </MoreOptions>
    <ColumnListPicker id="fc-arima-xreg" v-model="forecastCompareXregVariables" kind="covariates" :label="O('label.forecastCompareXreg')" :accepts="{ ids: dataset.variables.filter((v) => v.id !== forecastCompareValueVariable).map((v) => v.id), reason: 'used' }" :dataset="dataset" :locale="locale" />
    <template v-if="forecastCompareXregVariables.length">
      <TextField id="fc-arima-future-xreg" name="forecastCompareFutureXreg" label="forecastCompareFutureXreg" :rows="6" :note="O('forecast.xreg.order', { names: xregNames })" />
      <p v-if="!xregReady" class="field-warning fc-warning" role="status">{{ O('forecast.problem.xreg', { rows: forecastCompareHorizon, columns: forecastCompareXregVariables.length }) }}</p>
    </template>
  </template>
  <MoreOptions>
    <NumberField id="fc-power" name="forecastComparePower" :label-text="O('label.forecastComparePower')" :min="0.1" :step="0.1" />
  </MoreOptions>
</template>

<style scoped>
/* p, d, q in one row. */
.arima-orders { grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr)); }
.fc-methods { max-width: 56rem !important; }
.fc-methods > div, .fc-methods .option-grid { max-width: none; }
.fc-methods-group { margin: 8px 0 4px; color: var(--theme-text-secondary); font-size: 14px; font-weight: 700; }
.fc-warning { margin: 0 0 16px; max-width: 40rem; }
</style>
