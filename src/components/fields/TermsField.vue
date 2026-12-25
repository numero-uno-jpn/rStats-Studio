<script setup>
// Terms beside the covariates themselves in the model of the propensity score: squares, and products of two covariates.
// The setting holds pairs of column IDs; a square is a column with itself.
import { computed, watch } from 'vue';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';
import { columnNames } from '../../charts/chart-names.js';
import { isAmount, possibleTerms, sameTerm } from '../../services/propensity.js';

const props = defineProps({ ...fieldProps, covariates: { type: Array, required: true } });
const emit = defineEmits(['update:modelValue']);
const { value, O, label, helpKey } = useOption(props, emit);

const names = computed(() => new Map(columnNames(props.covariates).map((name, i) => [props.covariates[i].id, name])));
const terms = computed(() => possibleTerms(props.covariates));
const groups = computed(() => [
  { key: 'squares', terms: terms.value.filter(([a, b]) => a === b) },
  { key: 'products', terms: terms.value.filter(([a, b]) => a !== b) },
].filter((group) => group.terms.length));
const nameOf = ([a, b]) => (a === b ? `${names.value.get(a)}²` : `${names.value.get(a)} × ${names.value.get(b)}`);
const isChosen = (term) => value.value.some((other) => sameTerm(term, other));
const toggle = (term) => { value.value = isChosen(term) ? value.value.filter((other) => !sameTerm(term, other)) : [...value.value, term]; };

// A term goes with its covariate.
watch(terms, (now) => {
  const kept = value.value.filter((term) => now.some((other) => sameTerm(term, other)));
  if (kept.length !== value.value.length) value.value = kept;
}, { flush: 'post' });
</script>

<template>
  <FormField :id="id" :label="label" :help="helpKey" group>
    <p v-if="!terms.length" class="option-field-note">{{ O('ps.terms.none') }}</p>
    <div v-else class="terms-list">
      <div v-for="group in groups" :key="group.key" role="group" :aria-label="O(`ps.terms.${group.key}`)">
        <p class="terms-heading">{{ O(`ps.terms.${group.key}`) }}</p>
        <label v-for="term in group.terms" :key="term.join(' ')"><input type="checkbox" :checked="isChosen(term)" @change="toggle(term)"> <span>{{ nameOf(term) }}</span></label>
      </div>
    </div>
  </FormField>
</template>

<style scoped>
.terms-list { max-height: 16rem; overflow-y: auto; }
.terms-heading { margin: 8px 0 2px; color: var(--theme-text-secondary); font-size: 14px; }
.terms-list label { display: flex; align-items: center; gap: 8px; min-height: 36px; margin: 0; font-size: 15px; font-weight: 400; overflow-wrap: anywhere; }
.terms-list input { flex: none; width: 20px; height: 20px; }
</style>
