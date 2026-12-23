<script setup>
import { computed } from 'vue';
import PlotChart from './PlotChart.vue';
import { linearRegressionCalibrationSpec, linearRegressionCoefficientsSpec } from '../charts/linear-regression.js';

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
    coefficientsTitle: 'Regression coefficient estimates',
    estimate: 'Coefficient estimate',
    row: 'Row',
    term: 'Term',
    lower: 'Lower CI',
    upper: 'Upper CI',
  },
  ja: {
    title: '観測値と予測値のキャリブレーション図',
    fitted: '予測値',
    observed: '観測値',
    coefficientsTitle: '回帰係数と信頼区間',
    estimate: '回帰係数',
    row: '行',
    term: '項',
    lower: '信頼区間下限',
    upper: '信頼区間上限',
  },
  zh: {
    title: '观测值与拟合值校准图',
    fitted: '拟合值',
    observed: '观测值',
    coefficientsTitle: '回归系数及置信区间',
    estimate: '回归系数',
    row: '行',
    term: '项',
    lower: '置信区间下限',
    upper: '置信区间上限',
  },
  ko: {
    title: '관측값 대 적합값 보정도',
    fitted: '적합값',
    observed: '관측값',
    coefficientsTitle: '회귀계수 및 신뢰구간',
    estimate: '회귀계수',
    row: '행',
    term: '항',
    lower: '신뢰구간 하한',
    upper: '신뢰구간 상한',
  },
  es: {
    title: 'Calibración observado frente a ajustado',
    fitted: 'Valores ajustados',
    observed: 'Valores observados',
    coefficientsTitle: 'Estimaciones de los coeficientes de regresión',
    estimate: 'Estimación del coeficiente',
    row: 'Fila',
    term: 'Término',
    lower: 'IC inferior',
    upper: 'IC superior',
  },
  de: {
    title: 'Kalibrierung: beobachtet gegen angepasst',
    fitted: 'Angepasste Werte',
    observed: 'Beobachtete Werte',
    coefficientsTitle: 'Regressionskoeffizienten und Konfidenzintervalle',
    estimate: 'Koeffizientenschätzung',
    row: 'Zeile',
    term: 'Term',
    lower: 'Untere KI',
    upper: 'Obere KI',
  },
  fr: {
    title: 'Calibration observé vs ajusté',
    fitted: 'Valeurs ajustées',
    observed: 'Valeurs observées',
    coefficientsTitle: 'Estimations des coefficients de régression',
    estimate: 'Estimation du coefficient',
    row: 'Ligne',
    term: 'Terme',
    lower: 'IC inférieur',
    upper: 'IC supérieur',
  },
  'pt-BR': {
    title: 'Calibração observado versus ajustado',
    fitted: 'Valores ajustados',
    observed: 'Valores observados',
    coefficientsTitle: 'Estimativas dos coeficientes de regressão',
    estimate: 'Estimativa do coeficiente',
    row: 'Linha',
    term: 'Termo',
    lower: 'IC inferior',
    upper: 'IC superior',
  },
};

function t(key) {
  return (labels[props.locale] || labels.en)[key];
}

const coefficientRows = computed(() => {
  const rows = props.result.coefficientPlotData?.layers?.coefficients ?? [];
  const nf = new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 });
  return rows.map((row) => ({
    ...row,
    titleLabel: row.term + ': ' + nf.format(row.estimate) + ' (' + nf.format(row.lower) + ', ' + nf.format(row.upper) + ')',
  }));
});
const coefficientHeight = computed(() => Math.max(220, 100 + coefficientRows.value.length * 42));
const coefficientChartSpec = computed(() => {
  const data = { rows: coefficientRows.value, labels: { x: t('estimate') } };
  return (Plot, context) => linearRegressionCoefficientsSpec(Plot, context, data);
});
const coefficientChartTable = computed(() => ({
  columns: [
    { key: 'term', label: t('term') },
    { key: 'estimate', label: t('estimate') },
    { key: 'lower', label: t('lower') },
    { key: 'upper', label: t('upper') },
  ],
  rows: coefficientRows.value,
}));

const calibrationPoints = computed(() => (props.result.calibrationData ?? []).map((point) => ({ ...point, row: props.rowNumbers[point.row - 1] })));
const calibrationChartSpec = computed(() => {
  const data = calibrationPoints.value;
  const values = data.flatMap((point) => [point.x, point.y]);
  const min = Math.min(...values);
  const max = Math.max(...values);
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
  <section v-if="result.coefficientPlotData?.layers?.coefficients?.length" class="linear-regression-coefficients">
    <h3>{{ t('coefficientsTitle') }}</h3>
    <PlotChart :spec="coefficientChartSpec" :title="t('coefficientsTitle')" :table="coefficientChartTable" :locale="locale" :height="coefficientHeight" host-class="glm-plot-host" filename="linear-regression-coefficients" />
  </section>
  <section v-if="result.calibrationData?.length" class="linear-regression-calibration">
    <h3>{{ t('title') }}</h3>
    <PlotChart :spec="calibrationChartSpec" :title="t('title')" :table="calibrationChartTable" :locale="locale" :height="300" host-class="glm-plot-host" filename="linear-regression-calibration" />
  </section>
</template>
