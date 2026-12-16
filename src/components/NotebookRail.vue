<script setup>
// The Research Notebook folded into a thin bar on the right: the title written vertically, the
// number of blocks, and a mark when a block is out of date or failed. When a run adds a block
// the count is highlighted briefly; the Notebook is not opened by itself. Unsaved changes to the work
// are marked at the bottom (the save actions are in the open Notebook).
import { computed, onBeforeUnmount, ref, watch } from 'vue';

const props = defineProps({
  records: { type: Array, required: true },
  label: { type: String, required: true }, // contains {n}
  titleText: { type: String, required: true },
  unsaved: { type: Boolean, default: false },
  unsavedLabel: { type: String, default: '' },
});
const emit = defineEmits(['open']);

const count = computed(() => props.records.length);
const buttonLabel = computed(() => props.label.replace('{n}', count.value) + (props.unsaved && props.unsavedLabel ? ' · ' + props.unsavedLabel : ''));
const attention = computed(() => props.records.some((record) => ['stale', 'error', 'blocked'].includes(record.status)));
const pulse = ref(false);
let timer = null;
watch(count, (next, previous) => {
  if (next <= previous) return;
  pulse.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => { pulse.value = false; }, 2000);
});
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <aside class="notebook-rail sticky top-0 flex h-screen flex-col items-center border-l border-line bg-surface font-sans text-fg">
    <button type="button" class="notebook-rail-button flex h-full w-full flex-col items-center gap-3 px-1 py-4 hover:bg-btn-secondary"
      :aria-label="buttonLabel" :title="buttonLabel" @click="emit('open')">
      <span aria-hidden="true" class="text-lg text-brand">⇤</span>
      <span class="notebook-rail-count relative inline-flex min-w-7 items-center justify-center rounded-full border px-2 py-0.5 text-sm font-bold transition-colors"
        :class="pulse ? 'border-brand bg-brand text-on-brand' : 'border-line bg-surface-2 text-fg'">
        {{ count }}
        <span v-if="attention" class="notebook-rail-attention absolute -right-1 -top-1 size-2.5 rounded-full bg-warning" aria-hidden="true"></span>
      </span>
      <span class="text-sm font-bold [writing-mode:vertical-rl]">{{ titleText }}</span>
      <span v-if="unsaved" class="notebook-rail-unsaved mt-auto text-base font-bold text-warning" aria-hidden="true">●</span>
    </button>
  </aside>
</template>

<style scoped>
.notebook-rail-button:focus-visible { outline: 3px solid var(--color-focus); outline-offset: -3px; }
</style>
