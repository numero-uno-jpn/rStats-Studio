<script setup>
import AppIcon from './AppIcon.vue';
import { computed } from 'vue';
import { uiMessages } from '../i18n/app-copy.js';
import { dismissToast, holdToast, useNotifications } from '../composables/useNotifications.js';

// Toasts come down from the top centre, where the header has nothing to press (at the bottom they covered the Run button), as wide filled bars coloured by tone (theme.css --theme-toast-*).
// Errors are announced assertively, others politely.
const props = defineProps({ locale: { type: String, default: 'en' } });
const { state } = useNotifications();
const copy = computed(() => uiMessages[props.locale] || uiMessages.en);
function runAction(toast) {
  const handler = toast.action?.handler;
  dismissToast(toast.id);
  handler?.();
}
</script>

<template>
  <div class="pointer-events-none fixed top-2 left-1/2 z-[200] flex w-[min(800px,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-2" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="toast in state.toasts" :key="toast.id" class="app-toast pointer-events-auto flex items-center gap-3 rounded-lg px-4 py-3 font-sans text-base"
        :role="toast.tone === 'error' ? 'alert' : 'status'" :data-tone="toast.tone"
        @mouseenter="holdToast(toast.id, 'pointer', true)" @mouseleave="holdToast(toast.id, 'pointer', false)"
        @focusin="holdToast(toast.id, 'focus', true)" @focusout="holdToast(toast.id, 'focus', false)">
        <p class="m-0 min-w-0 flex-1 leading-normal">
          {{ toast.message }}<span v-if="toast.count > 1" class="ml-2 text-sm font-bold">×{{ toast.count }}</span>
        </p>
        <button v-if="toast.action" type="button" class="toast-action shrink-0 rounded px-2 py-1 text-sm font-bold underline underline-offset-2" @click="runAction(toast)">{{ toast.action.label }}</button>
        <button type="button" class="toast-close grid size-7 shrink-0 place-items-center rounded text-base leading-none" :aria-label="copy.dismiss" @click="dismissToast(toast.id)"><AppIcon name="close" /></button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.app-toast { color: var(--theme-toast-fg); background: var(--theme-toast-info-bg); box-shadow: 0 10px 28px var(--theme-shadow-large); }
.app-toast[data-tone="success"] { background: var(--theme-toast-success-bg); }
.app-toast[data-tone="warning"] { background: var(--theme-toast-warning-bg); }
.app-toast[data-tone="error"] { background: var(--theme-toast-error-bg); }
.toast-action, .toast-close { color: inherit; background: transparent; border: 0; cursor: pointer; }
.toast-action:hover, .toast-close:hover { background: color-mix(in srgb, currentColor 16%, transparent); }
.toast-action:focus-visible, .toast-close:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
.toast-enter-active, .toast-leave-active { transition: transform 0.22s ease, opacity 0.22s ease; }
.toast-enter-from { transform: translateY(-1.5rem); opacity: 0; }
.toast-leave-to { transform: translateX(1rem); opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .toast-enter-active, .toast-leave-active { transition: none; }
}
</style>
