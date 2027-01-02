<script setup>
// The demos of the right pane: one card each. Its steps and data are fetched when the card is pressed; then it plays over the page.
// A link with ?demo=<id> plays it at once.
import { computed, defineAsyncComponent, nextTick, onMounted, ref, shallowRef } from 'vue';
import { DEMOS } from '../data/demos.js';
import { demoCopy } from '../i18n/demos.js';
import { forgetLinkedDemo, linkedDemo, loadDemo } from '../services/demos.js';
import AppIcon from './AppIcon.vue';

const DemoPlayer = defineAsyncComponent(() => import('./DemoPlayer.vue'));
const props = defineProps({ locale: { type: String, default: 'en' }, narrow: { type: Boolean, default: false } });
const copy = computed(() => demoCopy(props.locale));
const loading = ref(null);
const failed = ref(null);
const playing = shallowRef(null); // { id, steps, files }
const list = ref(null);

async function play(id) {
  if (loading.value) return;
  failed.value = null;
  loading.value = id;
  try { playing.value = { id, ...await loadDemo(id) }; } catch { failed.value = id; } finally { loading.value = null; }
}
async function close() {
  const { id } = playing.value;
  playing.value = null;
  forgetLinkedDemo();
  await nextTick();
  list.value?.querySelector(`[data-demo-card="${id}"]`)?.focus();
}
onMounted(() => {
  const id = linkedDemo();
  if (!DEMOS.some((demo) => demo.id === id)) forgetLinkedDemo();
  else if (!props.narrow) void play(id);
});
/** From two minutes on in minutes, to the half. */
const lengthOf = (seconds) => (seconds < 120 ? copy.value.seconds.replace('{n}', seconds) : copy.value.minutes.replace('{n}', (Math.round(seconds / 30) / 2).toLocaleString(props.locale)));
</script>

<template>
  <p class="demo-intro">{{ copy.intro }}</p>
  <p v-if="narrow" class="demo-narrow">{{ copy.narrow }}</p>
  <ul ref="list" class="demo-list">
    <li v-for="{ id, seconds } in DEMOS" :key="id" class="notebook-block demo-card">
      <button type="button" class="notebook-block-open" :data-demo-card="id" :disabled="narrow" :aria-busy="loading === id" @click="play(id)">
        <strong>{{ copy.demos[id].title }}</strong>
        <small>{{ copy.demos[id].text }}</small>
        <small class="demo-play"><AppIcon name="play" /> {{ loading === id ? copy.loading : failed === id ? copy.again : `${copy.play} · ${lengthOf(seconds)}` }}</small>
      </button>
      <p v-if="failed === id" class="demo-failed" role="alert">{{ copy.failed }}</p>
    </li>
  </ul>
  <DemoPlayer v-if="playing" :key="playing.id" :demo="playing" :locale="locale" @close="close" />
</template>

<style scoped>
.demo-intro, .demo-narrow { flex: none; margin: 4px 0 12px; color: var(--muted); font-size: 14px; line-height: 1.6; }
.demo-narrow { color: var(--theme-text-primary); font-weight: 700; }
.demo-list { margin: 0; padding: 0; list-style: none; }
.demo-card { display: block; padding: 0; }
.demo-card .notebook-block-open { width: 100%; padding: 12px 8px; border-radius: 8px; cursor: pointer; }
.demo-card .notebook-block-open:hover:not(:disabled) { background: var(--theme-btn-secondary-hover); }
.demo-card .notebook-block-open:disabled { cursor: not-allowed; }
.demo-card .notebook-block-open:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: -3px; }
.demo-card .demo-play { color: var(--theme-brand-primary); font-weight: 700; }
.demo-card .notebook-block-open:disabled .demo-play { color: var(--muted); }
.demo-failed { margin: 0 8px 12px; color: var(--theme-warning-text); font-size: 14px; line-height: 1.5; }
</style>
