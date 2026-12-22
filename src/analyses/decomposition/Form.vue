<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const { decompFrequency, decompMethod, decompOrderVariable, decompSWindow, decompValueVariable, locale } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// The setting is one text: a width, or "periodic".
const pattern = computed({
  get: () => (String(decompSWindow.value).trim().toLowerCase() === 'periodic' ? 'periodic' : 'changing'),
  set: (next) => { decompSWindow.value = next === 'periodic' ? 'periodic' : '11'; },
});
</script>

<template>
  <ColumnField id="decomp-value-variable" name="decompValueVariable" label="etsSeriesVariable" help="seriesValue" kind="numeric" required :exclude="[decompOrderVariable]" />
  <ColumnField id="decomp-order-variable" name="decompOrderVariable" label="arimaOrder" help="seriesOrder" empty="arimaWorksheetOrder" :exclude="[decompValueVariable]" />
  <NumberField id="decomp-frequency" name="decompFrequency" label="etsFrequency" help="seriesFrequency" :min="1" :step="1">
    <p v-if="decompMethod === 'stl' && decompFrequency < 2" class="field-warning" role="status">{{ O('decomp.problem.frequency') }}</p>
  </NumberField>
  <ChoiceField id="decomp-method" name="decompMethod" label="decompMethod" :values="['mstl', 'stl']" />
  <template v-if="decompMethod === 'stl' || decompFrequency > 1">
    <ChoiceField id="decomp-s-pattern" v-model="pattern" help="decompPattern" set="decompPattern" :label-text="O('label.decompPattern')" :values="['changing', 'periodic']" />
    <NumberField v-if="pattern === 'changing'" id="decomp-s-window" name="decompSWindow" :model-value="decompSWindow" @update:model-value="decompSWindow = String($event)" :label-text="O('label.decompSWindow')" :min="1" />
    <CheckField id="decomp-robust" name="decompRobust" :label-text="O('label.decompRobust')" />
  </template>
  <MoreOptions v-if="decompMethod === 'stl'">
    <div class="option-grid">
      <NumberField id="decomp-t-window" name="decompTWindow" :label-text="O('label.decompTWindow')" :min="1" :step="1" empty="automatic" />
      <NumberField id="decomp-l-window" name="decompLWindow" :label-text="O('label.decompLWindow')" :min="1" :step="1" empty="automatic" />
    </div>
    <ChoiceField v-if="pattern === 'changing'" id="decomp-s-degree" name="decompSDegree" help="loessDegree" set="loessDegree" :label-text="O('label.decompSDegree')" :values="[0, 1]" />
    <ChoiceField id="decomp-t-degree" name="decompTDegree" help="loessDegree" set="loessDegree" :label-text="O('label.decompTDegree')" :values="[0, 1]" />
    <ChoiceField id="decomp-l-degree" name="decompLDegree" help="loessDegree" set="loessDegree" :label-text="O('label.decompLDegree')" :values="['auto', '0', '1']" />
    <div class="option-grid">
      <NumberField id="decomp-s-jump" name="decompSJump" help="loessJump" :label-text="O('label.decompSJump')" :min="1" :step="1" empty="automatic" />
      <NumberField id="decomp-t-jump" name="decompTJump" help="loessJump" :label-text="O('label.decompTJump')" :min="1" :step="1" empty="automatic" />
      <NumberField id="decomp-l-jump" name="decompLJump" help="loessJump" :label-text="O('label.decompLJump')" :min="1" :step="1" empty="automatic" />
      <NumberField id="decomp-inner" name="decompInner" label="decompInnerIterations" :min="1" :step="1" empty="automatic" />
      <NumberField id="decomp-outer" name="decompOuter" label="decompOuterIterations" :min="0" :step="1" empty="automatic" />
    </div>
  </MoreOptions>
</template>
