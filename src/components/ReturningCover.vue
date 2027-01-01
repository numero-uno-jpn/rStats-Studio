<script setup>
// Over the page after a reload, until the work of this tab is back (composables/useTabState.js): the app starts with the sample
// data, which looked as if the work were gone. The words come only when it takes a moment, so a small work does not flash. Both
// animations run while the page itself is busy; with "reduce motion" nothing moves (styles/main.css).
import { workMessages } from '../i18n/app-copy.js';

defineProps({ locale: { type: String, default: 'en' } });
</script>

<template>
  <div class="returning-cover" role="status" aria-busy="true">
    <p><span class="returning-cover-spinner" aria-hidden="true"></span>{{ (workMessages[locale] ?? workMessages.en).returning }}</p>
  </div>
</template>

<style scoped>
.returning-cover { position: fixed; inset: 0; z-index: 1300; display: grid; place-items: center; padding: 24px; background: var(--theme-bg-primary); color: var(--theme-text-primary); }
.returning-cover p { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 16px; line-height: 1.7; animation: returning-cover-words 0.2s 0.3s both; }
.returning-cover-spinner { flex: none; width: 20px; height: 20px; border: 2px solid var(--theme-border-hover); border-top-color: currentColor; border-radius: 50%; animation: returning-cover-turn 0.8s linear infinite; will-change: transform; }
@keyframes returning-cover-words { from { opacity: 0; } }
@keyframes returning-cover-turn { to { transform: rotate(1turn); } }
</style>
