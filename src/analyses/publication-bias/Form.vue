<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  loadPublicationBiasExample, metaBiasExponentiate, metaBiasMaxiter, metaBiasMethod, metaBiasSide, metaBiasTrimfill, metaEffectVariable, metaSeVariable, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="meta-bias-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-bias-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-bias-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-bias-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-bias-method">{{ t('metaBiasMethod') }}</label><select id="meta-bias-method" v-model="metaBiasMethod"><option value="Egger">Egger</option><option value="Begg">Begg</option><option value="Thompson">Thompson</option></select></div>
    <label class="checkbox-field"><input v-model="metaBiasTrimfill" type="checkbox"> {{ t('metaBiasRunTrimfill') }}</label>
    <div v-if="metaBiasTrimfill" class="form-field"><label for="meta-bias-side">{{ t('metaTrimfillSide') }}</label><select id="meta-bias-side" v-model="metaBiasSide"><option value="auto">{{ t('automatic') }}</option><option value="left">{{ t('metaTrimfillLeft') }}</option><option value="right">{{ t('metaTrimfillRight') }}</option></select></div>
    <div v-if="metaBiasTrimfill" class="form-field"><label for="meta-bias-maxiter">{{ t('metaBiasMaxiter') }}</label><input id="meta-bias-maxiter" v-model.number="metaBiasMaxiter" type="number" min="1" step="1"></div>
    <label class="checkbox-field"><input v-model="metaBiasExponentiate" type="checkbox"> {{ t('metaRegExponentiate') }}</label>
    <p class="form-hint">{{ t('metaBiasHint') }}</p>
    <button type="button" class="secondary-button" @click="loadPublicationBiasExample">{{ t('metaBiasLoadExample') }}</button>
</template>
