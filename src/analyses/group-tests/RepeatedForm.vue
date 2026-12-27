<script setup>
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import TTestOptions from '../ttests/TTestOptions.vue';
import CompareBy from './CompareBy.vue';
import { useGroupChoices } from './use-choices.js';

const { O, by, byValues, choices, dataset, locale, ordered, repeatedMeanPostHoc, repeatedRankPostHoc, repeatedVariables, t, testName } = useGroupChoices('repeated');
const ADJUSTMENTS = ['holm', 'hochberg', 'hommel', 'bonferroni', 'BH', 'BY', 'none'];
</script>

<template>
  <ColumnListPicker id="repeated-variables" v-model="repeatedVariables" kind="measurements" :min="2" required order="measurements" :label="t('repeatedVariables')" :dataset="dataset" :locale="locale" />
  <p class="option-field-note">{{ O('repeated.long') }}</p>
  <template v-if="choices.count > 1">
    <CompareBy v-model:by="by" :values="byValues" :rank-only="choices.rankOnly" :O="O" />
    <CheckField v-if="choices.count > 2" id="groups-ordered" v-model="ordered" :label-text="O('label.repeatedOrdered')" help="groupsOrdered" :note="ordered ? O('groups.orderIs', { order: choices.levels.join(' < ') }) : ''" />
    <p v-if="testName" class="form-hint" id="test-that-runs" role="status">{{ O('repeated.count', { n: choices.count }) }} · {{ O('groups.willRun', { test: testName }) }}</p>
    <TTestOptions v-if="choices.count === 2" mode="paired" :by="by" :names="choices.levels" />
    <template v-else-if="!ordered">
      <ChoiceField v-if="by === 'mean'" id="repeated-posthoc" name="repeatedMeanPostHoc" :label-text="O('label.repeatedMeanPostHoc')" :values="['t', 'none']" />
      <ChoiceField v-else id="repeated-posthoc" name="repeatedRankPostHoc" help="repeatedMeanPostHoc" :label-text="O('label.repeatedMeanPostHoc')" :values="['signed-rank', 'conover', 'nemenyi', 'none']" />
      <MoreOptions v-if="by === 'mean' ? repeatedMeanPostHoc !== 'none' : !['none', 'nemenyi'].includes(repeatedRankPostHoc)">
        <ChoiceField id="repeated-adjust" name="repeatedAdjust" label="nonparametricAdjust" help="nonparametricAdjust" set="nonparametricAdjust" :values="ADJUSTMENTS" />
      </MoreOptions>
    </template>
  </template>
</template>
