<script setup>
// The settings of the rank tests of separate groups; `goal` (services/group-choices.js): what is asked about three or more.
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { isOrderedWords, orderCodes, orderedLevels } from '../../services/data-definitions.js';
import { limitsOf } from '../../services/limits.js';
import { usedRows } from '../../services/used-rows.js';

defineProps({ groupCount: { type: Number, required: true }, goal: { type: String, default: null } });
const {
  dataset, groupVariable, locale, nonparametricAdjust, nonparametricConfInt, nonparametricCorrect, nonparametricExact, nonparametricPostHoc, nonparametricTwoGroupTest, outcomeVariable,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const groups = computed(() => {
  const [outcome, group] = [outcomeVariable.value, groupVariable.value].map((id) => dataset.value.variables.find((variable) => variable.id === id));
  if (!outcome || !group) return [];
  const labels = usedRows(dataset.value).map((row) => row[group.name]);
  const cells = usedRows(dataset.value).map((row) => row[outcome.name]);
  const values = isOrderedWords(outcome) ? orderCodes(outcome, cells) : cells;
  return orderedLevels(group, labels).map((level) => ({ level, values: values.filter((value, index) => String(labels[index]) === level && typeof value === 'number' && Number.isFinite(value)) }));
});
// Two groups without any overlap have no variance for the Brunner–Munzel test: its p-value would be missing.
const separated = computed(() => {
  if (groups.value.length !== 2 || groups.value.some((group) => !group.values.length)) return false;
  const [a, b] = groups.value.map((group) => limitsOf(group.values));
  return a[1] < b[0] || b[1] < a[0];
});
// "0" means the same as "true", and "fdr" the same as "BH": offered only where they were chosen before.
const corrections = computed(() => ['true', 'false', ...(nonparametricCorrect.value === '0' ? ['0'] : []), '1', '2', '3']);
const adjustments = computed(() => ['auto', ...(nonparametricPostHoc.value === 'conover' ? ['single-step'] : []), 'holm', 'hochberg', 'hommel', 'bonferroni', 'BH', 'BY', ...(nonparametricAdjust.value === 'fdr' ? ['fdr'] : []), 'none']);
</script>

<template>
  <template v-if="groupCount === 2">
    <ChoiceField id="nonparametric-two-group-test" name="nonparametricTwoGroupTest" label="nonparametricTwoGroupTest" :values="['brunner-munzel', 'wilcoxon']">
      <p v-if="nonparametricTwoGroupTest === 'brunner-munzel' && separated" class="field-warning" role="status">{{ O('nonparametric.problem.separated') }}</p>
    </ChoiceField>
    <ChoiceField id="nonparametric-alternative" name="nonparametricAlternative" label="ttestAlternative" help="alternative" set="alternative" :values="['two.sided', 'less', 'greater']">
      <p v-if="groups.length === 2" class="option-field-note">{{ O('nonparametric.direction', { a: groups[0].level, b: groups[1].level }) }}</p>
    </ChoiceField>
    <NumberField v-if="nonparametricTwoGroupTest === 'brunner-munzel'" id="nonparametric-bm-confidence" name="nonparametricConfLevel" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" level />
    <template v-else>
      <NumberField id="nonparametric-mu" name="nonparametricMu" label="ttestNullDifference" help="nonparametricMu" />
      <CheckField id="nonparametric-conf-int" name="nonparametricConfInt" label="nonparametricConfInt" />
      <NumberField v-if="nonparametricConfInt" id="nonparametric-confidence" name="nonparametricConfLevel" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" level />
      <MoreOptions>
        <ChoiceField id="nonparametric-exact" name="nonparametricExact" label="correlationExact" :values="['auto', 'exact', 'approximate']" />
        <template v-if="nonparametricExact !== 'exact'">
          <ChoiceField id="nonparametric-correct" name="nonparametricCorrect" label="nonparametricCorrection" :values="corrections" />
          <NumberField v-if="nonparametricConfInt" id="nonparametric-tol-root" name="nonparametricTolRoot" label="nonparametricTolRoot" :min="0.0000001" />
        </template>
      </MoreOptions>
    </template>
  </template>
  <MoreOptions v-else-if="goal === 'control'">
    <ChoiceField id="control-test" name="controlTest" :label-text="O('label.controlTest')" :values="['dunn', 'steel']" />
  </MoreOptions>
  <MoreOptions v-else-if="goal === 'pairs'">
    <ChoiceField id="nonparametric-posthoc" name="nonparametricPostHoc" label="nonparametricPostHoc" :values="['dunn', 'conover', 'nemenyi']" />
    <ChoiceField v-if="nonparametricPostHoc !== 'nemenyi'" id="nonparametric-adjust" name="nonparametricAdjust" label="nonparametricAdjust" :values="adjustments" />
    <ChoiceField v-else id="nonparametric-nemenyi-dist" name="nonparametricNemenyiDist" label="nonparametricNemenyiDist" :values="['Tukey', 'Chisquare']" />
  </MoreOptions>
</template>
