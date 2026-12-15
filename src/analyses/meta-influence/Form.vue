<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, loadMetaInfluenceExample, metaEffectVariable, metaInfluenceExponentiate, metaInfluencePooled, metaRandomCiMethod, metaSeVariable, metaStudyVariable, metaTauMethod, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="meta-influence-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-influence-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-influence-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-influence-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-influence-study-variable">{{ t('networkStudyLabel') }}</label><select id="meta-influence-study-variable" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-influence-pooled">{{ t('metaInfluencePooled') }}</label><select id="meta-influence-pooled" v-model="metaInfluencePooled"><option value="common">{{ t('metaCommon') }}</option><option value="random">{{ t('metaRandom') }}</option></select></div>
    <div class="form-field"><label for="meta-influence-tau-method">{{ t('tauMethod') }}</label><select id="meta-influence-tau-method" v-model="metaTauMethod"><option v-for="value in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="value" :value="value">{{ value }}</option></select></div>
    <div class="form-field"><label for="meta-influence-ci-method">{{ t('randomCiMethod') }}</label><select id="meta-influence-ci-method" v-model="metaRandomCiMethod"><option value="classic">{{ t('metaClassic') }}</option><option value="HK">{{ t('metaHartungKnapp') }}</option></select></div>
    <label class="checkbox-field"><input v-model="metaInfluenceExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
    <p class="form-hint">{{ t('metaInfluenceHint') }}</p>
    <button type="button" class="secondary-button" @click="loadMetaInfluenceExample">{{ t('metaInfluenceLoadExample') }}</button>
</template>
