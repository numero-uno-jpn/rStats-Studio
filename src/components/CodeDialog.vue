<script setup>
// "Check the code" of a result: the calculation in JavaScript and in R side by side, to be copied
// (services/code-check.js, docs/UI_SPECIFICATION.ja.md §82.2). On a narrow screen one of them at a time, R first.
import { computed, nextTick, ref, shallowRef, toRaw, watch } from 'vue';
import { codeDialogText } from '../i18n/code-dialog.js';
import { reportCodeText } from '../i18n/report-code.js';
import { hasNumbers } from '../services/analysis-code.js';
import { triggerChartDownload } from '../services/chart-export.js';
import { codeToCheck, withData } from '../services/code-check.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  record: { type: Object, default: null },
  name: { type: String, default: '' }, // of the analysis
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['close']);
const T = computed(() => codeDialogText(props.locale));
const element = ref(null);
const code = shallowRef(null);
const preparing = ref(false); // the data, while the dialog is open already
const saveWhenReady = ref(false);
let opening = 0; // counts: what an earlier opening began stops
const include = ref(true);
const side = ref('r');
const said = ref({ of: '', key: '' }); // the last copy: of which code, and how it went

const rText = computed(() => (include.value && code.value?.rWithData) || code.value?.r || '');
const panes = computed(() => [{ id: 'js', text: code.value?.js ?? '' }, { id: 'r', text: rText.value }]);
const reasons = computed(() => Object.entries(code.value?.reasons ?? {}));
// The code without the data may still have some values of them.
const holds = computed(() => !(code.value?.rWithData && include.value) && (hasNumbers(code.value?.js) || hasNumbers(code.value?.r)));
const missing = computed(() => reasons.value.reduce((sum, [, count]) => sum + count, 0));

watch([() => props.open, () => props.record?.id], async ([open]) => {
  if (open) {
    opening += 1;
    const mine = opening;
    const stopped = () => mine !== opening;
    // Without the proxies of the screen: they make every value of large data slow.
    const record = toRaw(props.record);
    const made = codeToCheck(record);
    preparing.value = made?.data === 'many';
    saveWhenReady.value = false;
    const first = made?.data === 'few' ? await withData(record, made) : made;
    if (stopped()) return;
    code.value = first;
    include.value = true;
    side.value = 'r';
    said.value = { of: '', key: '' };
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    if (!preparing.value) return;
    // After the dialog is on the screen.
    await new Promise((resolve) => { requestAnimationFrame(() => setTimeout(resolve)); });
    const ready = stopped() ? null : await withData(record, made, { stopped });
    if (!ready) return;
    code.value = ready;
    preparing.value = false;
    if (saveWhenReady.value && ready.file) saveData();
  } else {
    opening += 1;
    code.value = null;
    if (element.value?.open) element.value.close();
  }
});
watch(include, () => { said.value = { of: '', key: '' }; });

async function copy({ id, text }) {
  try { await navigator.clipboard.writeText(text); said.value = { of: id, key: 'copied' }; } catch { said.value = { of: id, key: 'copyFailed' }; }
}
function saveData() {
  if (preparing.value) { saveWhenReady.value = true; return; }
  triggerChartDownload(new Blob(code.value.file.parts, { type: 'application/json' }), code.value.file.filename);
}
</script>

<template>
  <dialog ref="element" class="code-dialog m-auto w-[min(76rem,calc(100vw-2rem))] max-w-none rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="code-dialog-title" @cancel.prevent="emit('close')">
    <div v-if="open" class="code-dialog-body">
      <h2 id="code-dialog-title">{{ T('title', { name }) }}</h2>
      <template v-if="code">
        <p v-if="code.old">{{ T('old') }}</p>
        <p v-else-if="code.r">{{ T('intro') }}</p>
        <div v-if="preparing || code.rWithData || code.file" class="code-dialog-data">
          <label v-if="code.rWithData" class="code-dialog-include"><input v-model="include" type="checkbox"> {{ T('include') }}</label>
          <button type="button" class="ui-button ui-button--secondary code-dialog-save" :aria-busy="preparing" @click="saveData">{{ T(preparing ? 'preparing' : 'saveData') }}</button>
          <span class="ui-help">{{ T(code.rWithData && include ? 'included' : 'fileHelp') }}</span>
        </div>
        <p v-if="holds" class="code-dialog-values" role="note">{{ reportCodeText(locale)('values') }}</p>
        <div class="code-dialog-sides" role="group" :aria-label="T('open')">
          <button v-for="id in ['r', 'js']" :key="id" type="button" class="ui-button" :class="side === id ? 'ui-button--primary' : 'ui-button--secondary'" :aria-pressed="side === id" @click="side = id">{{ T(id) }}</button>
        </div>
        <div class="code-dialog-panes">
          <section v-for="pane in panes" :key="pane.id" :data-code="pane.id" :class="{ 'code-dialog-other': side !== pane.id }" :aria-labelledby="'code-dialog-' + pane.id">
            <header>
              <h3 :id="'code-dialog-' + pane.id">{{ T(pane.id) }}</h3>
              <button v-if="pane.text" type="button" class="ui-button ui-button--secondary" :aria-describedby="'code-dialog-' + pane.id" @click="copy(pane)">{{ T(said.of === pane.id && said.key === 'copied' ? 'copied' : 'copy') }}</button>
            </header>
            <pre v-if="pane.text" tabindex="0" :aria-labelledby="'code-dialog-' + pane.id" translate="no"><code>{{ pane.text }}</code></pre>
            <p v-else>{{ T('noR') }}</p>
          </section>
        </div>
        <p class="sr-only" aria-live="polite">{{ said.key ? T(said.key) : '' }}</p>
        <p v-if="said.key === 'copyFailed'" class="text-danger">{{ T('copyFailed') }}</p>
        <details v-if="missing" class="code-dialog-missing">
          <summary>{{ T('missing', { n: missing }) }}</summary>
          <ul><li v-for="[key, count] in reasons" :key="key" :data-reason="key">{{ T('why.' + key) }} ({{ count }})</li></ul>
        </details>
      </template>
      <p v-else class="code-dialog-none">{{ T('none') }}</p>
      <div class="code-dialog-end"><button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ T('close') }}</button></div>
    </div>
  </dialog>
</template>

<style scoped>
.code-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); }
.code-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
.code-dialog-body { display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; height: min(48rem, 90vh); padding: 24px; }
.code-dialog-body h2 { margin: 0; font-size: 20px; line-height: 1.5; }
.code-dialog-body p { margin: 0; line-height: 1.7; }
.code-dialog-data { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; }
.code-dialog-data .ui-help { flex: 1 1 18rem; }
.code-dialog-include { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; font-weight: 700; cursor: pointer; }
.code-dialog-include input { width: 20px; height: 20px; }
.code-dialog-sides { display: none; gap: 8px; }
.code-dialog-panes { flex: 1 1 auto; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; min-height: 0; }
.code-dialog-panes section { display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 0; }
.code-dialog-panes header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.code-dialog-panes h3 { margin: 0; font-size: 16px; }
.code-dialog-panes pre {
  flex: 1 1 auto; min-height: 0; margin: 0; padding: 12px; overflow: auto; border: 1px solid var(--theme-border); border-radius: 8px;
  background: var(--theme-bg-tertiary); font-family: ui-monospace, Consolas, monospace; font-size: 14px; line-height: 1.6; white-space: pre; user-select: text;
}
.code-dialog-panes pre:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.code-dialog-missing summary { min-height: 32px; cursor: pointer; font-weight: 700; }
.code-dialog-missing ul { margin: 0; padding-left: 20px; line-height: 1.7; }
.code-dialog-none { flex: 1 1 auto; }
.code-dialog-end { display: flex; justify-content: flex-end; }
@media (max-width: 900px) {
  .code-dialog-body { padding: 16px; gap: 8px; }
  .code-dialog-sides { display: flex; }
  .code-dialog-sides button { flex: 1 1 0; }
  .code-dialog-panes { grid-template-columns: minmax(0, 1fr); }
  .code-dialog-panes .code-dialog-other, .code-dialog-panes h3 { display: none; }
  .code-dialog-panes header { justify-content: flex-end; }
}
</style>
