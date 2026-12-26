<script>
// The last choices, kept for the next figure: the figures of one paper share a size.
const last = { width: '170', customWidth: 120, dpi: 300 };
</script>

<script setup>
// Saves a figure at its printed size: width, height and resolution, with a preview and a caption to start from.
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { chartMenuMessages } from '../i18n/app-copy.js';
import { figureSaveWords } from '../i18n/figure-save.js';
import { getPngExportDimensions, svgBlob, svgToPngBlob, triggerChartDownload } from '../services/chart-export.js';
import { dpiOf, drawnPx, MAX_PRINT_PIXELS, MM_PER_PX, printScale } from '../services/figure-size.js';
import { notify } from '../composables/useNotifications.js';

const props = defineProps({
  // draw(width, height) in px (height: none for the figure's own) → { svg, done }; `done` takes the drawing away.
  draw: { type: Function, required: true },
  caption: { type: String, default: '' },
  filename: { type: String, required: true },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['close']);

const id = useId();
const W = computed(() => figureSaveWords(props.locale));
const copy = computed(() => chartMenuMessages[props.locale] ?? chartMenuMessages.en);
const element = ref(null);
const width = ref(last.width);
const customWidth = ref(last.customWidth);
const height = ref('');
const dpi = ref(last.dpi);
const captionText = ref(props.caption);
const preview = ref('');
const drawn = ref(null);

const widthMm = computed(() => (width.value === 'custom' ? Number(customWidth.value) : Number(width.value)));
const heightMm = computed(() => (height.value === '' || height.value === null ? null : Number(height.value)));
const valid = computed(() => widthMm.value >= 40 && widthMm.value <= 400 && (heightMm.value === null || (heightMm.value >= 30 && heightMm.value <= 400)));

const sizeOf = (svg) => ['width', 'height'].map((name) => Number(svg.getAttribute(name)));
const pngOptions = ([w]) => ({ scale: printScale(w, widthMm.value, dpi.value), maxPixels: MAX_PRINT_PIXELS });
// A legend beside or above the chart is part of the figure: the whole is made to fit the width asked for.
async function withDrawing(use) {
  const { svg, done } = await props.draw(drawnPx(widthMm.value), heightMm.value === null ? null : drawnPx(heightMm.value));
  try { return await use(svg, sizeOf(svg)); } finally { done(); }
}

let version = 0;
async function refresh() {
  const now = ++version;
  if (!valid.value) return;
  try {
    const { blob, size } = await withDrawing(async (svg, size) => ({ size, blob: await svgToPngBlob(svg, { scale: 2 }) }));
    if (now !== version) return;
    if (preview.value) URL.revokeObjectURL(preview.value);
    preview.value = URL.createObjectURL(blob);
    drawn.value = size;
  } catch { if (now === version) notify(copy.value.saveFailed, { tone: 'error' }); }
}
let timer = 0;
watch([widthMm, heightMm], () => { clearTimeout(timer); timer = setTimeout(refresh, 250); });
watch([width, customWidth, dpi], () => Object.assign(last, { width: width.value, customWidth: customWidth.value, dpi: dpi.value }));

const sizeText = computed(() => {
  if (!valid.value) return W.value('range');
  if (!drawn.value) return '';
  const [w, h] = drawn.value;
  const png = getPngExportDimensions(w, h, printScale(w, widthMm.value, dpi.value), MAX_PRINT_PIXELS);
  const number = (value, digits = 0) => new Intl.NumberFormat(props.locale, { maximumFractionDigits: digits }).format(value);
  return W.value('size', {
    width: number(widthMm.value, 1), height: number(widthMm.value * h / w, 1), pixels: `${number(png.width)} × ${number(png.height)}`,
    dpi: number(dpiOf(png.width, widthMm.value)), points: number(8 * widthMm.value / (w * MM_PER_PX), 1),
  });
});

async function save(kind) {
  if (!valid.value) return;
  try {
    const blob = await withDrawing((svg, size) => (kind === 'svg'
      ? svgBlob(svg, { widthMm: widthMm.value })
      : svgToPngBlob(svg, { ...pngOptions(size), widthMm: widthMm.value })));
    triggerChartDownload(blob, `${props.filename}.${kind}`);
  } catch { notify(copy.value.saveFailed, { tone: 'error' }); }
}
async function copyCaption() {
  try { await navigator.clipboard.writeText(captionText.value); notify(W.value('captionCopied'), { tone: 'success' }); } catch { notify(W.value('captionNotCopied'), { tone: 'error' }); }
}

onMounted(() => { element.value?.showModal(); refresh(); });
onBeforeUnmount(() => { version += 1; clearTimeout(timer); if (preview.value) URL.revokeObjectURL(preview.value); });
</script>

<template>
  <dialog ref="element" class="figure-save" :aria-labelledby="id + '-title'" @cancel.prevent="emit('close')">
    <div class="figure-save-body">
      <h2 :id="id + '-title'">{{ W('title') }}</h2>
      <div class="figure-save-settings">
        <label>{{ W('width') }}
          <select v-model="width" data-figure-width><option value="85">{{ W('oneColumn') }}</option><option value="170">{{ W('twoColumns') }}</option><option value="custom">{{ W('custom') }}</option></select></label>
        <label v-if="width === 'custom'">{{ W('widthMm') }} <input v-model="customWidth" type="number" min="40" max="400" step="1" data-figure-custom-width></label>
        <label>{{ W('heightMm') }} <input v-model="height" type="number" min="30" max="400" step="1" :placeholder="W('automatic')" data-figure-height></label>
        <label>{{ W('resolution') }}
          <select v-model.number="dpi" data-figure-dpi><option :value="300">300 dpi</option><option :value="600">600 dpi</option></select></label>
      </div>
      <p class="figure-save-size" :class="{ 'is-problem': !valid }" role="status">{{ sizeText }}</p>
      <div class="figure-save-preview" tabindex="0" role="group" :aria-label="W('preview')">
        <img v-if="preview" :src="preview" :alt="W('preview')" :style="{ width: `${widthMm}mm` }">
      </div>
      <label class="figure-save-caption">{{ W('caption') }} <textarea v-model="captionText" rows="2"></textarea></label>
      <div class="figure-save-actions">
        <button type="button" class="ui-button ui-button--text" data-figure-copy-caption @click="copyCaption">{{ W('copyCaption') }}</button>
        <span></span>
        <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ copy.close }}</button>
        <button type="button" class="ui-button ui-button--secondary" data-figure-save="svg" @click="save('svg')">{{ copy.saveSvg }}</button>
        <button type="button" class="ui-button ui-button--primary" data-figure-save="png" @click="save('png')">{{ copy.savePng }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
/* The height stays the same whatever the figure's size; only the preview scrolls. */
.figure-save { margin: auto; width: min(860px, calc(100vw - 2rem)); height: min(780px, calc(100dvh - 2rem)); padding: 0; overflow: hidden; border: 1px solid var(--theme-border); border-radius: 12px; background: var(--theme-bg-primary); color: var(--theme-text-primary); box-shadow: 0 24px 60px var(--theme-shadow-large); }
.figure-save::backdrop { background: rgb(13 28 47 / 0.45); }
.figure-save-body { box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; height: 100%; padding: 20px; }
.figure-save h2 { margin: 0; font-size: 20px; }
.figure-save-settings { display: flex; flex-wrap: wrap; gap: 10px 20px; }
.figure-save-settings label, .figure-save-caption { display: grid; gap: 4px; font-size: 14px; font-weight: 700; }
.figure-save-settings :is(select, input) { min-height: 44px; font-weight: 400; }
.figure-save-settings input { width: 8rem; }
.figure-save-size { min-height: 1.6em; margin: 0; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
.figure-save-size.is-problem { color: var(--theme-text-primary); font-weight: 700; }
.figure-save-preview { flex: 1 1 0; min-height: 80px; overflow: auto; border: 1px solid var(--theme-border); border-radius: 8px; background: #fff; }
.figure-save-preview:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.figure-save-preview img { display: block; max-width: none; margin: 12px auto; }
.figure-save-caption textarea { box-sizing: border-box; width: 100%; resize: none; padding: 8px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: inherit; font: inherit; font-weight: 400; line-height: 1.6; }
.figure-save-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.figure-save-actions span { flex: 1; }
</style>
