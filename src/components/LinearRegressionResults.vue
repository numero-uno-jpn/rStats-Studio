<script setup>
import { computed } from 'vue';
import ResultFigure from './ResultFigure.vue';
import { limitsOf } from '../services/limits.js';
import { COLOURS } from '../charts/figure-look.js';
import { linearRegressionCalibrationSpec } from '../charts/linear-regression.js';

const props = defineProps({
  result: { type: Object, required: true },
  // The worksheet's row of each fitted value (analyses/row-numbers.js).
  rowNumbers: { type: Array, required: true },
  locale: { type: String, default: 'en' },
});

const labels = {
  en: {
    title: 'Observed vs fitted calibration',
    fitted: 'Fitted values',
    observed: 'Observed values',
    row: 'Row',
  },
  ja: {
    title: '観測値と予測値のキャリブレーション図',
    fitted: '予測値',
    observed: '観測値',
    row: '行',
  },
  zh: {
    title: '观测值与拟合值校准图',
    fitted: '拟合值',
    observed: '观测值',
    row: '行',
  },
  ko: {
    title: '관측값 대 적합값 보정도',
    fitted: '적합값',
    observed: '관측값',
    row: '행',
  },
  es: {
    title: 'Calibración observado frente a ajustado',
    fitted: 'Valores ajustados',
    observed: 'Valores observados',
    row: 'Fila',
  },
  de: {
    title: 'Kalibrierung: beobachtet gegen angepasst',
    fitted: 'Angepasste Werte',
    observed: 'Beobachtete Werte',
    row: 'Zeile',
  },
  fr: {
    title: 'Calibration observé vs ajusté',
    fitted: 'Valeurs ajustées',
    observed: 'Valeurs observées',
    row: 'Ligne',
  },
  'pt-BR': {
    title: 'Calibração observado versus ajustado',
    fitted: 'Valores ajustados',
    observed: 'Valores observados',
    row: 'Linha',
  },
};

function t(key) {
  return (labels[props.locale] || labels.en)[key];
}

const calibrationPoints = computed(() => (props.result.calibrationData ?? []).map((point) => ({ ...point, row: props.rowNumbers[point.row - 1] })));
const calibrationChartSpec = computed(() => {
  const data = calibrationPoints.value;
  const values = data.flatMap((point) => [point.x, point.y]);
  const [min, max] = limitsOf(values);
  const reference = min < max ? [{ x: min, y: min }, { x: max, y: max }] : [];
  const chartData = {
    points: data,
    smooth: props.result.calibrationSmooth ?? [],
    reference,
    labels: { x: t('fitted'), y: t('observed'), row: t('row') },
  };
  return (Plot, context) => linearRegressionCalibrationSpec(Plot, context, chartData);
});
const calibrationChartTable = computed(() => ({
  columns: [
    { key: 'row', label: t('row') },
    { key: 'x', label: t('fitted') },
    { key: 'y', label: t('observed') },
  ],
  rows: calibrationPoints.value,
}));
</script>

<template>
  <section v-if="result.calibrationData?.length" class="linear-regression-calibration">
    <h3>{{ t('title') }}</h3>
    <ResultFigure figure-id="linear-regression-calibration" shape="square" :without="COLOURS" :spec="calibrationChartSpec" :title="t('title')" :table="calibrationChartTable" :locale="locale" host-class="glm-plot-host" filename="linear-regression-calibration" />
  </section>
</template>
