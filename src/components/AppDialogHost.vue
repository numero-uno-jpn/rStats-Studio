<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { uiMessages } from '../i18n/app-copy.js';
import { useNotifications } from '../composables/useNotifications.js';

// Confirmation dialog (instead of window.confirm). <dialog>.showModal() gives the focus trap,
// Escape and an inert background; focus returns to the element that opened it.
const props = defineProps({ locale: { type: String, default: 'en' } });
const { state } = useNotifications();
const copy = computed(() => uiMessages[props.locale] || uiMessages.en);
const element = ref(null);
const cancelButton = ref(null);
let opener = null;

watch(() => state.dialog, async (dialog) => {
  if (dialog) {
    // A question that takes the place of another goes back to where the first one was asked.
    if (!element.value?.open) opener = document.activeElement;
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    // Start on the safe choice.
    cancelButton.value?.focus();
  } else if (element.value?.open) {
    element.value.close();
    if (opener?.isConnected) opener.focus();
    opener = null;
  }
});
function answer(value) {
  state.dialog?.resolve(value);
}
</script>

<template>
  <dialog ref="element" class="app-dialog m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="app-dialog-title" aria-describedby="app-dialog-message" @cancel.prevent="answer(false)">
    <form v-if="state.dialog" method="dialog" class="flex flex-col gap-4 p-6" @submit.prevent="answer(true)">
      <h2 id="app-dialog-title" class="m-0 text-xl font-bold leading-snug">{{ state.dialog.title || copy.confirmTitle }}</h2>
      <p id="app-dialog-message" class="m-0 text-base leading-relaxed whitespace-pre-line">{{ state.dialog.message }}</p>
      <div class="flex flex-wrap justify-end gap-3">
        <button ref="cancelButton" type="button" class="ui-button ui-button--secondary app-dialog-cancel" @click="answer(false)">{{ state.dialog.cancelLabel || copy.cancel }}</button>
        <button type="submit" class="ui-button app-dialog-confirm" :class="state.dialog.danger ? 'ui-button--danger' : 'ui-button--primary'">{{ state.dialog.confirmLabel || copy.ok }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.app-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); }
.app-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
</style>
