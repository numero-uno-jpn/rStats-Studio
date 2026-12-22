<script setup>
import { formulaAliases } from '../../services/analysisData.js';
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';
import EventValuePicker from '../../components/EventValuePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  addCoxSurvivalProfile, buildCoxFormula, categoricalVariables, coxConfLevel, coxEventValue, coxFormula, coxPredictorVariables, coxProfileFormulaSupported, coxProfileLevels, coxProfileVariables, coxRobust, coxStatusVariable, coxStrataVariable, coxSurvivalConfInt, coxSurvivalConfType, coxSurvivalProfiles, coxSurvivalTimes, coxTies, coxTimeVariable, coxZphGlobal, coxZphTransform, dataset, locale, numericColumnVariables, numericVariables, removeCoxSurvivalProfile, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="cox-time-variable">{{ t('survivalTime') }}</label><AnalysisVariablePicker id="cox-time-variable" v-model="coxTimeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
    <div class="form-field"><label for="cox-status-variable">{{ t('survivalStatus') }}</label><AnalysisVariablePicker id="cox-status-variable" v-model="coxStatusVariable" :variables="dataset.variables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
    <EventValuePicker id="cox-event-value" v-model="coxEventValue" :dataset="dataset" :variable-id="coxStatusVariable" :locale="locale" />
    <fieldset class="form-field"><legend>{{ t('coxPredictors') }}</legend><label v-for="v in dataset.variables.filter(v => v.id !== coxTimeVariable && v.id !== coxStatusVariable && v.id !== coxStrataVariable && v.role !== 'id')" :key="v.id" class="checkbox-field"><input v-model="coxPredictorVariables" type="checkbox" :value="v.id"> {{ v.name }}</label></fieldset>
    <div class="form-field"><label for="cox-strata-variable">{{ t('survivalGroup') }}</label><AnalysisVariablePicker id="cox-strata-variable" v-model="coxStrataVariable" :variables="categoricalVariables.filter(v => v.id !== coxStatusVariable)" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
    <button type="button" class="secondary-button" @click="buildCoxFormula">{{ t('buildFormula') }}</button>
    <div class="form-field"><label for="cox-formula">{{ t('formula') }}</label><textarea id="cox-formula" v-model="coxFormula" rows="3" spellcheck="false"></textarea><small>{{ t('coxFormulaHint') }}</small><div class="formula-aliases"><strong>{{ t('formulaAliases') }}</strong><span v-for="{ variable: v, alias } in formulaAliases(dataset)" :key="v.id">{{ alias }} = {{ v.name }}</span></div></div>
    <details class="analysis-advanced-options">
      <summary>{{ t('coxAdjustedProfiles') }}</summary>
      <p class="field-hint">{{ t('coxAdjustedProfilesHint') }}</p>
      <p v-if="!coxProfileFormulaSupported" class="field-hint">{{ t('coxAdjustedSurvivalUnsupported') }}</p>
      <template v-else>
        <div class="form-field"><label for="cox-survival-conf-type">{{ t('coxSurvivalConfType') }}</label><select id="cox-survival-conf-type" v-model="coxSurvivalConfType"><option value="log">log</option><option value="log-log">log-log</option><option value="plain">plain</option><option value="none">none</option></select></div>
        <div class="form-field"><label for="cox-survival-conf-int">{{ t('coxSurvivalConfInt') }}</label><input id="cox-survival-conf-int" v-model.number="coxSurvivalConfInt" type="number" min="0.001" max="0.999" step="0.01"></div>
        <div class="form-field"><label for="cox-survival-times">{{ t('coxSurvivalTimes') }}</label><input id="cox-survival-times" v-model="coxSurvivalTimes" type="text" :placeholder="t('coxSurvivalTimesPlaceholder')"><small>{{ t('coxSurvivalTimesHint') }}</small></div>
        <template v-if="coxProfileVariables.length">
          <div v-for="(profile, profileIndex) in coxSurvivalProfiles" :key="profile.id" class="cox-survival-profile">
            <div class="form-field"><label :for="'cox-profile-label-' + profileIndex">{{ t('coxProfileName') }}</label><input :id="'cox-profile-label-' + profileIndex" v-model="profile.label" type="text"></div>
            <div v-for="variable in coxProfileVariables" :key="variable.id" class="form-field">
              <label :for="'cox-profile-' + profileIndex + '-' + variable.formulaName">{{ variable.name }}</label>
              <select v-if="variable.profileKind === 'categorical'" :id="'cox-profile-' + profileIndex + '-' + variable.formulaName" v-model="profile.values[variable.id]"><option value="">{{ t('selectValue') }}</option><option v-for="level in coxProfileLevels(variable)" :key="level" :value="level">{{ level }}</option></select>
              <input v-else :id="'cox-profile-' + profileIndex + '-' + variable.formulaName" v-model.number="profile.values[variable.id]" type="number" step="any">
            </div>
            <button type="button" class="secondary-button" :id="'cox-remove-profile-' + profileIndex" @click="removeCoxSurvivalProfile(profileIndex)">{{ t('removeProfile') }}</button>
          </div>
          <button v-if="coxSurvivalProfiles.length < 8" type="button" id="cox-add-profile" class="secondary-button" @click="addCoxSurvivalProfile">{{ t('addProfile') }}</button>
          <p v-else class="field-hint">{{ t('coxProfileLimitReached') }}</p>
        </template>
        <p v-else class="field-hint">{{ t('coxProfileNoCovariates') }}</p>
      </template>
    </details>
    <div class="form-field"><label for="cox-ties">{{ t('ties') }}</label><select id="cox-ties" v-model="coxTies"><option value="efron">Efron</option><option value="breslow">Breslow</option></select></div>
    <div class="form-field"><label for="cox-confidence">{{ t('confidenceLevel') }}</label><input id="cox-confidence" v-model.number="coxConfLevel" type="number" min="0.5" max="0.999" step="0.01"></div>
    <label class="checkbox-field"><input v-model="coxRobust" type="checkbox"> {{ t('robustVariance') }}</label>
    <div class="form-field"><label for="cox-zph-transform">{{ t('phTransform') }}</label><select id="cox-zph-transform" v-model="coxZphTransform"><option value="km">Kaplan–Meier</option><option value="rank">Rank</option><option value="identity">Identity</option><option value="log">Log</option></select></div>
    <label class="checkbox-field"><input v-model="coxZphGlobal" type="checkbox"> {{ t('globalPhTest') }}</label>
</template>
