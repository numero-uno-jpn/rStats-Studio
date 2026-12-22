<script setup>
// Some of a short list of names, kept as the text of their numbers from 1 ("2, 4") that the analyses read.
import { computed } from 'vue';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({ ...fieldProps, items: { type: Array, required: true } });
const emit = defineEmits(['update:modelValue']);
const { value, label, helpKey } = useOption(props, emit);
const chosen = computed(() => new Set(String(value.value ?? '').split(/[,;\s]+/).filter(Boolean).map(Number)));
function toggle(number, on) {
  const next = new Set(chosen.value);
  if (on) next.add(number); else next.delete(number);
  value.value = [...next].sort((a, b) => a - b).join(', ');
}
</script>

<template>
  <FormField v-if="items.length" :id="id" :label="label" :help="helpKey" group>
    <div class="index-list">
      <label v-for="(item, index) in items" :key="index"><input :id="`${id}-${index + 1}`" type="checkbox" :checked="chosen.has(index + 1)" @change="toggle(index + 1, $event.target.checked)"> {{ item }}</label>
    </div>
  </FormField>
</template>

<style scoped>
.index-list { display: flex; flex-wrap: wrap; gap: 4px 20px; }
.index-list label { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; margin: 0; font-size: 14px; font-weight: 400 !important; }
.index-list input { flex: none; width: 20px; height: 20px; }
</style>
