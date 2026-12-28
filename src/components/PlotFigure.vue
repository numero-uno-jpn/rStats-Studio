<script setup>
// A plain Observable Plot figure at a fixed size, without PlotChart's "…" menu (save, enlarge, data table): for small
// figures inside other views, such as the data overview's pairs grid. It follows the theme (redrawn when it changes)
// and redraws when its spec changes. PlotChart.vue remains the figure with the menu, sized to its container.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { readChartColors } from '../charts/theme-colors.js';
import { inPageTurn, leavePageTurn } from '../services/page-turns.js';

const props = defineProps({
  // (Plot, { colors, width, height }) → Plot options (marks, scales, margins); width and height are set here.
  spec: { type: Function, required: true },
  // The figure's accessible name.
  title: { type: String, required: true },
  width: { type: Number, default: 150 },
  height: { type: Number, default: 150 },
  fontSize: { type: String, default: '10px' },
});
const host = ref(null);
let Plot = null;
let observer = null;
let version = 0;

async function draw() {
  const current = ++version;
  try { Plot ??= await import('@observablehq/plot'); } catch (error) {
    if (current === version && host.value) host.value.textContent = error?.message || String(error);
    return;
  }
  if (current === version) inPageTurn(drawNow);
}
function drawNow() {
  if (!host.value) return;
  const colors = readChartColors(host.value);
  try {
    const figure = Plot.plot({
      ...props.spec(Plot, { colors, width: props.width, height: props.height }),
      width: props.width, height: props.height,
      style: { color: colors.text, background: 'transparent', fontSize: props.fontSize },
    });
    figure.setAttribute('role', 'img');
    figure.setAttribute('aria-label', props.title);
    host.value.replaceChildren(figure);
  } catch (error) {
    host.value.textContent = error?.message || String(error);
  }
}
onMounted(() => {
  void draw();
  observer = new MutationObserver(() => void draw());
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
});
onBeforeUnmount(() => { version += 1; observer?.disconnect(); leavePageTurn(drawNow); });
watch(() => [props.spec, props.width, props.height, props.fontSize], () => void draw());
</script>

<template>
  <div ref="host" class="plot-figure" :style="{ width: width + 'px', height: height + 'px' }"></div>
</template>
