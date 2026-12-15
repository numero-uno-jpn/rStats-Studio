<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, loadStationarityExample, locale, numericColumnVariables, stationAlpha, stationDMax, stationDSeasonalMax, stationDSeasonalTest, stationDTest, stationDType, stationFrequency, stationOrderVariable, stationValueVariable, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="station-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="station-value-variable" v-model="stationValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="station-order-variable">{{ t('arimaOrder') }}</label><select id="station-order-variable" v-model="stationOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== stationValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="station-frequency">{{ t('etsFrequency') }}</label><input id="station-frequency" v-model.number="stationFrequency" type="number" min="1" step="1"></div>
    <div class="form-field"><label for="station-d-test">{{ t('stationNonseasonalTest') }}</label><select id="station-d-test" v-model="stationDTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips–Perron</option></select></div>
    <div class="form-field"><label for="station-alpha">{{ t('stationAlpha') }}</label><select id="station-alpha" v-model.number="stationAlpha"><option :value="0.01">0.01</option><option :value="0.05">0.05</option><option :value="0.1">0.10</option></select></div>
    <div class="form-field"><label for="station-type">{{ t('stationDeterministic') }}</label><select id="station-type" v-model="stationDType"><option value="level">{{ t('stationLevel') }}</option><option value="trend">{{ t('stationTrend') }}</option></select></div>
    <div class="form-field"><label for="station-max-d">{{ t('stationMaxD') }}</label><input id="station-max-d" v-model.number="stationDMax" type="number" min="0" step="1"></div>
    <template v-if="stationFrequency>1">
      <div class="form-field"><label for="station-seasonal-test">{{ t('stationSeasonalTest') }}</label><select id="station-seasonal-test" v-model="stationDSeasonalTest"><option value="seas">{{ t('stationSeasonalityStrength') }}</option><option value="ocsb">OCSB</option></select></div>
      <div class="form-field"><label for="station-max-seasonal-d">{{ t('stationMaxSeasonalD') }}</label><input id="station-max-seasonal-d" v-model.number="stationDSeasonalMax" type="number" min="0" step="1"></div>
    </template>
    <p class="form-hint">{{ t('stationHint') }}</p>
    <button type="button" class="secondary-button" @click="loadStationarityExample">{{ t('stationLoadExample') }}</button>
</template>
