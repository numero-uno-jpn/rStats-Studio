<script setup>
// A demo over the whole page: the app itself in a frame, operated by autopilot/demo.js, with a place of its own in the browser
// (autopilot/gate.js), so the work of the user below it stays untouched. Here are the caption and the buttons.
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { clearDemo } from '../autopilot/gate.js';
import { demoCopy } from '../i18n/demos.js';
import AppIcon from './AppIcon.vue';

const START_LIMIT = 45_000;
const props = defineProps({ demo: { type: Object, required: true }, locale: { type: String, default: 'en' } });
const emit = defineEmits(['close']);
const copy = computed(() => demoCopy(props.locale));
const title = computed(() => copy.value.demos[props.demo.id].title);
const dialog = ref(null);
const frame = ref(null);
const place = ref(crypto.randomUUID()); // of this playing; another one has another frame
const state = ref('loading'); // 'loading' | 'playing' | 'ended' | 'stopped'
const over = computed(() => ['ended', 'stopped'].includes(state.value));
const paused = ref(false);
const caption = ref('');
const at = ref(0);
const of = ref(props.demo.steps.length);
const rate = ref(1);
const given = JSON.stringify({ preferences: { rStatsStudioLocale: props.locale, rStatsStudioTheme: document.documentElement.dataset.theme } });
const words = computed(() => ({ loading: copy.value.loading, ended: copy.value.ended, stopped: copy.value.stopped })[state.value] ?? caption.value);

let late = 0;
const waitForStart = () => { clearTimeout(late); late = setTimeout(() => { if (state.value === 'loading') state.value = 'stopped'; }, START_LIMIT); };
const tell = (message) => frame.value?.contentWindow?.postMessage(message, location.origin);

function togglePause() {
  if (state.value !== 'playing') return;
  paused.value = !paused.value;
  tell({ type: 'pause', on: paused.value });
}
function next() {
  paused.value = true;
  tell({ type: 'next' });
}
function setRate(value) {
  rate.value = value;
  tell({ type: 'rate', value });
}
function restart() {
  const before = place.value;
  caption.value = '';
  state.value = 'loading';
  paused.value = false;
  at.value = 0;
  place.value = crypto.randomUUID();
  waitForStart();
  setTimeout(() => void clearDemo(before), 0);
}
const does = {
  ready() {
    clearTimeout(late);
    state.value = 'playing';
    tell({ type: 'rate', value: rate.value });
    tell({ type: 'play', steps: props.demo.steps, files: props.demo.files });
    if (paused.value) tell({ type: 'pause', on: true });
  },
  caption({ text }) { caption.value = text; },
  step(message) { at.value = message.at; of.value = message.of; },
  async end({ ok }) {
    state.value = ok ? 'ended' : 'stopped';
    paused.value = false;
    await nextTick();
    dialog.value?.querySelector('[data-demo-action="replay"]')?.focus();
  },
  // Pressed while the demo had the focus. Tab stops it, so that it does not take the focus away from the buttons again.
  key({ key }) {
    if (key === 'Escape') emit('close');
    else if (key === ' ') togglePause();
    else if (key === 'Tab') { if (!paused.value) togglePause(); dialog.value.querySelector('button:not(:disabled)').focus(); }
  },
};
function onMessage({ source, origin, data }) {
  if (source === frame.value?.contentWindow && origin === location.origin && data?.demo && Object.hasOwn(does, data.type)) does[data.type](data);
}

onMounted(() => {
  window.addEventListener('message', onMessage);
  waitForStart();
  dialog.value.showModal();
  dialog.value.focus();
});
onBeforeUnmount(() => {
  clearTimeout(late);
  window.removeEventListener('message', onMessage);
  const last = place.value;
  setTimeout(() => void clearDemo(last), 0); // once the frame is gone
});
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="demo-player" tabindex="-1" aria-labelledby="demo-player-title" @cancel.prevent="emit('close')" @keydown.stop>
      <div class="demo-screen">
        <iframe ref="frame" :key="place" :title="title" :src="'/?demo=' + demo.id" :data-demo="place" :data-given="given" tabindex="-1"></iframe>
        <!-- The demo is watched, not operated: a press on it does nothing. -->
        <div class="demo-shield"></div>
        <!-- Not over the end: what was made is looked at. -->
        <div v-if="state === 'loading' || state === 'stopped'" class="demo-cover"></div>
      </div>
      <div class="demo-bar">
        <div class="demo-about">
          <h2 id="demo-player-title">{{ title }}</h2>
          <progress :value="at" :max="of" :aria-label="copy.step.replace('{at}', at).replace('{of}', of)"></progress>
        </div>
        <p class="demo-caption" aria-live="polite">{{ words }}</p>
        <div class="demo-buttons">
          <button v-if="over" type="button" class="ui-button ui-button--primary" data-demo-action="replay" @click="restart"><AppIcon name="play" /> {{ copy.replay }}</button>
          <button v-else type="button" class="ui-button ui-button--primary" data-demo-action="pause" :disabled="state !== 'playing'" @click="togglePause"><AppIcon :name="paused ? 'play' : 'pause'" /> {{ paused ? copy.resume : copy.pause }}</button>
          <button type="button" class="ui-button ui-button--secondary" data-demo-action="next" :disabled="state !== 'playing'" @click="next">{{ copy.next }}</button>
          <button v-if="!over" type="button" class="ui-button ui-button--secondary" data-demo-action="restart" :disabled="state === 'loading'" @click="restart">{{ copy.restart }}</button>
          <label>{{ copy.speed }} <select class="ui-input" data-demo-action="speed" :value="rate" @change="setRate(Number($event.target.value))"><option :value="1">{{ copy.usual }}</option><option :value="2">{{ copy.fast }}</option></select></label>
          <button type="button" class="ui-button ui-button--secondary" data-demo-action="close" @click="emit('close')"><AppIcon name="close" /> {{ copy.close }} (Esc)</button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.demo-player { display: none; width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: var(--theme-bg-primary); color: var(--theme-text-primary); }
.demo-player[open] { display: grid; grid-template-rows: minmax(0, 1fr) auto; }
.demo-player:focus { outline: none; }
.demo-screen { position: relative; }
.demo-screen iframe { display: block; width: 100%; height: 100%; border: 0; background: var(--theme-bg-primary); }
.demo-shield, .demo-cover { position: absolute; inset: 0; }
.demo-cover { background: var(--theme-bg-primary); }
.demo-bar { display: grid; grid-template-columns: minmax(0, 15rem) minmax(0, 1fr) auto; align-items: center; gap: 8px 24px; padding: 10px 20px; border-top: 2px solid var(--theme-brand-primary); }
.demo-about h2 { margin: 0 0 6px; font-size: 14px; font-weight: 700; line-height: 1.4; }
.demo-about progress { display: block; width: 100%; height: 6px; accent-color: var(--theme-brand-primary); }
.demo-caption { display: grid; align-content: center; min-height: 3.2em; margin: 0; font-size: 20px; font-weight: 700; line-height: 1.6; text-align: center; text-wrap: balance; }
.demo-buttons { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 6px; }
.demo-buttons label { display: flex; align-items: center; gap: 6px; font-size: 14px; white-space: nowrap; }
.demo-buttons select { width: auto; }
@media (max-width: 1500px) {
  .demo-bar { grid-template-columns: minmax(0, 15rem) minmax(0, 1fr); }
  .demo-caption { grid-column: 1 / -1; grid-row: 1; min-height: 1.6em; }
}
</style>
