<script setup>
import { computed } from 'vue';
import ResultFigure from './ResultFigure.vue';
import { COLOURS, X_RANGE } from '../charts/figure-look.js';
import { multivariateClusterSpec, multivariateKmeansSpec, multivariatePcaSpec, multivariateSilhouetteSpec } from '../charts/multivariate.js';

const props = defineProps({
  result: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});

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

// PC1 (73.0%): the share of the variance, where the result has the standard deviation of every component.
function componentLabel(name) {
  const sdev = props.result.fit?.sdev ?? props.result.values?.sdev;
  const own = sdev?.[Number(/^PC(\d+)$/.exec(name)?.[1]) - 1];
  if (!Number.isFinite(own)) return name;
  const share = own ** 2 / sdev.reduce((sum, value) => sum + value ** 2, 0);
  return `${name} (${new Intl.NumberFormat(props.locale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(share)})`;
}
const isCluster = computed(() => ['multivariate-cluster', 'multivariate-kmeans'].includes(props.result.kind));
const chartHeight = computed(() => {
  const data = props.result.plotData;
  if (props.result.kind === 'multivariate-cluster') return Math.max(360, Math.min(640, data.layers.leaves.length * 24 + 100));
  return 430;
});
const chartSpec = computed(() => {
  const data = props.result.plotData;
  if (props.result.kind === 'multivariate-pca') {
    const observations = data.layers.observations;
    const variables = data.layers.variables.map((row) => ({ ...row, group: labels().variables }));
    const chartData = { observations, variables, labels: { x: componentLabel(data.meta.xLabel), y: componentLabel(data.meta.yLabel), observations: labels().observations, variables: labels().variables } };
    return (Plot, context) => multivariatePcaSpec(Plot, context, chartData);
  }
  if (props.result.kind === 'multivariate-kmeans') {
    const observations = data.layers.observations.map((row) => ({ ...row, cluster: String(row.cluster), titleLabel: row.label + ' · ' + labels().cluster + ' ' + row.cluster }));
    const centers = data.layers.centers.map((row) => ({ ...row, cluster: String(row.cluster), titleLabel: labels().cluster + ' ' + row.cluster + ' center', mark: 'C' + row.cluster }));
    const chartData = { observations, centers, labels: { x: data.meta.xLabel, y: data.meta.yLabel, cluster: labels().cluster } };
    return (Plot, context) => multivariateKmeansSpec(Plot, context, chartData);
  }
  const chartData = { segments: data.layers.segments, leaves: data.layers.leaves, labels: { observations: labels().observations, height: labels().height } };
  return (Plot, context) => multivariateClusterSpec(Plot, context, chartData);
});
const chartTable = computed(() => {
  const data = props.result.plotData;
  if (props.result.kind === 'multivariate-pca') {
    return {
      columns: [
        { key: 'kind', label: labels().plot },
        { key: 'x', label: data.meta.xLabel },
        { key: 'y', label: data.meta.yLabel },
      ],
      rows: [
        ...data.layers.observations.map((row) => ({ kind: labels().observations + ' ' + row.index, x: row.x, y: row.y })),
        ...data.layers.variables.map((row) => ({ kind: row.variable, x: row.x, y: row.y })),
      ],
    };
  }
  if (props.result.kind === 'multivariate-kmeans') {
    return {
      columns: [
        { key: 'label', label: labels().observations },
        { key: 'cluster', label: labels().cluster },
        { key: 'x', label: data.meta.xLabel },
        { key: 'y', label: data.meta.yLabel },
      ],
      rows: data.layers.observations,
    };
  }
  return {
    columns: [
      { key: 'label', label: labels().observations },
      { key: 'y', label: labels().height },
    ],
    rows: data.layers.leaves,
  };
});
const silhouetteWidths = computed(() => {
  const silhouette = props.result.silhouette;
  if (!silhouette) return [];
  // The names of the table below: a number is the row of the worksheet. Bars need one name each.
  const names = (props.result.partition.names ?? []).map((name) => (name !== '' && Number.isFinite(Number(name)) ? Number(name) : name));
  const own = new Set(names).size === silhouette.silWidth.length;
  return silhouette.silWidth.map((width, index) => ({
    observation: own ? names[index] : index + 1,
    width,
    cluster: silhouette.cluster[index],
    titleLabel: labels().observations + ' ' + (names[index] ?? index + 1) + ': ' + width.toFixed(3),
  }));
});
const silhouetteChartSpec = computed(() => {
  const data = { widths: silhouetteWidths.value, labels: { observations: labels().observations, silhouette: labels().silhouette } };
  return (Plot, context) => multivariateSilhouetteSpec(Plot, context, data);
});
const silhouetteChartTable = computed(() => ({
  columns: [
    { key: 'observation', label: labels().observations },
    { key: 'cluster', label: labels().cluster },
    { key: 'width', label: labels().silhouette },
  ],
  rows: silhouetteWidths.value,
}));
</script>

<template>
  <section class="multivariate-plot-panel"  :aria-label="labels().plot">
    <ResultFigure figure-id="multivariate-plot" shape="standard" :without="{ 'multivariate-pca': [], 'multivariate-kmeans': ['lineWidth'] }[result.kind] ?? [...COLOURS, ...X_RANGE, 'pointSize']" :spec="chartSpec" :title="labels().plot" :table="chartTable" :locale="locale" host-class="multivariate-plot" filename="multivariate-plot" />
    <div v-if="isCluster && result.silhouette" class="multivariate-silhouette-panel">
      <h3>{{ labels().silhouetteSummary }}</h3>
      <p>{{ labels().silhouette }} · {{ result.silhouette.avgWidth.toLocaleString(locale, { maximumFractionDigits: 4 }) }}</p>
      <ResultFigure figure-id="multivariate-silhouette" shape="standard" :without="[...X_RANGE, 'pointSize', 'lineWidth']" :spec="silhouetteChartSpec" :title="labels().silhouetteSummary" :table="silhouetteChartTable" :locale="locale" host-class="multivariate-plot multivariate-silhouette-plot" filename="multivariate-silhouette" />
    </div>
    <p v-else-if="isCluster" class="field-hint">{{ labels().silhouetteUnavailable }}</p>
    <table v-if="result.kind === 'multivariate-kmeans'" class="distribution-fit-table multivariate-cluster-table">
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
