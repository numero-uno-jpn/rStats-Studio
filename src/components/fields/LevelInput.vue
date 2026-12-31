<script setup>
// A confidence level outside the forms of the analyses (charts, Table 1). What is not a level is said and not taken; it stays
// in the field, so that one sees what was wrong.
import { computed, ref, watch } from 'vue';
import LevelButtons from './LevelButtons.vue';
import { optionText } from '../../i18n/options/index.js';

const props = defineProps({
  id: { type: String, required: true },
  modelValue: { type: [Number, String], required: true },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['update:modelValue']);
const [min, max] = [0.001, 0.999];
const refused = ref(null);
watch(() => props.modelValue, () => { refused.value = null; });
const shown = computed(() => refused.value ?? Number(props.modelValue));
const error = computed(() => (refused.value === null ? '' : optionText(props.locale)('number.range', { min, max })));
function take(raw) {
  const level = raw === '' ? NaN : Number(raw);
  refused.value = level >= min && level <= max ? null : raw;
  if (refused.value === null) emit('update:modelValue', level);
}
</script>

<template>
  <span class="level-input">
    <input :id="id" type="number" :min="min" :max="max" step="any" :value="shown" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? `${id}-error` : undefined" @change="take($event.target.value)">
    <LevelButtons :model-value="modelValue" :locale="locale" @update:model-value="take($event)" />
    <small v-if="error" :id="`${id}-error`" class="level-input-error" role="alert">{{ error }}</small>
  </span>
</template>

<style scoped>
.level-input { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.level-input input { flex: 1 1 5rem; width: auto; min-width: 5rem; min-height: 36px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; }
.level-input-error { flex-basis: 100%; color: var(--theme-error); font-size: 14px; }
</style>
