<script setup>
// Why an analysis did not run: what to do, and under it, folded, the engine's own words (for a question to support).
import { computed } from 'vue';
import { inputErrorMessages } from '../i18n/app-copy.js';

const props = defineProps({
  message: { type: String, required: true },
  detail: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const copy = computed(() => inputErrorMessages[props.locale] ?? inputErrorMessages.en);
</script>

<template>
  <div class="error-banner" role="alert">
    {{ message }}
    <details v-if="detail" class="error-banner-details"><summary>{{ copy.errorDetails }}</summary><p lang="en">{{ detail }}</p></details>
  </div>
</template>

<style scoped>
.error-banner-details { margin-top: 6px; }
.error-banner-details summary { width: fit-content; cursor: pointer; }
.error-banner-details p { margin: 4px 0 0; color: var(--theme-text-primary); overflow-wrap: anywhere; }
</style>
