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
import OrderFields from '../arima/OrderFields.vue';
import SearchFields from '../arima/SearchFields.vue';
import FitFields from '../ets/FitFields.vue';
import ModelFields from '../ets/ModelFields.vue';
import { notPositive, seriesValues } from '../ets/model-choice.js';

const {
  arimaIncludeConstant, arimaLambda, arimaMaxSeasonalD, arimaMaxSeasonalP, arimaMaxSeasonalQ, arimaSeasonal, arimaSeasonalD, arimaSeasonalP, arimaSeasonalQ, dataset, etsModel, forecastCompareFrequency, forecastCompareFutureXreg, forecastCompareHoltExponential, forecastCompareHorizon, forecastCompareHwSeasonal, forecastCompareInitialWindow, forecastCompareModels, forecastCompareOrderVariable, forecastCompareReference, forecastCompareSesInitial, forecastCompareTslmSeason, forecastCompareTslmTrend, forecastCompareValueVariable, forecastCompareXregVariables, locale, t,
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
    <ModelFields id="fc-ets" :frequency="forecastCompareFrequency" :values="values" />
    <FitFields id="fc-ets" :nmse="false" />
  </MoreOptions>
  <MoreOptions v-if="uses('arima')" :title="settingsOf('arima')" open>
    <OrderFields id="fc-arima" :seasonal="seasonal" :terms="arimaIncludeConstant === 'auto'">
      <ChoiceField id="fc-arima-constant" name="arimaIncludeConstant" label="forecastCompareArimaConstant" :values="['auto', 'yes', 'no']" />
    </OrderFields>
    <ChoiceField id="fc-arima-method" name="arimaMethod" label="arimaMethod" :values="['CSS-ML', 'ML', 'CSS']" code />
  </MoreOptions>
  <MoreOptions v-if="uses('auto-arima')" :title="settingsOf('auto-arima')">
    <CheckField id="fc-arima-seasonal" name="arimaSeasonal" label="forecastCompareArimaSeasonal" />
    <SearchFields id="fc-arima" :seasonal="arimaSeasonal">
      <CheckField id="fc-arima-approximation" name="arimaApproximation" label="arimaApproximation" />
    </SearchFields>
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
