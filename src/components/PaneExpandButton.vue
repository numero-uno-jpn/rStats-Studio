<script setup>
import AppIcon from './AppIcon.vue';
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
    <AppIcon :name="expanded ? 'restore' : 'expand'" />
  </button>
</template>

<style scoped>
.pane-expand-button {
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 36px; height: 36px; margin-left: auto;
  border: 0; border-radius: 50%; background: transparent; color: var(--theme-text-secondary); font-size: 16px; cursor: pointer;
}
.pane-expand-button:hover { background: var(--theme-btn-secondary-hover); color: var(--theme-text-primary); }
.pane-expand-button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
@media (max-width: 1180px) { .pane-expand-button { display: none; } }
</style>
