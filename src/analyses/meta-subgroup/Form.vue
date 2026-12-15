<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, loadMetaSubgroupExample, metaEffectVariable, metaRandomCiMethod, metaSeVariable, metaSubgroupExponentiate, metaSubgroupTauCommon, metaSubgroupVariable, metaTauMethod, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="meta-subgroup-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-subgroup-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-subgroup-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-subgroup-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-subgroup-variable">{{ t('metaSubgroupVariable') }}</label><select id="meta-subgroup-variable" v-model="metaSubgroupVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id' && ['nominal','ordinal'].includes(v.role))" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-subgroup-tau-method">{{ t('tauMethod') }}</label><select id="meta-subgroup-tau-method" v-model="metaTauMethod"><option v-for="value in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="value" :value="value">{{ value }}</option></select></div>
    <div class="form-field"><label for="meta-subgroup-ci-method">{{ t('randomCiMethod') }}</label><select id="meta-subgroup-ci-method" v-model="metaRandomCiMethod"><option value="classic">{{ t('metaClassic') }}</option><option value="HK">{{ t('metaHartungKnapp') }}</option></select></div>
    <label class="checkbox-field"><input v-model="metaSubgroupTauCommon" type="checkbox"> {{ t('metaSubgroupTauCommon') }}</label>
    <label class="checkbox-field"><input v-model="metaSubgroupExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
    <p class="form-hint">{{ t('metaSubgroupHint') }}</p>
    <button type="button" class="secondary-button" @click="loadMetaSubgroupExample">{{ t('metaSubgroupLoadExample') }}</button>
</template>
