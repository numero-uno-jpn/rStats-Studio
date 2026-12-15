<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  loadMetaRegressionExample, metaEffectVariable, metaModeratorVariable, metaRandomCiMethod, metaRegExponentiate, metaSeVariable, metaTauMethod, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="meta-reg-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-reg-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-reg-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-reg-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-reg-moderator-variable">{{ t('metaRegressionModerator') }}</label><select id="meta-reg-moderator-variable" v-model="metaModeratorVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-reg-tau-method">{{ t('tauMethod') }}</label><select id="meta-reg-tau-method" v-model="metaTauMethod"><option v-for="value in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="value" :value="value">{{ value }}</option></select></div>
    <div class="form-field"><label for="meta-reg-ci-method">{{ t('randomCiMethod') }}</label><select id="meta-reg-ci-method" v-model="metaRandomCiMethod"><option value="classic">{{ t('metaClassic') }}</option><option value="HK">{{ t('metaHartungKnapp') }}</option></select></div>
    <label class="checkbox-field"><input v-model="metaRegExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
    <p class="form-hint">{{ t('metaRegressionHint') }}</p>
    <button type="button" class="secondary-button" @click="loadMetaRegressionExample">{{ t('metaRegressionLoadExample') }}</button>
</template>
