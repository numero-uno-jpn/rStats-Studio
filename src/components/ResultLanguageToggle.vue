<script setup>
// The result-language toggle on an output (the analysis results, Table 1, the chart, the report): "日本語 | English".
// The state is the app's one (composables/useResultLanguage.js, provided by App.vue); nothing shows with an English UI.
import { computed, inject } from 'vue';
import { supportedLocales } from '../i18n/messages.js';
import { resultLanguageMessages } from '../i18n/app-copy.js';

const state = inject('resultLanguage', null);
const uiLocale = computed(() => state?.uiLocale.value ?? 'en');
const uiName = computed(() => supportedLocales.find((item) => item.code === uiLocale.value)?.label ?? uiLocale.value);
const copy = computed(() => resultLanguageMessages[uiLocale.value] || resultLanguageMessages.en);
</script>

<template>
  <div v-if="state?.available.value" class="result-language-toggle" role="group" :aria-label="copy.label" :title="copy.hint">
    <span class="result-language-label" aria-hidden="true">{{ copy.label }}</span>
    <button type="button" data-result-language="ui" :aria-pressed="state.mode.value === 'ui'" @click="state.setMode('ui')">{{ uiName }}</button>
    <button type="button" data-result-language="en" :aria-pressed="state.mode.value === 'en'" @click="state.setMode('en')">English</button>
  </div>
</template>

<style scoped>
.result-language-toggle { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 999px; background: var(--theme-btn-secondary-bg); font-size: 13px; }
.result-language-label { padding: 0 6px 0 8px; color: var(--theme-text-secondary); white-space: nowrap; }
.result-language-toggle button { min-height: 30px; padding: 0 12px; border: 0; border-radius: 999px; background: transparent; color: var(--theme-text-primary); font: inherit; font-weight: 700; cursor: pointer; white-space: nowrap; }
.result-language-toggle button:hover { background: var(--theme-btn-secondary-hover); }
.result-language-toggle button[aria-pressed="true"] { background: var(--theme-btn-primary-bg); color: var(--theme-btn-primary-text); }
.result-language-toggle button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
</style>
