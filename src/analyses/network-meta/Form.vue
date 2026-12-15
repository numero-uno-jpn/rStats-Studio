<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, loadNetworkMetaExample, metaEffectVariable, metaSeVariable, metaStudyVariable, networkConfidence, networkExponentiate, networkReferenceGroup, networkSmallValues, networkTreatment1Variable, networkTreatment2Variable, networkTreatments, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="network-effect-variable">{{ t('metaEffectVariable') }}</label><select id="network-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="network-se-variable">{{ t('metaSeVariable') }}</label><select id="network-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="network-treatment1">{{ t('networkTreatment1Variable') }}</label><select id="network-treatment1" v-model="networkTreatment1Variable"><option v-for="v in dataset.variables.filter(v => v.id !== networkTreatment2Variable && v.id !== metaEffectVariable && v.id !== metaSeVariable && v.id !== metaStudyVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="network-treatment2">{{ t('networkTreatment2Variable') }}</label><select id="network-treatment2" v-model="networkTreatment2Variable"><option v-for="v in dataset.variables.filter(v => v.id !== networkTreatment1Variable && v.id !== metaEffectVariable && v.id !== metaSeVariable && v.id !== metaStudyVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="network-study-variable">{{ t('networkStudyLabel') }}</label><select id="network-study-variable" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.id !== networkTreatment1Variable && v.id !== networkTreatment2Variable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="network-reference">{{ t('networkReferenceGroup') }}</label><select id="network-reference" v-model="networkReferenceGroup"><option v-for="treatment in networkTreatments" :key="treatment" :value="treatment">{{ treatment }}</option></select></div>
    <div class="form-field"><label for="network-confidence">{{ t('networkConfidence') }}</label><input id="network-confidence" v-model.number="networkConfidence" type="number" min="0.5" max="0.999" step="0.01"></div>
    <div class="form-field"><label for="network-ranking-direction">{{ t('networkRankingDirection') }}</label><select id="network-ranking-direction" v-model="networkSmallValues"><option value="desirable">{{ t('networkLowerDesirable') }}</option><option value="undesirable">{{ t('networkHigherDesirable') }}</option></select></div>
    <label class="checkbox-field"><input v-model="networkExponentiate" type="checkbox"> {{ t('networkExponentiate') }}</label>
    <p class="form-hint">{{ t('networkMissingHint') }}</p>
    <button type="button" class="secondary-button" @click="loadNetworkMetaExample">{{ t('networkLoadExample') }}</button>
</template>
