<script setup>
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import NumberListField from '../../components/fields/NumberListField.vue';
import { optionText } from '../../i18n/options/index.js';

const { cumincCencode, cumincGroupVariable, cumincStatusLevels, cumincStatusVariable, cumincStrataVariable, cumincTimeVariable, locale } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const causes = computed(() => cumincStatusLevels.value.filter((level) => level !== String(cumincCencode.value)));
</script>

<template>
  <ColumnField id="cuminc-time-variable" name="cumincTimeVariable" label="survivalTime" help="survivalTime" kind="numeric" required :exclude="[cumincStatusVariable, cumincGroupVariable, cumincStrataVariable]" />
  <ColumnField id="cuminc-status-variable" name="cumincStatusVariable" label="cumincStatus" required :exclude="[cumincTimeVariable, cumincGroupVariable, cumincStrataVariable]" />
  <ChoiceField v-if="cumincStatusLevels.length" id="cuminc-cencode" name="cumincCencode" label="cumincCencode" required :values="cumincStatusLevels.map((value) => ({ value, name: value }))">
    <p v-if="causes.length" class="option-field-note">{{ O('cuminc.causes', { names: causes.slice(0, 6).join(', ') + (causes.length > 6 ? '…' : '') }) }}</p>
    <p v-else class="field-warning" role="status">{{ O('cuminc.noCause') }}</p>
  </ChoiceField>
  <ColumnField id="cuminc-group-variable" name="cumincGroupVariable" label="cumincGroup" kind="category" empty="none" :exclude="[cumincStatusVariable, cumincTimeVariable, cumincStrataVariable]" />
  <ColumnField v-if="cumincGroupVariable || cumincStrataVariable" id="cuminc-strata-variable" name="cumincStrataVariable" label="cumincStrata" kind="category" empty="none" :exclude="[cumincStatusVariable, cumincTimeVariable, cumincGroupVariable]" />
  <NumberField v-if="cumincGroupVariable" id="cuminc-rho" name="cumincRho" label="survivalRho" help="cumincRho" />
  <NumberListField id="cuminc-times" name="cumincTimes" label="cumincTimes" example="0, 12, 24" empty="none" />
</template>
