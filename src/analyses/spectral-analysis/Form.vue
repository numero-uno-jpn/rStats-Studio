<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import NumberListField from '../../components/fields/NumberListField.vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import { optionText } from '../../i18n/options/index.js';
import { readNumbers } from '../../services/number-list.js';

const {
  dataset, locale, spectrumCpgramEnabled, spectrumDetrend, spectrumKernelCoefficients, spectrumKernelM, spectrumKernelR, spectrumKernelType, spectrumMethod, spectrumSeriesVariables, spectrumSmoothingMode, spectrumSpans, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// run.js splits these lists at commas only, but the field also reads spaces and semicolons: keep them with commas.
const commas = (text) => text.normalize('NFKC').replace(/\s*[,;、\s]\s*(?=[\d.])/g, ', ');
const weightSum = computed(() => {
  const { numbers, bad } = readNumbers(spectrumKernelCoefficients.value);
  return bad.length || !numbers.length ? 1 : numbers.reduce((sum, weight, index) => sum + (index ? 2 : 1) * weight, 0);
});
</script>

<template>
  <ColumnListPicker id="spectrum-series" v-model="spectrumSeriesVariables" kind="series" required :max="spectrumMethod === 'ar' ? 1 : undefined" :label="t('spectrumSeries')" :dataset="dataset" :locale="locale" />
  <NumberField id="spectrum-frequency" name="spectrumFrequency" :label-text="O('label.spectrumFrequency')" :min="0.001" />
  <ChoiceField id="spectrum-method" name="spectrumMethod" label="spectrumMethod" :values="['pgram', 'ar']" />
  <template v-if="spectrumMethod === 'pgram'">
    <ChoiceField id="spectrum-smoothing" name="spectrumSmoothingMode" label="spectrumSmoothing" :values="['spans', 'raw', 'kernel']" />
    <NumberListField v-if="spectrumSmoothingMode === 'spans'" id="spectrum-spans" name="spectrumSpans" label="spectrumSpans" example="3, 3" integer :model-value="spectrumSpans" @update:model-value="spectrumSpans = commas($event)" />
    <template v-if="spectrumSmoothingMode === 'kernel'">
      <ChoiceField id="spectrum-kernel-type" name="spectrumKernelType" label="spectrumKernelType" :values="['modified.daniell', 'daniell', 'fejer', 'dirichlet', 'custom']" />
      <NumberListField v-if="['daniell', 'modified.daniell'].includes(spectrumKernelType)" id="spectrum-kernel-m" name="spectrumKernelM" label="spectrumKernelM" example="1, 1" integer :model-value="spectrumKernelM" @update:model-value="spectrumKernelM = commas($event)" />
      <NumberField v-if="['dirichlet', 'fejer'].includes(spectrumKernelType)" id="spectrum-kernel-r" name="spectrumKernelR" label="spectrumKernelR" :min="1" :step="1">
        <p v-if="spectrumKernelType === 'dirichlet' && spectrumKernelR > 1" class="field-warning" role="status">{{ O('spectrum.problem.dirichlet') }}</p>
      </NumberField>
      <template v-if="spectrumKernelType === 'custom'">
        <NumberListField id="spectrum-kernel-coef" name="spectrumKernelCoefficients" label="spectrumKernelCoefficients" example="0.5, 0.25" :model-value="spectrumKernelCoefficients" @update:model-value="spectrumKernelCoefficients = commas($event)" />
        <p v-if="Math.abs(weightSum - 1) > 1e-6" class="field-warning spectrum-weights" role="status">{{ O('spectrum.problem.weights', { sum: Number(weightSum.toFixed(4)) }) }}</p>
      </template>
    </template>
    <CheckField id="spectrum-detrend" name="spectrumDetrend" label="spectrumDetrend" />
    <CheckField v-if="!spectrumDetrend" id="spectrum-demean" name="spectrumDemean" label="spectrumDemean" />
  </template>
  <ChoiceField v-else id="spectrum-ar-method" name="spectrumArMethod" label="spectrumArMethod" :values="['yule-walker', 'burg', 'ols', 'mle']" />
  <ChoiceField id="spectrum-na-action" name="spectrumNaAction" label="spectrumNaAction" help="seriesNa" set="seriesNa" :values="['fail', 'omit', 'contiguous', 'pass']" />
  <CheckField id="spectrum-cpgram" name="spectrumCpgramEnabled" label="spectrumCpgram" />
  <CheckField id="spectrum-log-y" name="spectrumLogY" label="spectrumLogY" />
  <MoreOptions v-if="spectrumMethod === 'pgram'">
    <div class="option-grid">
      <NumberField id="spectrum-taper" name="spectrumTaper" label="spectrumTaper" :min="0" :max="0.5" :step="0.01" />
      <NumberField id="spectrum-pad" name="spectrumPad" label="spectrumPad" :min="0" :step="0.1" />
    </div>
    <CheckField id="spectrum-fast" name="spectrumFast" label="spectrumFast" />
  </MoreOptions>
  <MoreOptions v-else>
    <NumberField id="spectrum-ar-order" name="spectrumArOrder" :label-text="O('label.spectrumArOrder')" :min="1" :step="1" empty="automatic" />
    <NumberField id="spectrum-nfreq" name="spectrumNFreq" label="spectrumNFreq" :min="1" :step="1" />
    <NumberField v-if="spectrumCpgramEnabled" id="spectrum-taper" name="spectrumTaper" label="spectrumTaper" :min="0" :max="0.5" :step="0.01" />
  </MoreOptions>
</template>

<style scoped>
.spectrum-weights { margin: -8px 0 16px; max-width: 40rem; }
</style>
