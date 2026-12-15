<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, loadMetaCumulativeExample, metaCumulativeExponentiate, metaCumulativeOrderVariable, metaCumulativePooled, metaEffectVariable, metaRandomCiMethod, metaSeVariable, metaStudyVariable, metaTauMethod, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="meta-cumulative-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-cumulative-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-cumulative-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-cumulative-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-cumulative-study-variable">{{ t('networkStudyLabel') }}</label><select id="meta-cumulative-study-variable" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-cumulative-order-variable">{{ t('metaCumulativeOrder') }}</label><select id="meta-cumulative-order-variable" v-model="metaCumulativeOrderVariable"><option value="">{{ t('metaCumulativeWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-cumulative-pooled">{{ t('metaCumulativePooled') }}</label><select id="meta-cumulative-pooled" v-model="metaCumulativePooled"><option value="common">{{ t('metaCommon') }}</option><option value="random">{{ t('metaRandom') }}</option></select></div>
    <div class="form-field"><label for="meta-cumulative-tau-method">{{ t('tauMethod') }}</label><select id="meta-cumulative-tau-method" v-model="metaTauMethod"><option v-for="value in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="value" :value="value">{{ value }}</option></select></div>
    <div class="form-field"><label for="meta-cumulative-ci-method">{{ t('randomCiMethod') }}</label><select id="meta-cumulative-ci-method" v-model="metaRandomCiMethod"><option value="classic">{{ t('metaClassic') }}</option><option value="HK">{{ t('metaHartungKnapp') }}</option></select></div>
    <label class="checkbox-field"><input v-model="metaCumulativeExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
    <p class="form-hint">{{ t('metaCumulativeHint') }}</p>
    <button type="button" class="secondary-button" @click="loadMetaCumulativeExample">{{ t('metaCumulativeLoadExample') }}</button>
</template>
