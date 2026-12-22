<script setup>
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const { locale, stationFrequency, stationOrderVariable, stationValueVariable } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
</script>

<template>
  <ColumnField id="station-value-variable" name="stationValueVariable" label="etsSeriesVariable" help="stationSeries" kind="numeric" required :exclude="[stationOrderVariable]" />
  <ColumnField id="station-order-variable" name="stationOrderVariable" label="arimaOrder" help="seriesOrder" empty="arimaWorksheetOrder" :exclude="[stationValueVariable]" />
  <NumberField id="station-frequency" name="stationFrequency" label="etsFrequency" help="seriesFrequency" :min="1" :step="1" />
  <ChoiceField id="station-d-test" name="stationDTest" label="stationNonseasonalTest" help="unitRootTest" set="unitRootTest" :values="['kpss', 'adf', 'pp']" />
  <ChoiceField id="station-type" name="stationDType" :label-text="O('label.stationDType')" :values="['level', 'trend']" />
  <ChoiceField v-if="stationFrequency > 1" id="station-seasonal-test" name="stationDSeasonalTest" label="stationSeasonalTest" help="seasonalDiffTest" set="seasonalDiffTest" :values="['seas', 'ocsb']" />
  <NumberField id="station-alpha" name="stationAlpha" label="stationAlpha" help="unitRootAlpha" :min="0.01" :max="0.1" :step="0.01" />
  <MoreOptions>
    <div class="option-grid">
      <NumberField id="station-max-d" name="stationDMax" label="stationMaxD" help="arimaMaxD" :min="0" :step="1" />
      <NumberField v-if="stationFrequency > 1" id="station-max-seasonal-d" name="stationDSeasonalMax" label="stationMaxSeasonalD" help="arimaMaxD" :min="0" :step="1" />
    </div>
  </MoreOptions>
</template>
