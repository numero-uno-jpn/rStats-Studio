<script setup>
// "Drawing…" with a spinner, while a figure takes a while. The spinner only turns (transform), so it keeps turning when
// the page itself is busy; with "reduce motion" it stands still (styles/main.css).
import { pointDrawingText } from '../i18n/point-drawing.js';

defineProps({ locale: { type: String, default: 'en' } });
</script>

<template>
  <p class="drawing-note" role="status"><span class="drawing-note-spinner" aria-hidden="true"></span>{{ pointDrawingText(locale).drawing }}</p>
</template>

<style scoped>
.drawing-note { display: inline-flex; align-items: center; gap: 8px; margin: 0; padding: 6px 14px; border: 1px solid var(--color-line); border-radius: 6px; background: var(--color-surface); color: var(--color-text); font-size: 13px; white-space: nowrap; }
.drawing-note-spinner { width: 16px; height: 16px; border: 2px solid var(--color-line); border-top-color: currentColor; border-radius: 50%; animation: drawing-note 0.8s linear infinite; will-change: transform; }
@keyframes drawing-note { to { transform: rotate(1turn); } }
</style>
