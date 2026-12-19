<script setup>
// The "expand" button at the right end of a pane heading (docs/UI_SPECIFICATION.ja.md §25.8): the pane takes the
// whole workspace, and the same place then shows "restore" (arrows pointing in). Wide screens only.
defineProps({
  expanded: { type: Boolean, default: false },
  label: { type: String, required: true },
});
defineEmits(['toggle']);
</script>

<template>
  <button type="button" class="pane-expand-button" :aria-label="label" :title="label" :aria-pressed="expanded" @click="$emit('toggle')">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path v-if="expanded" d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
      <path v-else d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  </button>
</template>

<style scoped>
.pane-expand-button {
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 36px; height: 36px; margin-left: auto;
  border: 0; border-radius: 50%; background: transparent; color: var(--theme-text-secondary); cursor: pointer;
}
.pane-expand-button:hover { background: var(--theme-btn-secondary-hover); color: var(--theme-text-primary); }
.pane-expand-button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.pane-expand-button path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
@media (max-width: 1180px) { .pane-expand-button { display: none; } }
</style>
