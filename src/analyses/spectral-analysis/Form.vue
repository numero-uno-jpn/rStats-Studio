<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  loadSpectrumExample, numericColumnVariables, spectrumArMethod, spectrumArOrder, spectrumCpgramEnabled, spectrumDemean, spectrumDetrend, spectrumFast, spectrumFrequency, spectrumKernelCoefficients, spectrumKernelM, spectrumKernelR, spectrumKernelType, spectrumLogY, spectrumMethod, spectrumNFreq, spectrumNaAction, spectrumPad, spectrumSeriesVariables, spectrumSmoothingMode, spectrumSpans, spectrumTaper, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><span class="form-label">{{ t('spectrumSeries') }}</span>
      <div class="checkbox-grid"><label v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" class="checkbox-field"><input v-model="spectrumSeriesVariables" type="checkbox" :value="v.id"> {{ v.name }}</label></div>
    </div>
    <div class="form-grid two-columns">
      <div class="form-field"><label for="spectrum-method">{{ t('spectrumMethod') }}</label><select id="spectrum-method" v-model="spectrumMethod"><option value="pgram">{{ t('spectrumPgram') }}</option><option value="ar">{{ t('spectrumAr') }}</option></select></div>
      <div class="form-field"><label for="spectrum-frequency">{{ t('etsFrequency') }}</label><input id="spectrum-frequency" v-model.number="spectrumFrequency" type="number" min="1" step="1"></div>
      <div class="form-field"><label for="spectrum-taper">{{ t('spectrumTaper') }}</label><input id="spectrum-taper" v-model.number="spectrumTaper" type="number" min="0" max="0.5" step="0.01"></div>
      <div class="form-field" v-if="spectrumMethod==='pgram'"><label for="spectrum-pad">{{ t('spectrumPad') }}</label><input id="spectrum-pad" v-model.number="spectrumPad" type="number" min="0" step="0.1"></div>
    </div>
    <template v-if="spectrumMethod==='pgram'">
      <div class="form-field"><label for="spectrum-smoothing">{{ t('spectrumSmoothing') }}</label><select id="spectrum-smoothing" v-model="spectrumSmoothingMode"><option value="raw">{{ t('spectrumRaw') }}</option><option value="spans">spans</option><option value="kernel">kernel</option></select></div>
      <div class="form-field" v-if="spectrumSmoothingMode==='spans'"><label for="spectrum-spans">{{ t('spectrumSpans') }}</label><input id="spectrum-spans" v-model="spectrumSpans" placeholder="3,3"></div>
      <template v-if="spectrumSmoothingMode==='kernel'">
        <div class="form-field"><label for="spectrum-kernel-type">{{ t('spectrumKernelType') }}</label><select id="spectrum-kernel-type" v-model="spectrumKernelType"><option value="daniell">daniell</option><option value="modified.daniell">modified.daniell</option><option value="dirichlet">dirichlet</option><option value="fejer">fejer</option><option value="custom">custom coefficients</option></select></div>
        <div class="form-field" v-if="['daniell','modified.daniell'].includes(spectrumKernelType)"><label for="spectrum-kernel-m">{{ t('spectrumKernelM') }}</label><input id="spectrum-kernel-m" v-model="spectrumKernelM" placeholder="1,1"></div>
        <div class="form-field" v-if="['dirichlet','fejer'].includes(spectrumKernelType)"><label for="spectrum-kernel-r">{{ t('spectrumKernelR') }}</label><input id="spectrum-kernel-r" v-model.number="spectrumKernelR" type="number" min="1" step="1"></div>
        <div class="form-field" v-if="spectrumKernelType==='custom'"><label for="spectrum-kernel-coef">{{ t('spectrumKernelCoefficients') }}</label><input id="spectrum-kernel-coef" v-model="spectrumKernelCoefficients" placeholder="0.5,0.25"></div>
      </template>
      <div class="form-grid two-columns">
        <label class="checkbox-field"><input v-model="spectrumFast" type="checkbox"> {{ t('spectrumFast') }}</label>
        <label class="checkbox-field"><input v-model="spectrumDemean" type="checkbox"> {{ t('spectrumDemean') }}</label>
        <label class="checkbox-field"><input v-model="spectrumDetrend" type="checkbox"> {{ t('spectrumDetrend') }}</label>
      </div>
    </template>
    <template v-else>
      <div class="form-grid two-columns">
        <div class="form-field"><label for="spectrum-ar-method">{{ t('spectrumArMethod') }}</label><select id="spectrum-ar-method" v-model="spectrumArMethod"><option value="yule-walker">yule-walker</option><option value="burg">burg</option><option value="ols">ols</option><option value="mle">mle</option></select></div>
        <div class="form-field"><label for="spectrum-ar-order">{{ t('spectrumArOrder') }}</label><input id="spectrum-ar-order" v-model="spectrumArOrder" type="number" min="0" step="1" placeholder="automatic"></div>
        <div class="form-field"><label for="spectrum-nfreq">{{ t('spectrumNFreq') }}</label><input id="spectrum-nfreq" v-model.number="spectrumNFreq" type="number" min="1" step="1"></div>
      </div>
    </template>
    <div class="form-field"><label for="spectrum-na-action">{{ t('spectrumNaAction') }}</label><select id="spectrum-na-action" v-model="spectrumNaAction"><option value="fail">fail</option><option value="omit">omit</option><option value="contiguous">contiguous</option><option value="pass">pass</option></select></div>
    <label class="checkbox-field"><input v-model="spectrumCpgramEnabled" type="checkbox"> {{ t('spectrumCpgram') }}</label>
    <label class="checkbox-field"><input v-model="spectrumLogY" type="checkbox"> {{ t('spectrumLogY') }}</label>
    <p class="form-hint">{{ t('spectrumHint') }}</p>
    <button type="button" class="secondary-button" @click="loadSpectrumExample">{{ t('spectrumExample') }}</button>
</template>
