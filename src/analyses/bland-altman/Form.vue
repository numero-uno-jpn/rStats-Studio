<script setup>
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const { blandAltmanXVariable, blandAltmanYVariable, locale, t } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const directions = computed(() => [[1, 'X − Y'], [2, 'Y − X']].map(([value, name]) => ({ value, name, note: O.value(`choice.blandAltmanMode.${value}.note`) })));
const ciMethods = computed(() => [['package', 'blandAltmanCiPackage'], ['exact', 'blandAltmanCiExact']].map(([value, key]) => ({ value, name: t(key), note: O.value(`choice.blandAltmanCiMethod.${value}.note`) })));
</script>

<template>
  <ColumnField id="bland-altman-x" name="blandAltmanXVariable" label="blandAltmanMethodX" help="blandAltmanVariable" kind="numeric" required :exclude="[blandAltmanYVariable]" />
  <ColumnField id="bland-altman-y" name="blandAltmanYVariable" label="blandAltmanMethodY" help="blandAltmanVariable" kind="numeric" required :exclude="[blandAltmanXVariable]" />
  <ChoiceField id="bland-altman-mode" name="blandAltmanMode" label="blandAltmanDirection" :values="directions" />
  <NumberField id="bland-altman-confidence" name="blandAltmanConfLevel" label="blandAltmanConfidence" help="confidence" :min="0.01" :max="0.999" :step="0.01" level />
  <ChoiceField id="bland-altman-ci-method" name="blandAltmanCiMethod" label="blandAltmanCiMethod" :values="ciMethods" />
  <MoreOptions>
    <NumberField id="bland-altman-two" name="blandAltmanTwo" label="blandAltmanTwo" :min="0.000000000001" />
  </MoreOptions>
</template>
