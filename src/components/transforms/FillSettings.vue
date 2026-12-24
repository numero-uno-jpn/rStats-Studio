<script setup>
// Settings of "Fill in missing values": what to put there, and what that does to the data.
import { computed } from 'vue';
import { transformText } from '../../i18n/data-transform.js';
import { SERIES_METHODS } from '../../services/transforms/operations.js';

const method = defineModel({ type: String, required: true });
const props = defineProps({
  locale: { type: String, required: true },
  amounts: { type: Boolean, required: true }, // false for a column of categories
  filled: { type: Object, default: null }, // of the result: { count, total, outside, tied }
});
const T = computed(() => transformText(props.locale));
const GROUPS = [['one', ['mean', 'median', 'mode']], ['series', SERIES_METHODS]];
const share = computed(() => new Intl.NumberFormat(props.locale, { style: 'percent', maximumFractionDigits: 1 }).format(props.filled.count / (props.filled.total || 1)));
</script>

<template>
  <fieldset v-if="amounts" class="transform-choices">
    <legend>{{ T('fillMethod') }}</legend>
    <div v-for="[group, methods] in GROUPS" :key="group">
      <h4>{{ T('group.' + group) }}</h4>
      <label v-for="item in methods" :key="item"><input type="radio" name="transform-fill" :value="item" :checked="method === item" @change="method = item"> {{ T('fill.' + item) }}</label>
    </div>
  </fieldset>
  <p v-else class="transform-note">{{ T('fillCategory') }}</p>
  <div role="status" class="transform-field">
    <template v-if="filled">
      <p class="transform-filled">{{ T('filled', { n: filled.count, total: filled.total, share }) }}</p>
      <p v-if="filled.outside" class="transform-note is-problem">{{ T('filledOutside', { n: filled.outside }) }}</p>
      <p v-if="filled.tied" class="transform-note">{{ T('filledTied') }}</p>
    </template>
  </div>
  <p class="transform-note">{{ T(amounts && SERIES_METHODS.includes(method) ? 'fillSeriesNote' : 'fillOneNote') }}</p>
</template>

<style scoped>
.transform-filled { margin: 0; font-size: 14px; font-weight: 700; }
</style>
