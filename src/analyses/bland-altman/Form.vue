<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  blandAltmanCiMethod, blandAltmanConfLevel, blandAltmanMode, blandAltmanTwo, blandAltmanXVariable, blandAltmanYVariable, dataset, locale, numericVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="bland-altman-x">{{ t('blandAltmanMethodX') }}</label><AnalysisVariablePicker id="bland-altman-x" v-model="blandAltmanXVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="bland-altman-y">{{ t('blandAltmanMethodY') }}</label><AnalysisVariablePicker id="bland-altman-y" v-model="blandAltmanYVariable" :variables="numericVariables.filter(v => v.id !== blandAltmanXVariable)" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="bland-altman-two">{{ t('blandAltmanTwo') }}</label><input id="bland-altman-two" v-model.number="blandAltmanTwo" type="number" min="0.000000000001" step="any"></div>
    <div class="form-field"><label for="bland-altman-mode">{{ t('blandAltmanDirection') }}</label><select id="bland-altman-mode" v-model.number="blandAltmanMode"><option :value="1">X − Y</option><option :value="2">Y − X</option></select></div>
    <div class="form-field"><label for="bland-altman-confidence">{{ t('blandAltmanConfidence') }}</label><input id="bland-altman-confidence" v-model.number="blandAltmanConfLevel" type="number" min="0.01" max="1" step="0.01"></div>
    <div class="form-field"><label for="bland-altman-ci-method">{{ t('blandAltmanCiMethod') }}</label><select id="bland-altman-ci-method" v-model="blandAltmanCiMethod"><option value="package">{{ t('blandAltmanCiPackage') }}</option><option value="exact">{{ t('blandAltmanCiExact') }}</option></select></div>
    <p class="form-hint">{{ t('blandAltmanHint') }}</p>
</template>
