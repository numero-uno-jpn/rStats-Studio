<script setup>
// One question of a wizard with everything needed to answer it: the data on the left (slot `data`), the question and its
// choices on the right (default slot); one above the other on a small screen. It comes in from below when it appears.
defineProps({
  title: { type: String, required: true },
  name: { type: String, required: true },
  // 'open': its question waits for an answer; 'done': nothing is left to answer on it.
  state: { type: String, default: 'done' },
});
</script>

<template>
  <section class="wizard-card" :data-card="name" :data-state="state" :class="{ 'wizard-card--wide': !$slots.data }" tabindex="-1" :aria-labelledby="'wizard-card-' + name">
    <h3 :id="'wizard-card-' + name">{{ title }}</h3>
    <div v-if="$slots.data" class="wizard-card-data"><slot name="data" /></div>
    <div class="wizard-card-choices"><slot /></div>
  </section>
</template>

<style scoped>
.wizard-card {
  display: grid; grid-template-columns: minmax(0, 360px) minmax(0, 1fr); gap: 8px 24px; align-items: start;
  padding: 12px 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--theme-card-done);
  /* The same time and easing as the scrolling that brings it into view (services/smooth-scroll.js). */
  animation: wizard-card-in 0.45s cubic-bezier(0.33, 1, 0.68, 1); transition: background-color 0.45s, border-color 0.45s;
}
.wizard-card[data-state="open"] { background: var(--theme-card-open); border-color: var(--theme-border-hover); }
/* Black in both states here: the open one by a thick border (drawn inside, so that nothing moves). */
[data-theme="high-contrast"] .wizard-card[data-state="open"] { box-shadow: inset 0 0 0 3px var(--theme-border-hover); }
.wizard-card:focus { outline: none; }
.wizard-card:focus-visible { outline: 2px solid var(--theme-brand-primary); outline-offset: -2px; }
.wizard-card--wide { grid-template-columns: minmax(0, 1fr); }
.wizard-card h3 { grid-column: 1 / -1; margin: 0; font-size: 17px; }
.wizard-card-data, .wizard-card-choices { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; min-width: 0; }
@keyframes wizard-card-in { from { opacity: 0; transform: translateY(24px); } }
@media (max-width: 640px) { .wizard-card { grid-template-columns: minmax(0, 1fr); padding: 10px 12px; } }
@media (prefers-reduced-motion: reduce) { .wizard-card { animation: none; transition: none; } }
</style>
