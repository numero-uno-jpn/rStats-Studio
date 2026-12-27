<script setup>
import ColumnField from '../../components/fields/ColumnField.vue';
import TTestOptions from '../ttests/TTestOptions.vue';
import CompareBy from './CompareBy.vue';
import { useGroupChoices } from './use-choices.js';

const { O, by, byValues, choices, numericVariables, testName } = useGroupChoices('one-sample');
</script>

<template>
  <ColumnField id="outcome-variable" name="outcomeVariable" label="dependent" kind="numeric" :variables="numericVariables" required />
  <CompareBy v-model:by="by" :values="byValues" :rank-only="choices.rankOnly" :O="O" />
  <p v-if="testName" class="form-hint" id="test-that-runs" role="status">{{ O('groups.willRun', { test: testName }) }}</p>
  <TTestOptions mode="oneSample" :by="by" />
</template>
