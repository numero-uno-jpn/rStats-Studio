<script setup>
// Draws the figures of Notebook cards for a report: the cards' results are rendered off screen with
// the same result panels as the app (so the figures are the on-screen ones), in the standard theme's
// colours, and each chart is kept as a standalone SVG. ReportBuilder stores them in the report
// section when a card is added or refreshed, so the report keeps the figures of that moment.
import { nextTick, ref } from 'vue';
import AnalysisResultsPanels from './AnalysisResultsPanels.vue';
import { serializeChartSvg, standaloneChartSvg } from '../services/chart-export.js';

// The props of AnalysisResultsPanels except the result itself.
const props = defineProps({ panelProps: { type: Object, required: true } });

// A figure larger than this is left out of the report (the section says so): reports are saved in
// the browser and in project files.
const MAX_FIGURE_CHARS = 1_000_000;
const WAIT_MS = 10_000;
const records = ref([]);
const root = ref(null);

function chartsSettled() {
  // A figure of a result computes its data first (components/ResultFigures.vue).
  if (root.value?.querySelector('[data-figure-loading="true"]')) return false;
  const hosts = [...(root.value?.querySelectorAll('.plot-chart-host') ?? [])];
  return hosts.every((host) => host.dataset.rendered === 'true' || host.dataset.renderError);
}

async function waitForCharts() {
  const started = Date.now();
  let stableCount = -1;
  // Panels can add charts after their first render (lazy parts), so wait until the count is stable too.
  while (Date.now() - started < WAIT_MS) {
    await new Promise((resolve) => setTimeout(resolve, 150));
    const count = root.value?.querySelectorAll('.plot-chart-host').length ?? 0;
    if (count === stableCount && chartsSettled()) return;
    stableCount = count;
  }
}

// One after another: all are drawn in the same place.
let last = Promise.resolve();
function capture(list) {
  const made = last.then(() => captureNow(list));
  last = made.catch(() => {});
  return made;
}
/** Map of record id → { figures: [{ title, svg }], skipped (too large), failed (not drawn) } for the given Notebook records. */
async function captureNow(list) {
  const out = new Map();
  if (!list?.length) return out;
  records.value = list;
  await nextTick();
  try {
    await waitForCharts();
    for (const element of root.value?.querySelectorAll('[data-record-id]') ?? []) {
      const figures = [];
      let skipped = 0;
      let failed = 0;
      for (const host of element.querySelectorAll('.plot-chart-host')) {
        const svg = host.dataset.rendered === 'true' && host.firstElementChild ? standaloneChartSvg(host.firstElementChild) : null;
        if (!svg) { failed += 1; continue; }
        const source = serializeChartSvg(svg).source;
        if (source.length > MAX_FIGURE_CHARS) { skipped += 1; continue; }
        figures.push({ title: svg.getAttribute('aria-label') || '', svg: source });
      }
      out.set(element.dataset.recordId, { figures, skipped, failed });
    }
  } finally {
    records.value = [];
  }
  return out;
}

defineExpose({ capture });
</script>

<template>
  <div ref="root" class="report-figure-capture" data-theme="standard" aria-hidden="true" inert>
    <div v-for="record in records" :key="record.id" :data-record-id="record.id">
      <AnalysisResultsPanels v-if="record.result" :analysis-result="record" v-bind="props.panelProps" />
    </div>
  </div>
</template>

<style scoped>
.report-figure-capture { position: fixed; left: -20000px; top: 0; width: 900px; pointer-events: none; background: var(--theme-bg-primary); }
</style>
