<script setup>
// Settings of "Combine columns": what stands between the values, and what happens when one of them is missing.
import { computed } from 'vue';
import { transformText } from '../../i18n/data-transform.js';

const params = defineModel({ type: Object, required: true }); // { separator, incomplete }
const props = defineProps({ locale: { type: String, required: true }, clash: { type: Boolean, default: false } });
const T = computed(() => transformText(props.locale));
const SEPARATORS = [' × ', '_', '-', ', ', ' ', ''];
const set = (patch) => { params.value = { ...params.value, ...patch }; };
</script>

<template>
  <div class="transform-pair">
    <label class="transform-field">{{ T('separator') }}
      <select id="transform-separator" class="transform-input" :value="params.separator" @change="set({ separator: $event.target.value })"><option v-for="item in SEPARATORS" :key="item" :value="item">A{{ item.replaceAll(' ', '\u00a0') }}B</option></select></label>
    <label class="transform-field">{{ T('incomplete') }}
      <select id="transform-incomplete" class="transform-input" :value="params.incomplete" @change="set({ incomplete: $event.target.value })"><option v-for="kind in ['missing', 'join']" :key="kind" :value="kind">{{ T('incomplete.' + kind) }}</option></select></label>
  </div>
  <p v-if="clash" class="transform-problem" role="status">{{ T('clash') }}</p>
</template>
