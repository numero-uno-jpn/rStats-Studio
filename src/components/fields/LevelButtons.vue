<script setup>
// The usual confidence levels, beside a field that takes any other.
import { computed } from 'vue';
import { optionText } from '../../i18n/options/index.js';

const props = defineProps({ modelValue: { type: [Number, String], default: null }, locale: { type: String, default: 'en' } });
defineEmits(['update:modelValue']);
const LEVELS = [0.9, 0.95, 0.99];
const O = computed(() => optionText(props.locale));
</script>

<template>
  <span class="level-buttons" role="group" :aria-label="O('level.usual')">
    <button v-for="item in LEVELS" :key="item" type="button" :aria-pressed="Number(modelValue) === item ? 'true' : 'false'" @click="$emit('update:modelValue', item)">{{ Math.round(item * 100) }}%</button>
  </span>
</template>

<style scoped>
.level-buttons { display: inline-flex; gap: 4px; }
.level-buttons button { min-width: 48px; min-height: 36px; padding: 4px 10px; border: 1px solid var(--theme-input-border); border-radius: 999px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; font-size: 14px; cursor: pointer; }
.level-buttons button:hover { background: var(--theme-btn-secondary-hover); }
.level-buttons button[aria-pressed="true"] { border-color: var(--theme-brand-primary); background: var(--theme-brand-primary); color: var(--dads-on-brand); font-weight: 700; }
.level-buttons button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
</style>
