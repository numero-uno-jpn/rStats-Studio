<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, loadBinaryMetaExample, loadMetaExample, metaBinaryAdd, metaBinaryAdvancedOptionsJson, metaBinaryAiVariable, metaBinaryBiVariable, metaBinaryCiVariable, metaBinaryCorrect, metaBinaryDiVariable, metaBinaryDrop00, metaBinaryFlip, metaBinaryLevel, metaBinaryMeasure, metaBinaryMethod, metaBinaryN1Variable, metaBinaryN2Variable, metaBinaryPlim, metaBinaryT1Variable, metaBinaryT2Variable, metaBinaryTo, metaBinaryUseGroupSizes, metaBinaryX1Variable, metaBinaryX2Variable, metaConfidence, metaEffectVariable, metaExponentiate, metaInputMode, metaPrediction, metaRandomCiMethod, metaSeVariable, metaStudyVariable, metaTauCiMethod, metaTauMethod, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="meta-input-mode">{{ t('metaInputMode') }}</label><select id="meta-input-mode" v-model="metaInputMode"><option value="continuous">{{ t('metaInputContinuous') }}</option><option value="binary">{{ t('metaInputBinary') }}</option></select></div>
    <template v-if="metaInputMode==='continuous'">
    <div class="form-field"><label for="meta-effect-variable">{{ t('metaEffectVariable') }}</label><select id="meta-effect-variable" v-model="metaEffectVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-se-variable">{{ t('metaSeVariable') }}</label><select id="meta-se-variable" v-model="metaSeVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaEffectVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-study-variable">{{ t('metaStudyLabel') }}</label><select id="meta-study-variable" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== metaEffectVariable && v.id !== metaSeVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="meta-tau-method">{{ t('metaTauMethod') }}</label><select id="meta-tau-method" v-model="metaTauMethod"><option v-for="method in ['REML','DL','PM','ML','SJ','HE','EB','HS']" :key="method" :value="method">{{ method }}</option></select></div>
    <div class="form-field"><label for="meta-tau-ci">{{ t('metaTauCiMethod') }}</label><select id="meta-tau-ci" v-model="metaTauCiMethod"><option value="QP">Q-profile</option><option value="J">Jackson</option><option value="BJ">Biggerstaff–Jackson</option></select></div>
    <div class="form-field"><label for="meta-random-ci">{{ t('metaRandomCiMethod') }}</label><select id="meta-random-ci" v-model="metaRandomCiMethod"><option value="classic">Classic</option><option value="HK">Hartung–Knapp</option></select></div>
    <div class="form-field"><label for="meta-confidence">{{ t('metaConfidence') }}</label><input id="meta-confidence" v-model.number="metaConfidence" type="number" min="0.5" max="0.999" step="0.01"></div>
    <label class="checkbox-field"><input v-model="metaExponentiate" type="checkbox"> {{ t('metaExponentiate') }}</label>
    <label class="checkbox-field"><input v-model="metaPrediction" type="checkbox"> {{ t('metaPredictionInterval') }}</label>
    <p class="form-hint">{{ t('metaMissingHint') }}</p>
    <button type="button" class="secondary-button" @click="loadMetaExample">{{ t('metaLoadExample') }}</button>
    </template>
    <template v-else>
      <div class="form-field"><label for="meta-binary-method">{{ t('metaBinaryMethod') }}</label><select id="meta-binary-method" v-model="metaBinaryMethod"><option value="MH">{{ t('metaBinaryMethodMH') }}</option><option value="Peto">{{ t('metaBinaryMethodPeto') }}</option></select></div>
      <div class="form-field" v-if="metaBinaryMethod==='MH'"><label for="meta-binary-measure">{{ t('metaBinaryMeasure') }}</label><select id="meta-binary-measure" v-model="metaBinaryMeasure"><option v-for="measure in ['OR','RR','RD','IRR','IRD']" :key="measure" :value="measure">{{ measure }}</option></select></div>
      <label v-if="metaBinaryMethod==='MH' && !['IRR','IRD'].includes(metaBinaryMeasure)" class="checkbox-field"><input id="meta-binary-group-sizes" v-model="metaBinaryUseGroupSizes" type="checkbox"> {{ t('metaBinaryUseGroupSizes') }}</label>
      <template v-if="metaBinaryMethod==='MH' && ['IRR','IRD'].includes(metaBinaryMeasure)">
        <div class="form-field"><label for="meta-binary-x1">{{ t('metaBinaryX1') }}</label><select id="meta-binary-x1" v-model="metaBinaryX1Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
        <div class="form-field"><label for="meta-binary-t1">{{ t('metaBinaryT1') }}</label><select id="meta-binary-t1" v-model="metaBinaryT1Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaBinaryX1Variable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
        <div class="form-field"><label for="meta-binary-x2">{{ t('metaBinaryX2') }}</label><select id="meta-binary-x2" v-model="metaBinaryX2Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryX1Variable,metaBinaryT1Variable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
        <div class="form-field"><label for="meta-binary-t2">{{ t('metaBinaryT2') }}</label><select id="meta-binary-t2" v-model="metaBinaryT2Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryX1Variable,metaBinaryT1Variable,metaBinaryX2Variable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
      </template>
      <template v-else>
        <div class="form-field"><label for="meta-binary-ai">{{ t('metaBinaryAi') }}</label><select id="meta-binary-ai" v-model="metaBinaryAiVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
        <template v-if="!metaBinaryUseGroupSizes || metaBinaryMethod==='Peto'">
          <div class="form-field"><label for="meta-binary-bi">{{ t('metaBinaryBi') }}</label><select id="meta-binary-bi" v-model="metaBinaryBiVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaBinaryAiVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
        </template>
        <div class="form-field"><label for="meta-binary-ci">{{ t('metaBinaryCi') }}</label><select id="meta-binary-ci" v-model="metaBinaryCiVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.id !== metaBinaryAiVariable && v.id !== metaBinaryBiVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
        <template v-if="!metaBinaryUseGroupSizes || metaBinaryMethod==='Peto'">
          <div class="form-field"><label for="meta-binary-di">{{ t('metaBinaryDi') }}</label><select id="meta-binary-di" v-model="metaBinaryDiVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryAiVariable,metaBinaryBiVariable,metaBinaryCiVariable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
        </template>
        <template v-if="metaBinaryUseGroupSizes && metaBinaryMethod==='MH'">
          <div class="form-field"><label for="meta-binary-n1">{{ t('metaBinaryN1') }}</label><select id="meta-binary-n1" v-model="metaBinaryN1Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryAiVariable,metaBinaryCiVariable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
          <div class="form-field"><label for="meta-binary-n2">{{ t('metaBinaryN2') }}</label><select id="meta-binary-n2" v-model="metaBinaryN2Variable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => ![metaBinaryAiVariable,metaBinaryCiVariable,metaBinaryN1Variable].includes(v.id) && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
        </template>
      </template>
      <div class="form-field"><label for="meta-study-variable-binary">{{ t('metaStudyLabel') }}</label><select id="meta-study-variable-binary" v-model="metaStudyVariable"><option value="">{{ t('automatic') }}</option><option v-for="v in dataset.variables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
      <div class="form-field"><label for="meta-binary-add">{{ t('metaBinaryAdd') }}</label><input id="meta-binary-add" v-model.number="metaBinaryAdd" type="number" min="0" step="0.1"></div>
      <div class="form-field"><label for="meta-binary-to">{{ t('metaBinaryTo') }}</label><select id="meta-binary-to" v-model="metaBinaryTo"><option value="only0">only0</option><option value="all">all</option><option value="if0all">if0all</option><option value="none">none</option></select></div>
      <label class="checkbox-field"><input id="meta-binary-drop00" v-model="metaBinaryDrop00" type="checkbox"> {{ t('metaBinaryDrop00') }}</label>
      <label class="checkbox-field" v-if="metaBinaryMethod==='MH'"><input id="meta-binary-correct" v-model="metaBinaryCorrect" type="checkbox"> {{ t('metaBinaryCorrect') }}</label>
      <div class="form-field"><label for="meta-binary-level">{{ t('metaBinaryLevel') }}</label><input id="meta-binary-level" v-model.number="metaBinaryLevel" type="number" min="0.5" max="0.999" step="0.01"></div>
      <label class="checkbox-field"><input id="meta-binary-flip" v-model="metaBinaryFlip" type="checkbox"> {{ t('metaBinaryFlip') }}</label>
      <div class="form-field"><label for="meta-binary-plim">{{ t('metaBinaryPlim') }}</label><input id="meta-binary-plim" v-model="metaBinaryPlim" type="text" placeholder="[0.5, 3.5]"></div>
      <div class="form-field"><label for="meta-binary-options">{{ t('metaBinaryAdvancedOptions') }}</label><textarea id="meta-binary-options" v-model="metaBinaryAdvancedOptionsJson" rows="2" spellcheck="false"></textarea></div>
      <p class="form-hint">{{ t('metaBinaryHint') }}</p>
      <button id="meta-binary-load-example" type="button" class="secondary-button" @click="loadBinaryMetaExample">{{ t('metaBinaryLoadExample') }}</button>
    </template>
</template>
