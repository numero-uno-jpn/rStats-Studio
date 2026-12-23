<script setup>
// Some of a short list of names, kept as a JSON list of the names: a place in the list would be another category once the
// rows used change. Until 0.3.0 it was the text of the places from 1 ("2, 4"), which is still read.
import { computed } from 'vue';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({ ...fieldProps, items: { type: Array, required: true } });
const emit = defineEmits(['update:modelValue']);
const { value, label, helpKey } = useOption(props, emit);
const chosen = computed(() => {
  const text = String(value.value ?? '').trim();
  if (text.startsWith('[')) { try { return new Set(JSON.parse(text).map(String)); } catch { return new Set(); } }
  return new Set(text.split(/[,;\s]+/).filter(Boolean).map((place) => props.items[Number(place) - 1]).filter((name) => name !== undefined));
});
function toggle(name, on) {
  const next = new Set(chosen.value);
  if (on) next.add(name); else next.delete(name);
  value.value = next.size ? JSON.stringify([...next]) : '';
}
</script>

<template>
  <FormField v-if="items.length" :id="id" :label="label" :help="helpKey" group>
    <div class="index-list">
      <label v-for="(item, index) in items" :key="index"><input :id="`${id}-${index + 1}`" type="checkbox" :checked="chosen.has(item)" @change="toggle(item, $event.target.checked)"> {{ item }}</label>
    </div>
  </FormField>
</template>

<style scoped>
.index-list { display: flex; flex-wrap: wrap; gap: 4px 20px; }
.index-list label { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; margin: 0; font-size: 14px; font-weight: 400 !important; }
.index-list input { flex: none; width: 20px; height: 20px; }
</style>
