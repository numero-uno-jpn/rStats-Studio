<script setup>
import { computed } from 'vue';
import { uiMessages } from '../i18n/app-copy.js';
import { dismissToast, holdToast, useNotifications } from '../composables/useNotifications.js';

// Toasts rise from the bottom-right corner. Errors are announced assertively, others politely.
const props = defineProps({ locale: { type: String, default: 'en' } });
const { state } = useNotifications();
const copy = computed(() => uiMessages[props.locale] || uiMessages.en);
const toneClass = {
  info: 'border-line-strong',
  success: 'border-success',
  warning: 'border-warning',
  error: 'border-danger',
};
function runAction(toast) {
  const handler = toast.action?.handler;
  dismissToast(toast.id);
  handler?.();
}
</script>

<template>
  <div class="pointer-events-none fixed right-4 bottom-4 z-[200] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="toast in state.toasts" :key="toast.id" class="app-toast pointer-events-auto flex items-start gap-3 rounded-lg border-l-4 bg-surface px-4 py-3 font-sans text-base text-fg shadow-lg"
        :class="toneClass[toast.tone]" :role="toast.tone === 'error' ? 'alert' : 'status'" :data-tone="toast.tone"
        @mouseenter="holdToast(toast.id, true)" @mouseleave="holdToast(toast.id, false)"
        @focusin="holdToast(toast.id, true)" @focusout="holdToast(toast.id, false)">
        <p class="m-0 min-w-0 flex-1 leading-normal">
          {{ toast.message }}<span v-if="toast.count > 1" class="ml-2 text-sm text-fg-muted">×{{ toast.count }}</span>
        </p>
        <button v-if="toast.action" type="button" class="ui-button ui-button--text -my-2 px-2" @click="runAction(toast)">{{ toast.action.label }}</button>
        <button type="button" class="ui-button ui-button--text -my-2 -mr-2 px-2 no-underline" :aria-label="copy.dismiss" @click="dismissToast(toast.id)">×</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.app-toast { box-shadow: 0 10px 28px var(--theme-shadow-large); border-top: 1px solid var(--theme-border); border-right: 1px solid var(--theme-border); border-bottom: 1px solid var(--theme-border); }
.toast-enter-active, .toast-leave-active { transition: transform 0.22s ease, opacity 0.22s ease; }
.toast-enter-from { transform: translateY(1.5rem); opacity: 0; }
.toast-leave-to { transform: translateX(1rem); opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .toast-enter-active, .toast-leave-active { transition: none; }
}
</style>
