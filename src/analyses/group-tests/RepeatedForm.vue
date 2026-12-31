<script setup>
import { computed } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import TTestOptions from '../ttests/TTestOptions.vue';
import CompareBy from './CompareBy.vue';
import GoalField from '../../components/fields/GoalField.vue';
import { useGroupChoices } from './use-choices.js';

const { O, by, byValues, choices, dataset, goal, locale, plan, repeatedControl, repeatedRankPostHoc, repeatedVariables, t } = useGroupChoices('repeated');
const ADJUSTMENTS = ['holm', 'hochberg', 'hommel', 'bonferroni', 'BH', 'BY', 'none'];
const control = computed({ get: () => choices.value.control, set: (value) => { repeatedControl.value = value; } });
const controls = computed(() => [{ value: '', name: O.value('choice.controlGroup.open') }, ...choices.value.columns.map(({ id }, i) => ({ value: id, name: choices.value.levels[i] }))]);
</script>

<template>
  <ColumnListPicker id="repeated-variables" v-model="repeatedVariables" kind="measurements" :min="2" required order="measurements" :label="t('repeatedVariables')" :dataset="dataset" :locale="locale" />
  <p class="option-field-note">{{ O('repeated.long') }}</p>
  <template v-if="choices.count > 1">
    <CompareBy v-model:by="by" :values="byValues" :rank-only="choices.rankOnly" :O="O" />
    <GoalField v-if="goal" v-model:goal="goal" words="repeated" :O="O">
      <template #control><ChoiceField id="control-group" v-model="control" help="controlGroup" :label-text="O('label.repeatedControl')" :values="controls" required /></template>
      <template #trend><p class="option-field-note">{{ O('groups.orderIs', { order: choices.levels.join(' < ') }) }}</p></template>
    </GoalField>
    <p class="option-field-note">{{ O('repeated.count', { n: choices.count }) }}</p>
    <div v-if="plan.length" id="test-that-runs" role="status"><p v-for="line in plan" :key="line" class="form-hint">{{ line }}</p></div>
    <TTestOptions v-if="choices.count === 2" mode="paired" :by="by" :names="choices.levels" />
    <MoreOptions v-else-if="['pairs', 'control'].includes(goal)">
      <ChoiceField v-if="by === 'rank' && goal === 'pairs'" id="repeated-posthoc" name="repeatedRankPostHoc" help="repeatedMeanPostHoc" :label-text="O('label.repeatedMeanPostHoc')" :values="['signed-rank', 'conover', 'nemenyi']" />
      <ChoiceField v-if="by === 'mean' || goal === 'control' || repeatedRankPostHoc !== 'nemenyi'" id="repeated-adjust" name="repeatedAdjust" label="nonparametricAdjust" help="nonparametricAdjust" set="nonparametricAdjust" :values="ADJUSTMENTS" />
      <CheckField v-if="by === 'mean'" id="repeated-intervals" name="repeatedIntervals" :label-text="O('label.controlIntervals')" />
    </MoreOptions>
    <NumberField v-if="by === 'mean' && choices.count > 2" id="ttest-confidence" name="ttestConfidence" label="confidenceLevel" help="confidence" :min="0.5" :max="0.9999" :step="0.01" level />
  </template>
</template>
