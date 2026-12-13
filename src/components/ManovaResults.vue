<script setup>
const props = defineProps({
  result: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const tests = ['Pillai', 'Wilks', 'Hotelling-Lawley', 'Roy'];
const labels = {
  en: { title: 'MANOVA test statistics', formula: 'Formula', used: 'Observations used', omitted: 'Rows omitted', term: 'Term', warnings: 'Warnings' },
  ja: { title: 'MANOVA検定統計量', formula: '式', used: '解析に使用した観測数', omitted: '除外行数', term: '項', warnings: '警告' },
  zh: { title: 'MANOVA检验统计量', formula: '公式', used: '使用的观测数', omitted: '排除的行', term: '项', warnings: '警告' },
  ko: { title: 'MANOVA 검정 통계량', formula: '공식', used: '분석에 사용된 관측치', omitted: '제외된 행', term: '항', warnings: '경고' },
  es: { title: 'Estadísticos de prueba MANOVA', formula: 'Fórmula', used: 'Observaciones utilizadas', omitted: 'Filas excluidas', term: 'Término', warnings: 'Advertencias' },
  de: { title: 'MANOVA-Teststatistiken', formula: 'Formel', used: 'Verwendete Beobachtungen', omitted: 'Ausgeschlossene Zeilen', term: 'Term', warnings: 'Warnungen' },
  fr: { title: 'Statistiques de test MANOVA', formula: 'Formule', used: 'Observations utilisées', omitted: 'Lignes exclues', term: 'Terme', warnings: 'Avertissements' },
  'pt-BR': { title: 'Estatísticas dos testes MANOVA', formula: 'Fórmula', used: 'Observações utilizadas', omitted: 'Linhas excluídas', term: 'Termo', warnings: 'Avisos' },
};
function t(key) { return (labels[props.locale] || labels.en)[key]; }
function format(value) {
  return Number.isFinite(value) ? new Intl.NumberFormat(props.locale, { maximumFractionDigits: 5 }).format(value) : '—';
}
</script>

<template>
  <section class="manova-results" aria-label="MANOVA results">
    <h3>{{ t('title') }}</h3>
    <dl class="manova-meta">
      <dt>{{ t('formula') }}</dt><dd><code>{{ result.displayFormula }}</code></dd>
      <dt>{{ t('used') }}</dt><dd>{{ result.nObs }} / {{ result.nInput }}</dd>
      <dt>{{ t('omitted') }}</dt><dd>{{ result.omittedRows }}</dd>
    </dl>
    <section v-for="testName in tests" :key="testName" class="manova-test">
      <h4>{{ testName }}</h4>
      <div class="table-scroll">
        <table class="manova-table">
          <thead>
            <tr><th>{{ t('term') }}</th><th v-for="column in result.summary[testName].cols" :key="column">{{ column }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="(rowName, index) in result.summary[testName].rows" :key="rowName">
              <th scope="row">{{ rowName }}</th>
              <td v-for="(value, j) in result.summary[testName].values[index]" :key="j">{{ format(value) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <section v-if="result.summary.warnings?.length" class="manova-warnings" role="status">
      <h4>{{ t('warnings') }}</h4>
      <ul><li v-for="warning in result.summary.warnings" :key="warning">{{ warning }}</li></ul>
    </section>
  </section>
</template>
