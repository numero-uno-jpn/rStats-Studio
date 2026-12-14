<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
  result: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const calibrationHost = ref(null);
const coefficientHost = ref(null);
let PlotModule = null;
let version = 0;

const labels = {
  en: {
    title: 'Observed vs fitted calibration',
    fitted: 'Fitted values',
    observed: 'Observed values',
    coefficientsTitle: 'Regression coefficient estimates',
    estimate: 'Coefficient estimate',
  },
  ja: {
    title: '観測値と予測値のキャリブレーション図',
    fitted: '予測値',
    observed: '観測値',
    coefficientsTitle: '回帰係数と信頼区間',
    estimate: '回帰係数',
  },
  zh: {
    title: '观测值与拟合值校准图',
    fitted: '拟合值',
    observed: '观测值',
    coefficientsTitle: '回归系数及置信区间',
    estimate: '回归系数',
  },
  ko: {
    title: '관측값 대 적합값 보정도',
    fitted: '적합값',
    observed: '관측값',
    coefficientsTitle: '회귀계수 및 신뢰구간',
    estimate: '회귀계수',
  },
  es: {
    title: 'Calibración observado frente a ajustado',
    fitted: 'Valores ajustados',
    observed: 'Valores observados',
    coefficientsTitle: 'Estimaciones de los coeficientes de regresión',
    estimate: 'Estimación del coeficiente',
  },
  de: {
    title: 'Kalibrierung: beobachtet gegen angepasst',
    fitted: 'Angepasste Werte',
    observed: 'Beobachtete Werte',
    coefficientsTitle: 'Regressionskoeffizienten und Konfidenzintervalle',
    estimate: 'Koeffizientenschätzung',
  },
  fr: {
    title: 'Calibration observé vs ajusté',
    fitted: 'Valeurs ajustées',
    observed: 'Valeurs observées',
    coefficientsTitle: 'Estimations des coefficients de régression',
    estimate: 'Estimation du coefficient',
  },
  'pt-BR': {
    title: 'Calibração observado versus ajustado',
    fitted: 'Valores ajustados',
    observed: 'Valores observados',
    coefficientsTitle: 'Estimativas dos coeficientes de regressão',
    estimate: 'Estimativa do coeficiente',
  },
};

function t(key) {
  return (labels[props.locale] || labels.en)[key];
}

async function render() {
  const current = ++version;
  if (!calibrationHost.value && !coefficientHost.value) return;

  try {
    if (!PlotModule) PlotModule = await import('@observablehq/plot');
    if (current !== version) return;
    const Plot = PlotModule;

    if (coefficientHost.value && props.result.coefficientPlotData?.layers?.coefficients?.length) {
      const rows = props.result.coefficientPlotData.layers.coefficients;
      const nf = new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 });
      const plot = Plot.plot({
        width: Math.max(320, coefficientHost.value.clientWidth || 680),
        height: Math.max(220, 100 + rows.length * 42),
        marginLeft: 150,
        marginBottom: 52,
        x: { label: t('estimate'), grid: true },
        y: { domain: rows.map((row) => row.term) },
        marks: [
          Plot.ruleX([0], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.65 }),
          Plot.ruleY(rows, { y: 'term', x1: 'lower', x2: 'upper', stroke: 'currentColor', strokeWidth: 2 }),
          Plot.dot(rows, {
            x: 'estimate',
            y: 'term',
            r: 4,
            title: (row) => row.term + ': ' + nf.format(row.estimate)
              + ' (' + nf.format(row.lower) + ', ' + nf.format(row.upper) + ')',
          }),
        ],
      });
      plot.setAttribute('role', 'img');
      plot.setAttribute('aria-label', t('coefficientsTitle'));
      coefficientHost.value.replaceChildren(plot);
      coefficientHost.value.dataset.rendered = 'true';
    }

    if (calibrationHost.value && props.result.calibrationData?.length) {
      const data = props.result.calibrationData;
      const values = data.flatMap((point) => [point.x, point.y]);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const reference = min < max ? [{ x: min, y: min }, { x: max, y: max }] : [];
      const marks = [
        ...(reference.length
          ? [Plot.line(reference, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.65 })]
          : []),
        Plot.dot(data, { x: 'x', y: 'y', r: 3.5, opacity: 0.55, title: (point) => 'Row ' + point.row }),
        ...(props.result.calibrationSmooth?.length
          ? [Plot.line(props.result.calibrationSmooth, { x: 'x', y: 'y', strokeWidth: 2.5 })]
          : []),
      ];
      const plot = Plot.plot({
        width: Math.max(320, calibrationHost.value.clientWidth || 680),
        height: 300,
        marginLeft: 58,
        marginBottom: 48,
        grid: true,
        x: { label: t('fitted') },
        y: { label: t('observed') },
        marks,
      });
      plot.setAttribute('role', 'img');
      plot.setAttribute('aria-label', t('title'));
      calibrationHost.value.replaceChildren(plot);
      calibrationHost.value.dataset.rendered = 'true';
    }
  } catch (error) {
    if (current === version) {
      for (const host of [coefficientHost.value, calibrationHost.value]) {
        if (host) {
          host.dataset.renderError = error.message || String(error);
          host.textContent = error.message || String(error);
        }
      }
    }
  }
}

watch(() => [props.result, props.locale], render, { flush: 'post' });
onMounted(render);
onBeforeUnmount(() => { version += 1; });
</script>

<template>
  <section v-if="result.coefficientPlotData?.layers?.coefficients?.length" class="linear-regression-coefficients">
    <h3>{{ t('coefficientsTitle') }}</h3>
    <div ref="coefficientHost" class="glm-plot-host"></div>
  </section>
  <section v-if="result.calibrationData?.length" class="linear-regression-calibration">
    <h3>{{ t('title') }}</h3>
    <div ref="calibrationHost" class="glm-plot-host"></div>
  </section>
</template>
