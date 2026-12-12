<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  plotData: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const root = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));

const panels = [
  { id: 'residualsFitted', title: 'diagnosticResidualsFitted', x: 'fitted', y: 'residual' },
  { id: 'qq', title: 'diagnosticQQ', x: 'theoreticalQuantile', y: 'standardizedResidual' },
  { id: 'scaleLocation', title: 'diagnosticScaleLocation', x: 'fitted', y: 'sqrtAbsStandardizedResidual' },
  { id: 'leverage', title: 'diagnosticLeverage', x: 'leverage', y: 'standardizedResidual' },
];

async function render() {
  const version = ++renderVersion;
  if (!root.value) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !root.value) return;
    const Plot = plotModule;
    const layers = props.plotData.layers;
    const width = Math.max(240, Math.floor(root.value.clientWidth / 2) - 18);
    for (const panel of panels) {
      const host = root.value.querySelector('[data-panel="' + panel.id + '"]');
      if (!host) continue;
      let marks = [];
      if (panel.id === 'residualsFitted') {
        marks = [Plot.ruleY([0]), Plot.dot(layers.residualsFitted, { x: 'x', y: 'y', title: (d) => 'Row ' + (d.index + 1) }), Plot.line(layers.residualsFittedSmooth, { x: 'x', y: 'y' })];
      } else if (panel.id === 'qq') {
        marks = [Plot.dot(layers.qq, { x: 'x', y: 'y', title: (d) => 'Row ' + (d.index + 1) })];
      } else if (panel.id === 'scaleLocation') {
        marks = [Plot.dot(layers.scaleLocation, { x: 'x', y: 'y', title: (d) => 'Row ' + (d.index + 1) }), Plot.line(layers.scaleLocationSmooth, { x: 'x', y: 'y' })];
      } else {
        marks = [
          Plot.line(layers.cookContours, { x: 'x', y: 'y', z: (d) => String(d.level) + ':' + d.side, strokeOpacity: 0.35, strokeDasharray: '3,3' }),
          Plot.ruleY([0]),
          Plot.dot(layers.leverage, { x: 'x', y: 'y', title: (d) => 'Row ' + (d.index + 1) }),
          Plot.line(layers.leverageSmooth, { x: 'x', y: 'y' }),
        ];
      }
      const svg = Plot.plot({
        width, height: 250, marginLeft: 48, marginBottom: 42, grid: true,
        x: { label: t.value(panel.x) }, y: { label: t.value(panel.y) },
        marks,
      });
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', t.value(panel.title));
      host.replaceChildren(svg);
    }
  } catch (error) {
    if (version === renderVersion && root.value) {
      root.value.querySelectorAll('[data-panel]').forEach((host) => {
        host.textContent = error.message || String(error);
      });
    }
  }
}
function handleResize() { render(); }
onMounted(() => { render(); window.addEventListener('resize', handleResize); });
watch(() => [props.plotData, props.locale], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="analysis-diagnostics" aria-labelledby="diagnostics-title">
    <div class="diagnostics-heading"><h3 id="diagnostics-title">{{ t('diagnosticsTitle') }}</h3><p>{{ t('diagnosticsHint') }}</p></div>
    <div ref="root" class="diagnostics-grid">
      <article v-for="panel in panels" :key="panel.id" class="diagnostic-panel">
        <h4>{{ t(panel.title) }}</h4>
        <div :data-panel="panel.id" class="diagnostic-plot" :aria-label="t(panel.title)"></div>
      </article>
    </div>
  </section>
</template>
