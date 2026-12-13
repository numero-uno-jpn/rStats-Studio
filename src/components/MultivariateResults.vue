<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
  result: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const host = ref(null);
const silhouetteHost = ref(null);
let plotModule = null;
let version = 0;

function labels() {
  const map = {
    en: { observations: 'Observations', variables: 'Variables', height: 'Height', score: 'Component score', loading: 'Variable loading', cluster: 'Cluster', plot: 'Multivariate plot', silhouette: 'Silhouette width', silhouetteSummary: 'Silhouette analysis', silhouetteUnavailable: 'Silhouette analysis is unavailable for this partition.' },
    ja: { observations: '観測値', variables: '変数', height: '結合高さ', score: '主成分スコア', loading: '変数負荷量', cluster: 'クラスター', plot: '多変量解析の図', silhouette: 'シルエット幅', silhouetteSummary: 'シルエット分析', silhouetteUnavailable: 'この分割ではシルエット分析を利用できません。' },
    zh: { observations: '观测值', variables: '变量', height: '聚类高度', score: '主成分得分', loading: '变量载荷', cluster: '聚类', plot: '多变量分析图', silhouette: '轮廓宽度', silhouetteSummary: '轮廓分析', silhouetteUnavailable: '此分组无法进行轮廓分析。' },
    ko: { observations: '관측값', variables: '변수', height: '결합 높이', score: '주성분 점수', loading: '변수 적재량', cluster: '군집', plot: '다변량 분석 그림', silhouette: '실루엣 너비', silhouetteSummary: '실루엣 분석', silhouetteUnavailable: '이 분할에서는 실루엣 분석을 사용할 수 없습니다.' },
    es: { observations: 'Observaciones', variables: 'Variables', height: 'Altura', score: 'Puntuación del componente', loading: 'Carga de la variable', cluster: 'Grupo', plot: 'Gráfico multivariante', silhouette: 'Anchura de silueta', silhouetteSummary: 'Análisis de silueta', silhouetteUnavailable: 'El análisis de silueta no está disponible para esta partición.' },
    de: { observations: 'Beobachtungen', variables: 'Variablen', height: 'Höhe', score: 'Komponentenwert', loading: 'Variablenladung', cluster: 'Cluster', plot: 'Multivariates Diagramm', silhouette: 'Silhouettenbreite', silhouetteSummary: 'Silhouettenanalyse', silhouetteUnavailable: 'Für diese Partition ist keine Silhouettenanalyse verfügbar.' },
    fr: { observations: 'Observations', variables: 'Variables', height: 'Hauteur', score: 'Score de composante', loading: 'Contribution de variable', cluster: 'Groupe', plot: 'Graphique multivarié', silhouette: 'Largeur de silhouette', silhouetteSummary: 'Analyse de silhouette', silhouetteUnavailable: 'L’analyse de silhouette n’est pas disponible pour cette partition.' },
    'pt-BR': { observations: 'Observações', variables: 'Variáveis', height: 'Altura', score: 'Escore do componente', loading: 'Carga da variável', cluster: 'Grupo', plot: 'Gráfico multivariado', silhouette: 'Largura da silhueta', silhouetteSummary: 'Análise de silhueta', silhouetteUnavailable: 'A análise de silhueta não está disponível para esta partição.' },
  };
  return map[props.locale] || map.en;
}

async function render() {
  const current = ++version;
  if (!host.value) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (current !== version || !host.value) return;
    const Plot = plotModule;
    const data = props.result.plotData;
    const width = Math.max(280, host.value.clientWidth || 640);
    let chart;
    if (props.result.kind === 'multivariate-pca') {
      const observations = data.layers.observations;
      const variables = data.layers.variables;
      chart = Plot.plot({
        width,
        height: 430,
        marginLeft: 58,
        marginBottom: 48,
        x: { label: data.meta.xLabel, grid: true },
        y: { label: data.meta.yLabel, grid: true },
        marks: [
          Plot.ruleX([0], { strokeOpacity: 0.35 }),
          Plot.ruleY([0], { strokeOpacity: 0.35 }),
          Plot.dot(observations, { x: 'x', y: 'y', r: 3.2, fill: '#2563eb', fillOpacity: 0.68, title: d => labels().observations + ' ' + d.index }),
          Plot.link(variables, { x1: 0, y1: 0, x2: 'x', y2: 'y', stroke: '#dc6b22', strokeWidth: 1.8 }),
          Plot.text(variables, { x: 'x', y: 'y', text: 'variable', dy: -8, fill: '#b45309', fontSize: 11 }),
        ],
      });
    } else if (props.result.kind === 'multivariate-kmeans') {
      const observations = data.layers.observations.map((row) => ({ ...row, cluster: String(row.cluster) }));
      const centers = data.layers.centers.map((row) => ({ ...row, cluster: String(row.cluster) }));
      chart = Plot.plot({
        width,
        height: 430,
        marginLeft: 58,
        marginBottom: 48,
        color: { legend: true, label: labels().cluster },
        x: { label: data.meta.xLabel, grid: true },
        y: { label: data.meta.yLabel, grid: true },
        marks: [
          Plot.dot(observations, { x: 'x', y: 'y', fill: 'cluster', r: 3.5, fillOpacity: 0.72, title: d => d.label + ' · ' + labels().cluster + ' ' + d.cluster }),
          Plot.dot(centers, { x: 'x', y: 'y', symbol: 'cross', stroke: '#111827', strokeWidth: 2.2, r: 8, title: d => labels().cluster + ' ' + d.cluster + ' center' }),
          Plot.text(centers, { x: 'x', y: 'y', text: d => 'C' + d.cluster, dx: 9, dy: -8, fill: '#111827', fontWeight: 'bold' }),
        ],
      });
    } else {
      chart = Plot.plot({
        width,
        height: Math.max(360, Math.min(640, data.layers.leaves.length * 24 + 100)),
        marginLeft: 52,
        marginBottom: 105,
        x: { label: labels().observations, tickFormat: () => '', tickSize: 0 },
        y: { label: labels().height, grid: true },
        marks: [
          Plot.link(data.layers.segments, { x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2', stroke: '#2563eb', strokeWidth: 1.5 }),
          Plot.text(data.layers.leaves, { x: 'x', y: 'y', text: 'label', rotate: -55, textAnchor: 'end', dy: 8, fontSize: 10 }),
        ],
      });
    }
    if (current !== version || !host.value) {
      chart.remove();
      return;
    }
    host.value.replaceChildren(chart);
    if (['multivariate-cluster', 'multivariate-kmeans'].includes(props.result.kind) && props.result.silhouette && silhouetteHost.value) {
      const silhouette = props.result.silhouette;
      const widths = silhouette.silWidth.map((width, index) => ({
        observation: index + 1,
        width,
        cluster: silhouette.cluster[index],
      }));
      const silhouetteChart = Plot.plot({
        width,
        height: 260,
        marginLeft: 58,
        marginBottom: 48,
        x: { label: labels().observations },
        y: { label: labels().silhouette, domain: [-1, 1], grid: true },
        marks: [
          Plot.ruleY([0], { strokeOpacity: 0.55 }),
          Plot.barY(widths, { x: 'observation', y: 'width', fill: 'cluster', title: d => labels().observations + ' ' + d.observation + ': ' + d.width.toFixed(3) }),
        ],
      });
      silhouetteHost.value.replaceChildren(silhouetteChart);
    } else if (silhouetteHost.value) {
      silhouetteHost.value.replaceChildren();
    }
  } catch (error) {
    if (current === version && host.value) host.value.textContent = error.message;
  }
}

watch(() => [props.result, props.locale], render, { flush: 'post' });
onMounted(render);
onBeforeUnmount(() => {
  version += 1;
  host.value?.replaceChildren();
});
</script>

<template>
  <section class="multivariate-plot-panel"  :aria-label="labels().plot">
    <div ref="host" class="multivariate-plot"></div>
    <div v-if="['multivariate-cluster', 'multivariate-kmeans'].includes(result.kind) && result.silhouette" class="multivariate-silhouette-panel">
      <h3>{{ labels().silhouetteSummary }}</h3>
      <p>{{ labels().silhouette }} · {{ result.silhouette.avgWidth.toLocaleString(locale, { maximumFractionDigits: 4 }) }}</p>
      <div ref="silhouetteHost" class="multivariate-plot multivariate-silhouette-plot"></div>
    </div>
    <p v-else-if="['multivariate-cluster', 'multivariate-kmeans'].includes(result.kind)" class="field-hint">{{ labels().silhouetteUnavailable }}</p>
    <table v-if="['multivariate-cluster', 'multivariate-kmeans'].includes(result.kind)" class="distribution-fit-table multivariate-cluster-table">
      <thead><tr><th>{{ labels().observations }}</th><th>{{ labels().cluster }}</th></tr></thead>
      <tbody>
        <tr v-for="(cluster, index) in result.clusterLabels" :key="index">
          <td>{{ result.partition.names?.[index] || index + 1 }}</td>
          <td>{{ cluster }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
