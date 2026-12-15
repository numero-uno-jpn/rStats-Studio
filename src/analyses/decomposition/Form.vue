<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, decompFrequency, decompInner, decompLDegree, decompLJump, decompLWindow, decompMethod, decompOrderVariable, decompOuter, decompRobust, decompSDegree, decompSJump, decompSWindow, decompTDegree, decompTJump, decompTWindow, decompValueVariable, loadDecompositionExample, locale, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="decomp-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="decomp-value-variable" v-model="decompValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="decomp-order-variable">{{ t('arimaOrder') }}</label><select id="decomp-order-variable" v-model="decompOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== decompValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="decomp-method">{{ t('decompMethod') }}</label><select id="decomp-method" v-model="decompMethod"><option value="mstl">MSTL</option><option value="stl">STL</option></select></div>
    <div class="form-field"><label for="decomp-frequency">{{ t('etsFrequency') }}</label><input id="decomp-frequency" v-model.number="decompFrequency" type="number" min="1" step="1"></div>
    <div class="form-field"><label for="decomp-s-window">{{ t('decompSeasonalWindow') }}</label><input id="decomp-s-window" v-model="decompSWindow" type="text" placeholder="11 or periodic"></div>
    <label class="checkbox-field"><input v-model="decompRobust" type="checkbox"> {{ t('decompRobust') }}</label>
    <template v-if="decompMethod==='stl'">
      <div class="form-field"><label for="decomp-s-degree">{{ t('decompSeasonalDegree') }}</label><select id="decomp-s-degree" v-model.number="decompSDegree"><option :value="0">0</option><option :value="1">1</option></select></div>
      <div class="form-field"><label for="decomp-t-degree">{{ t('decompTrendDegree') }}</label><select id="decomp-t-degree" v-model.number="decompTDegree"><option :value="0">0</option><option :value="1">1</option></select></div>
      <div class="form-field"><label for="decomp-l-degree">{{ t('decompLowpassDegree') }}</label><select id="decomp-l-degree" v-model="decompLDegree"><option value="auto">{{ t('automatic') }}</option><option value="0">0</option><option value="1">1</option></select></div>
      <div class="form-grid two-columns">
        <div class="form-field"><label for="decomp-t-window">{{ t('decompTrendWindow') }}</label><input id="decomp-t-window" v-model="decompTWindow" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
        <div class="form-field"><label for="decomp-l-window">{{ t('decompLowpassWindow') }}</label><input id="decomp-l-window" v-model="decompLWindow" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
        <div class="form-field"><label for="decomp-s-jump">{{ t('decompSeasonalJump') }}</label><input id="decomp-s-jump" v-model="decompSJump" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
        <div class="form-field"><label for="decomp-t-jump">{{ t('decompTrendJump') }}</label><input id="decomp-t-jump" v-model="decompTJump" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
        <div class="form-field"><label for="decomp-l-jump">{{ t('decompLowpassJump') }}</label><input id="decomp-l-jump" v-model="decompLJump" type="number" min="1" step="1" :placeholder="t('decompEngineDefault')"></div>
        <div class="form-field"><label for="decomp-inner">{{ t('decompInnerIterations') }}</label><input id="decomp-inner" v-model="decompInner" type="number" min="0" step="1" :placeholder="t('decompEngineDefault')"></div>
        <div class="form-field"><label for="decomp-outer">{{ t('decompOuterIterations') }}</label><input id="decomp-outer" v-model="decompOuter" type="number" min="0" step="1" :placeholder="t('decompEngineDefault')"></div>
      </div>
    </template>
    <p class="form-hint">{{ t('decompHint') }}</p>
    <button type="button" class="secondary-button" @click="loadDecompositionExample">{{ t('decompLoadExample') }}</button>
</template>
