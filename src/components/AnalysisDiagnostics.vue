<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import PlotChart from './PlotChart.vue';
import { leverageSpec, qqSpec, residualsFittedSpec, scaleLocationSpec } from '../charts/analysis-diagnostics.js';

const props = defineProps({
  plotData: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));

const panels = [
  { id: 'residualsFitted', title: 'diagnosticResidualsFitted', x: 'fitted', y: 'residual', spec: residualsFittedSpec },
  { id: 'qq', title: 'diagnosticQQ', x: 'theoreticalQuantile', y: 'standardizedResidual', spec: qqSpec },
  { id: 'scaleLocation', title: 'diagnosticScaleLocation', x: 'fitted', y: 'sqrtAbsStandardizedResidual', spec: scaleLocationSpec },
  { id: 'leverage', title: 'diagnosticLeverage', x: 'leverage', y: 'standardizedResidual', spec: leverageSpec },
];

const charts = computed(() => panels.map((panel) => {
  const labels = { x: t.value(panel.x), y: t.value(panel.y), row: t.value('row') };
  const points = props.plotData.layers[panel.id];
  const data = panel.id === 'qq'
    ? { points, labels }
    : panel.id === 'leverage'
      ? { points, smooth: props.plotData.layers.leverageSmooth, contours: props.plotData.layers.cookContours, labels }
      : { points, smooth: props.plotData.layers[panel.id + 'Smooth'], labels };
  return {
    id: panel.id,
    titleKey: panel.title,
    title: t.value(panel.title),
    spec: (Plot, context) => panel.spec(Plot, context, data),
    table: {
      columns: [
        { key: 'index', label: labels.row, format: (value) => value + 1 },
        { key: 'x', label: labels.x },
        { key: 'y', label: labels.y },
      ],
      rows: points,
    },
  };
}));
</script>

<template>
  <section class="analysis-diagnostics" aria-labelledby="diagnostics-title">
    <div class="diagnostics-heading"><h3 id="diagnostics-title">{{ t('diagnosticsTitle') }}</h3><p>{{ t('diagnosticsHint') }}</p></div>
    <div class="diagnostics-grid">
      <article v-for="panel in charts" :key="panel.id" class="diagnostic-panel">
        <h4>{{ t(panel.titleKey) }}</h4>
        <div :data-panel="panel.id">
          <PlotChart :spec="panel.spec" :title="panel.title" :table="panel.table" :locale="locale" :height="250" host-class="diagnostic-plot" :filename="'diagnostics-' + panel.id" />
        </div>
      </article>
    </div>
  </section>
</template>
