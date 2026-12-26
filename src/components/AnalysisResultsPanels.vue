<script setup>
import ManovaResults from './ManovaResults.vue';
import LdaResults from './LdaResults.vue';
import CorrespondenceAnalysisResults from './CorrespondenceAnalysisResults.vue';
import MdsResults from './MdsResults.vue';
import MultivariateResults from './MultivariateResults.vue';
import LinearRegressionResults from './LinearRegressionResults.vue';
import EmmResults from './EmmResults.vue';
import OrdinalRegressionResults from './OrdinalRegressionResults.vue';
import StationarityResults from './StationarityResults.vue';
import DecompositionResults from './DecompositionResults.vue';
import SpectrumResults from './SpectrumResults.vue';
import ForecastComparisonResults from './ForecastComparisonResults.vue';
import TsCvResults from './TsCvResults.vue';
import EtsResults from './EtsResults.vue';
import ArimaResults from './ArimaResults.vue';
import MetaCumulativeResults from './MetaCumulativeResults.vue';
import MetaInfluenceResults from './MetaInfluenceResults.vue';
import PublicationBiasResults from './PublicationBiasResults.vue';
import MetaSubgroupResults from './MetaSubgroupResults.vue';
import MetaRegressionResults from './MetaRegressionResults.vue';
import NetworkMetaResults from './NetworkMetaResults.vue';
import MetaAnalysisResults from './MetaAnalysisResults.vue';
import LabbePlotResults from './LabbePlotResults.vue';
import QualityControlResults from './QualityControlResults.vue';
import BlandAltmanResults from './BlandAltmanResults.vue';
import GlmResults from './GlmResults.vue';
import ContingencyResults from './ContingencyResults.vue';
import CoxphZphDiagnostics from './CoxphZphDiagnostics.vue';
import SurvivalPlot from './SurvivalPlot.vue';
import AnalysisDiagnostics from './AnalysisDiagnostics.vue';
import { completeRowNumbers, fittedRowNumbers, inputRowNumbers } from '../analyses/row-numbers.js';
import SurvivalComparison from './SurvivalComparison.vue';

import { computed, provide } from 'vue';
import { formatPValue } from '../services/statistical-format.js';
import { dataNoteTexts } from '../services/data-notes.js';
import { columnLevels, columnNames, columnPositions, hasShortNames, shortNames, usedColumns, withColumnNames } from '../services/result-names.js';
import { directText } from '../i18n/direct-entry.js';
import { analysisFigures, analysisTables } from '../analyses/registry.js';
import { resultTableText } from '../i18n/result-tables.js';
import ResultFigures from './ResultFigures.vue';
import ResultTable from './ResultTable.vue';

// Results area moved unchanged from App.vue. Props keep the names the template used there.
const props = defineProps({
  analysisResult: { required: true },
  applyStationarityToArima: { required: true },
  dataset: { required: true },
  formatDate: { required: true },
  formatNumber: { required: true },
  locale: { required: true },
  notebookCopy: { required: true },
  percentageWidth: { required: true },
  regressionCoefficientRows: { required: true },
  // The translator of the result language (result text) and of the UI (provenance, input snapshot).
  t: { required: true },
  uiT: { type: Function, default: null },
  uiLocale: { type: String, default: '' },
});
const ui = (key) => (props.uiT ?? props.t)(key);
// "Score 2, Severity 1": how many values each variable's missing codes turned into missing.
const userMissingSummary = computed(() => {
  const counts = props.analysisResult?.dataDefinitions?.userMissingCounts || {};
  const variables = props.analysisResult?.inputSnapshot?.dataset?.variables || props.dataset.variables;
  return Object.entries(counts).filter(([, count]) => count > 0)
    .map(([id, count]) => (variables.find((variable) => variable.id === id)?.name || id) + ' ' + count).join(', ');
});
const outputText = computed(() => props.analysisResult.result?.formattedByLocale?.[props.locale] ?? props.analysisResult.result?.formatted ?? '');
// Only a text saved before the names of the columns were in it needs to say what v1, v2, … stand for.
const names = computed(() => {
  const written = new Set(outputText.value.match(/(?<![\p{L}\p{N}_.])v\d+(?![\p{L}\p{N}_.])/gu) ?? []);
  return shortNames(props.analysisResult, outputText.value).filter(({ short }) => !/^v\d+$/.test(short) || written.has(short));
});
// The result with the names of the columns, for the parts that show what rStats.js named.
const shown = computed(() => {
  const { analysisResult: record } = props;
  if (!record.result || !hasShortNames(record.section, record.result)) return record.result;
  const [columns, rows] = [columnPositions(record, outputText.value), record.inputSnapshot?.dataset?.rows ?? []];
  return withColumnNames(record.result, columnNames(columns, rows), { levels: columnLevels(columns, rows) });
});
// The test of the survival curves, for the figure.
function survivalTest({ comparison, rho }) {
  if (!Number.isFinite(comparison?.pValue)) return null;
  return { name: props.t(rho === 0 ? 'survivalLogRank' : rho === 1 ? 'survivalPetoPeto' : 'survivalGRho'), p: formatPValue(comparison.pValue, props.locale) };
}

// The result as tables for an article (registry.js, `tables`); the output of rStats.js is then folded below them.
const tables = computed(() => analysisTables(props.analysisResult, props.locale, props.dataset.variables));
// The tables of a generated analysis say only what was added to its model: the rest is in the output.
const complete = computed(() => tables.value.length > 0 && props.analysisResult.result.kind !== 'generated');
// The same figures while only how they are shown changes (the record's `figure`): nothing is computed again.
let made = null;
const figures = computed(() => {
  const { analysisResult: record, locale } = props;
  const from = [record.id, record.result, record.options, record.inputSnapshot, locale];
  if (!made || from.some((value, index) => value !== made.from[index])) made = { from, figures: analysisFigures(record, locale) };
  return made.figures;
});
// For the figures with a drawing of their own (ResultFigure.vue).
provide('figureRecord', computed(() => props.analysisResult));
provide('figureLanguage', computed(() => props.uiLocale || props.locale));
</script>

<template>
    <p v-for="note in dataNoteTexts(analysisResult.result, locale)" :key="note" class="result-note" role="note">{{ note }}</p>
    <!-- The plot and its limits are the result; the tests below only accompany them. -->
    <BlandAltmanResults v-if="analysisResult.result.kind==='bland-altman'" :fit="analysisResult.result.values" :plot-data="analysisResult.result.plotData" :row-numbers="completeRowNumbers(analysisResult, [analysisResult.options?.blandAltmanXVariable, analysisResult.options?.blandAltmanYVariable], analysisResult.result.plotData.layers.points.length, dataset)" :locale="locale" />
    <ResultTable v-for="table in tables" :key="analysisResult.id + table.id" :table="table" :locale="locale" :ui-locale="uiLocale || locale" :file-name="'rstats-studio-' + analysisResult.section" />
    <ResultFigures v-if="figures.length" :record="analysisResult" :figures="figures" :variables="dataset.variables" :rows="dataset.rows" :locale="locale" :ui-locale="uiLocale || locale" />
    <component :is="complete ? 'details' : 'div'" class="rstats-output">
      <summary v-if="complete">{{ resultTableText(uiLocale || locale)('output') }}</summary>
      <p v-if="names.length" class="result-short-names"><span v-for="item in names" :key="item.short"><code>{{ item.short }}</code> = {{ item.name }}</span></p>
      <pre class="rstats-formatted-output">{{ outputText }}</pre>
    </component>
    <ManovaResults v-if="analysisResult.result.kind==='multivariate-manova'" :result="shown" :locale="locale" />
    <LdaResults v-if="analysisResult.result.kind==='multivariate-lda'" :result="shown" :locale="locale" />
    <CorrespondenceAnalysisResults v-if="analysisResult.result.kind==='multivariate-ca'" :result="analysisResult.result" :locale="locale" />
    <MdsResults v-if="analysisResult.result.kind==='multivariate-mds'" :result="analysisResult.result" :locale="locale" />
    <MultivariateResults v-if="['multivariate-pca','multivariate-cluster','multivariate-kmeans'].includes(analysisResult.result.kind)" :result="analysisResult.result" :locale="locale" />
    <section v-if="!tables.length && analysisResult.result.kind==='regression'" class="distribution-fit-panel regression-results-panel">
      <h3>{{ t('regression') }}</h3>
      <p>{{ t('n') }} = {{ analysisResult.result.values.nObs }} · {{ t('dfResidual') }} = {{ analysisResult.result.values.dfResidual }}</p>
      <table class="distribution-fit-table regression-coefficients-table">
        <thead><tr><th>{{ t('coefficient') }}</th><th>{{ t('estimate') }}</th><th>{{ t('stdError') }}</th><th>{{ t('ciLowerLimit') }} ({{ formatNumber(analysisResult.result.confidenceLevel * 100) }}%)</th><th>{{ t('ciUpperLimit') }} ({{ formatNumber(analysisResult.result.confidenceLevel * 100) }}%)</th><th>{{ t('tValue') }}</th><th>{{ t('pValue') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in regressionCoefficientRows(analysisResult.result.values, analysisResult.result.confidenceInterval, dataset.variables)" :key="row.term">
            <th scope="row">{{ row.name }}</th>
            <td>{{ row.aliased ? t('notEstimable') : formatNumber(row.estimate) }}</td>
            <td>{{ row.aliased ? '—' : formatNumber(row.stdError) }}</td>
            <td>{{ row.aliased ? '—' : formatNumber(row.lowerCI) }}</td>
            <td>{{ row.aliased ? '—' : formatNumber(row.upperCI) }}</td>
            <td>{{ row.aliased ? '—' : formatNumber(row.tValue) }}</td>
            <td>{{ row.aliased ? '—' : formatPValue(row.pValue, locale) }}</td>
          </tr>
        </tbody>
      </table>
      <table class="distribution-fit-table regression-fit-statistics">
        <tbody>
          <tr><th scope="row">{{ t('residualStandardError') }}</th><td>{{ formatNumber(analysisResult.result.values.sigma) }}</td></tr>
          <tr><th scope="row">{{ t('rSquared') }}</th><td>{{ formatNumber(analysisResult.result.values.rSquared) }}</td></tr>
          <tr><th scope="row">{{ t('adjustedRSquared') }}</th><td>{{ formatNumber(analysisResult.result.values.adjRSquared) }}</td></tr>
          <tr v-if="analysisResult.result.values.fStatistic"><th scope="row">{{ t('fStatistic') }}</th><td>{{ formatNumber(analysisResult.result.values.fStatistic.value) }} ({{ analysisResult.result.values.fStatistic.numdf }}, {{ analysisResult.result.values.fStatistic.dendf }}), {{ t('pValue') }} = {{ formatPValue(analysisResult.result.values.fPValue, locale) }}</td></tr>
        </tbody>
      </table>
      <p v-if="analysisResult.result.values.naAction">{{ t('regressionNaAction') }}: {{ analysisResult.result.values.naAction.type }}</p>
      <p v-if="analysisResult.result.values.warnings?.length">{{ analysisResult.result.values.warnings.join(' · ') }}</p>
    </section>
    <LinearRegressionResults v-if="analysisResult.result.kind==='regression'" :result="analysisResult.result" :row-numbers="fittedRowNumbers(analysisResult, analysisResult.result.values, dataset)" :locale="locale" />
     <EmmResults v-if="analysisResult.result.kind==='regression' && analysisResult.result.emm" :result="analysisResult.result.emm" :variables="dataset.variables" :locale="locale" />
    <OrdinalRegressionResults v-if="analysisResult.result.kind==='ordinal-regression'" :result="shown" :locale="locale" />
    <ContingencyResults v-if="!tables.length && analysisResult.result.kind==='contingency'" :result="analysisResult.result" :locale="locale" :t="t" />
    <section v-if="analysisResult.result.kind==='frequencies'" class="distribution-fit-panel frequency-results-panel">
      <h3>{{ t('frequencies') }}</h3>
      <p class="frequency-results-summary">{{ t('validObservations') }}: {{ analysisResult.result.values.n }} · {{ t('missing') }}: {{ analysisResult.result.values.missing }}</p>
      <p v-if="analysisResult.result.proportionTest" class="frequency-results-test">{{ t('frequencyTestResult').replace('{level}', () => analysisResult.result.proportionTest.level).replace('{proportion}', () => formatNumber(analysisResult.result.proportionTest.proportion)) }}</p>
      <table class="distribution-fit-table frequency-results-table">
        <thead><tr><th>{{ t('category') }}</th><th>{{ t('count') }}</th><th>{{ t('percent') }}</th></tr></thead>
        <tbody>
          <tr v-for="item in analysisResult.result.values.rows" :key="String(item.level)">
            <th scope="row">{{ item.level }}</th><td>{{ item.count }}</td><td>{{ formatNumber(item.percent) }}%</td>
          </tr>
        </tbody>
      </table>
    </section>
    <p v-if="analysisResult.result.randomness?.seed !== undefined" class="result-note">
      {{ notebookCopy.randomSeed }}: {{ analysisResult.result.randomness.seed }} ·
      {{ analysisResult.result.randomness.simulationUsed ? notebookCopy.seedUsed : notebookCopy.seedUnused }}
    </p>
    <section v-if="analysisResult.dependencies?.independent" class="analysis-provenance-panel analysis-report-input-panel"><strong>{{ ui('reportInput') }}</strong><p>{{ directText(uiLocale || locale)(analysisResult.result.kind === 'generated' ? 'inputValues' : 'input') }}</p></section>
    <section v-if="analysisResult.inputSnapshot?.dataset" class="analysis-provenance-panel analysis-report-input-panel">
      <strong>{{ ui('reportInput') }}</strong>
      <p>{{ ui('reportDataset') }}: {{ analysisResult.inputSnapshot.dataset.name || '—' }} · {{ ui('reportRows') }}: {{ analysisResult.inputSnapshot.dataset.rows.length }}</p>
      <p>{{ ui('reportVariables') }}: {{ usedColumns(analysisResult, outputText).join(', ') }}</p>
      <template v-if="analysisResult.dataDefinitions">
        <p class="analysis-rows-used">{{ ui('analysisRowsUsed') }}: {{ analysisResult.dataDefinitions.includedRows }} / {{ analysisResult.dataDefinitions.totalRows }}</p>
        <p v-if="analysisResult.dataDefinitions.filterExpression" class="analysis-row-filter">{{ ui('analysisRowFilter') }}: <code>{{ analysisResult.dataDefinitions.filterExpression }}</code></p>
        <p v-if="userMissingSummary" class="analysis-user-missing">{{ ui('analysisUserMissing') }}: {{ userMissingSummary }}</p>
      </template>
    </section>
    <!-- Per-result reproducibility details, folded; the app and engine versions are in Settings > About. -->
    <details v-if="analysisResult.engineVersion" class="analysis-provenance-panel">
      <summary>{{ ui('analysisProvenance') }}</summary>
      <p>{{ ui('analysisDatasetRevision') }}: {{ analysisResult.inputRevision ?? analysisResult.revision }} · {{ ui('analysisTimestamp') }}: {{ formatDate(analysisResult.updatedAt || analysisResult.createdAt) }} · {{ ui('analysisLocale') }}: {{ analysisResult.locale }}</p>
    </details>
    <section v-if="!tables.length && analysisResult.result.kind==='anova'" class="ttest-info-panel">
      <strong>{{ t('anovaSampleInfo') }}</strong>
      <p>{{ t('n') }} = {{ analysisResult.result.sampleInfo.includedRows }} · {{ t('anovaExcludedRows') }} = {{ analysisResult.result.sampleInfo.excludedRows }} · {{ t('anovaGroupCount') }} = {{ analysisResult.result.sampleInfo.groupCount }}</p>
      <p>{{ t('missing') }}: {{ t('dependent') }} {{ analysisResult.result.sampleInfo.missingOutcome }}, {{ t('group') }} {{ analysisResult.result.sampleInfo.missingGroup }} · {{ t('invalid') }}: {{ t('dependent') }} {{ analysisResult.result.sampleInfo.invalidOutcome }}, {{ t('group') }} {{ analysisResult.result.sampleInfo.invalidGroup }}</p>
      <p>{{ t(analysisResult.result.varEqual ? 'anovaClassical' : 'anovaWelch') }} · {{ t('anovaPostHoc') }}: {{ t(analysisResult.result.postHocChoice === 'games-howell' ? 'anovaGamesHowell' : analysisResult.result.postHocChoice === 'tukey' ? 'anovaTukey' : 'none') }}</p>
    </section>
    <section v-if="!tables.length && analysisResult.result.kind==='anova'" class="distribution-fit-panel">
      <h3>{{ t('anovaGroupSummary') }}</h3>
      <table class="distribution-fit-table"><thead><tr><th>{{ t('group') }}</th><th>{{ t('n') }}</th><th>{{ t('mean') }}</th><th>{{ t('sd') }}</th></tr></thead>
        <tbody><tr v-for="item in analysisResult.result.groupSummary" :key="item.group"><th scope="row">{{ item.group }}</th><td>{{ item.n }}</td><td>{{ formatNumber(item.mean) }}</td><td>{{ formatNumber(item.sd) }}</td></tr></tbody>
      </table>
    </section>
    <section v-if="!tables.length && analysisResult.result.nonparametricInfo" class="distribution-fit-panel nonparametric-results-panel">
      <h3>{{ t({ wilcoxon: 'wilcoxonRankSum', 'brunner-munzel': 'brunnerMunzel' }[analysisResult.result.nonparametricInfo.kind] ?? 'kruskalWallis') }}</h3>
      <table class="distribution-fit-table">
        <tbody>
          <tr><th scope="row">{{ t('nonparametricStatistic') }}</th><td>{{ analysisResult.result.values.statisticName }} = {{ formatNumber(analysisResult.result.values.statistic) }}</td></tr>
          <tr v-if="analysisResult.result.values.parameter !== undefined"><th scope="row">{{ t('degreesFreedom') }}</th><td>{{ formatNumber(analysisResult.result.values.parameter) }}</td></tr>
          <tr><th scope="row">{{ t('nonparametricPValue') }}</th><td>{{ formatPValue(analysisResult.result.values.pValue, locale) }}</td></tr>
          <tr v-if="analysisResult.result.values.estimate !== undefined"><th scope="row">{{ t(analysisResult.result.nonparametricInfo.kind==='brunner-munzel' ? 'nonparametricRelativeEffect' : 'nonparametricEstimate') }}</th><td>{{ formatNumber(analysisResult.result.values.estimate) }}</td></tr>
          <tr v-if="analysisResult.result.values.confInt?.length === 2"><th scope="row">{{ t('correlationConfidenceInterval') }} ({{ formatNumber(analysisResult.result.values.confLevel * 100) }}%)</th><td>[{{ formatNumber(analysisResult.result.values.confInt[0]) }}, {{ formatNumber(analysisResult.result.values.confInt[1]) }}]</td></tr>
        </tbody>
      </table>
      <p>{{ t('ttestAlternative') }}: {{ t(analysisResult.result.values.alternative==='less' ? 'ttestLess' : analysisResult.result.values.alternative==='greater' ? 'ttestGreater' : 'ttestTwoSided') }}</p>
      <p v-if="analysisResult.result.values.warnings?.length">{{ analysisResult.result.values.warnings.join(' · ') }}</p>
      <p v-if="analysisResult.result.postHoc?.warnings?.length">{{ analysisResult.result.postHoc.warnings.join(' · ') }}</p>
    </section>
    <section v-if="!tables.length && analysisResult.result.nonparametricInfo" class="ttest-info-panel">
      <strong>{{ t('anovaSampleInfo') }}</strong>
      <p>{{ t('n') }} = {{ analysisResult.result.nonparametricInfo.completeRows }} / {{ analysisResult.result.nonparametricInfo.totalRows }} · {{ t('anovaGroupCount') }} = {{ analysisResult.result.nonparametricInfo.groupCount }}</p>
      <p>{{ t('nonparametricMissingRows') }} = {{ analysisResult.result.nonparametricInfo.missingRows }} · {{ t('nonparametricInvalidRows') }} = {{ analysisResult.result.nonparametricInfo.invalidRows }}</p>
      <p>{{ t({ wilcoxon: 'wilcoxonRankSum', 'brunner-munzel': 'brunnerMunzel' }[analysisResult.result.nonparametricInfo.kind] ?? 'kruskalWallis') }}<span v-if="analysisResult.result.postHoc"> · {{ t('nonparametricPostHoc') }}: {{ t(analysisResult.result.postHoc.method==='dunn' ? 'nonparametricDunn' : analysisResult.result.postHoc.method==='conover' ? 'nonparametricConover' : 'nonparametricNemenyi') }}</span></p>
    </section>
    <section v-if="!tables.length && analysisResult.result.nonparametricInfo && analysisResult.result.groupSummary?.length" class="distribution-fit-panel">
      <h3>{{ t('anovaGroupSummary') }}</h3>
      <table class="distribution-fit-table"><thead><tr><th>{{ t('group') }}</th><th>{{ t('n') }}</th></tr></thead>
        <tbody><tr v-for="item in analysisResult.result.groupSummary" :key="item.group"><th scope="row">{{ item.group }}</th><td>{{ item.n }}</td></tr></tbody>
      </table>
    </section>
    <section v-if="!tables.length && analysisResult.result.nonparametricInfo && analysisResult.result.pairwise?.length" class="distribution-fit-panel">
      <h3>{{ t('anovaPairwise') }}</h3>
      <table class="distribution-fit-table nonparametric-pairwise-table"><thead><tr><th>{{ t('group') }} 1</th><th>{{ t('group') }} 2</th><th>{{ t('nonparametricStatistic') }}</th><th>{{ t('nonparametricPValue') }}</th></tr></thead>
        <tbody><tr v-for="(pair,index) in analysisResult.result.pairwise" :key="index"><td>{{ pair.group1 }}</td><td>{{ pair.group2 }}</td><td>{{ formatNumber(pair.statistic) }}</td><td>{{ formatPValue(pair.pValue, locale) }}</td></tr></tbody>
      </table>
    </section>
    <section v-if="analysisResult.result.correlationInfo" class="ttest-info-panel">
      <strong>{{ t('correlationSampleInfo') }}</strong>
      <p>{{ t('correlationMethod') }}: {{ t(analysisResult.result.correlationInfo.method==='pearson' ? 'correlationPearson' : analysisResult.result.correlationInfo.method==='spearman' ? 'correlationSpearman' : 'correlationKendall') }} · {{ t('correlationCompletePairs') }}: {{ analysisResult.result.correlationInfo.completePairs }} / {{ analysisResult.result.correlationInfo.totalPairs }}</p>
      <p>{{ t('correlationMissingPairs') }}: {{ analysisResult.result.correlationInfo.missingPairs }} · {{ t('correlationInvalidPairs') }}: {{ analysisResult.result.correlationInfo.invalidPairs }}</p>
    </section>
    <section v-if="analysisResult.result.correlationInfo" class="distribution-fit-panel correlation-results-panel">
      <h3>{{ t('correlationResults') }}</h3>
      <table class="distribution-fit-table">
        <tbody>
          <tr><th scope="row">{{ t('correlationEstimate') }}</th><td>{{ formatNumber(analysisResult.result.values.estimate) }}</td></tr>
          <tr><th scope="row">{{ t('correlationStatistic') }}</th><td>{{ analysisResult.result.values.statisticName }} = {{ formatNumber(analysisResult.result.values.statistic) }}</td></tr>
          <tr><th scope="row">{{ t('correlationPValue') }}</th><td>{{ formatPValue(analysisResult.result.values.pValue, locale) }}</td></tr>
          <tr v-if="analysisResult.result.values.confInt?.length === 2"><th scope="row">{{ t('correlationConfidenceInterval') }} ({{ formatNumber(analysisResult.result.correlationInfo.confLevel * 100) }}%)</th><td>[{{ formatNumber(analysisResult.result.values.confInt[0]) }}, {{ formatNumber(analysisResult.result.values.confInt[1]) }}]</td></tr>
        </tbody>
      </table>
    </section>
    <section v-if="!tables.length && analysisResult.result.kind==='anova' && analysisResult.result.pairwise.length" class="distribution-fit-panel">
      <h3>{{ t('anovaPairwise') }}</h3>
      <table class="distribution-fit-table"><thead><tr><th>{{ t('group') }} 1</th><th>{{ t('group') }} 2</th><th>{{ t('statistic') }}</th><th>{{ t('p') }}</th></tr></thead>
        <tbody><tr v-for="(pair,index) in analysisResult.result.pairwise" :key="index"><td>{{ pair.group1 }}</td><td>{{ pair.group2 }}</td><td>{{ formatNumber(pair.statistic) }}</td><td>{{ formatPValue(pair.pValue, locale) }}</td></tr></tbody>
      </table>
    </section>
    <section v-if="analysisResult.result.kind==='test' && analysisResult.result.testInfo && !tables.length" class="ttest-info-panel">
      <strong>{{ t('ttestSampleInfo') }}</strong>
      <p v-if="analysisResult.result.testInfo.mode==='oneSample'">{{ t('n') }} = {{ analysisResult.result.testInfo.sampleSizes[0] }} · {{ t('missing') }} = {{ analysisResult.result.testInfo.missing }} · {{ t('invalid') }} = {{ analysisResult.result.testInfo.invalid }}</p>
      <p v-else-if="analysisResult.result.testInfo.mode==='independent'">{{ t('ttestGroup1') }} ({{ analysisResult.result.groups[0] }}): n = {{ analysisResult.result.testInfo.sampleSizes[0] }} · {{ t('ttestGroup2') }} ({{ analysisResult.result.groups[1] }}): n = {{ analysisResult.result.testInfo.sampleSizes[1] }} · {{ t('missing') }} = {{ analysisResult.result.testInfo.missing }} · {{ t('invalid') }} = {{ analysisResult.result.testInfo.invalid }} · {{ t('ttestMissingGroupRows') }} = {{ analysisResult.result.testInfo.missingGroupRows }}</p>
      <p v-else>{{ t('ttestCompletePairs') }} = {{ analysisResult.result.testInfo.sampleSizes[0] }} · {{ t('ttestMissingPairs') }} = {{ analysisResult.result.testInfo.missingPairs }} · {{ t('ttestInvalidPairs') }} = {{ analysisResult.result.testInfo.invalidPairs }}</p>
    </section>
    <section v-if="analysisResult.result.kind==='descriptives' && analysisResult.result.values" class="missingness-panel">
      <h3>{{ t('missingnessTitle') }}</h3>
      <div class="missingness-bar" role="img" :aria-label="t('missingnessTitle') + ': ' + t('n') + ' ' + analysisResult.result.values.n + ', ' + t('missing') + ' ' + analysisResult.result.values.missing + ', ' + t('invalid') + ' ' + analysisResult.result.values.invalid">
        <span class="missingness-valid" :style="{ width: percentageWidth(analysisResult.result.values.n, analysisResult.result.values.n + analysisResult.result.values.missing + analysisResult.result.values.invalid) }"></span>
        <span class="missingness-missing" :style="{ width: percentageWidth(analysisResult.result.values.missing, analysisResult.result.values.n + analysisResult.result.values.missing + analysisResult.result.values.invalid) }"></span>
        <span class="missingness-invalid" :style="{ width: percentageWidth(analysisResult.result.values.invalid, analysisResult.result.values.n + analysisResult.result.values.missing + analysisResult.result.values.invalid) }"></span>
      </div>
      <div class="missingness-legend">
        <span><i class="missingness-valid"></i>{{ t('validObservations') }}: {{ analysisResult.result.values.n }}</span>
        <span><i class="missingness-missing"></i>{{ t('missing') }}: {{ analysisResult.result.values.missing }}</span>
        <span><i class="missingness-invalid"></i>{{ t('invalid') }}: {{ analysisResult.result.values.invalid }}</span>
      </div>
    </section>
    <div v-if="analysisResult.result.kind==='descriptives' && analysisResult.result.normality" class="worksheet-normality">
      <strong>{{ t('normalitySuiteTitle') }}</strong>
      <p>{{ t('n') }} = {{ analysisResult.result.normality.n }} · {{ t('missing') }} = {{ analysisResult.result.normality.missing }} · {{ t('invalid') }} = {{ analysisResult.result.normality.invalid }}</p>
      <div class="normality-test-grid">
        <div v-for="item in analysisResult.result.normality.tests" :key="item.id">
          <span>{{ t(item.labelKey) }}</span>
          <span v-if="item.available">{{ item.result.statisticName }} = {{ formatNumber(item.result.statistic) }} · {{ t('p') }} = {{ formatPValue(item.result.pValue, locale) }}<small v-if="item.result.warnings?.length">{{ t('normalityApproximationWarning') }}</small></span>
          <span v-else>{{ t(item.reason === 'constant' ? 'normalityConstant' : 'normalityTestSampleSize') }}</span>
        </div>
      </div>
      <p>{{ t('normalitySuiteHint') }}</p>
    </div>
    <section v-if="analysisResult.result.kind==='descriptives' && analysisResult.result.outlierTest" class="outlier-test-panel">
      <h3>{{ t('grubbsTitle') }}</h3>
      <p>{{ t('n') }} = {{ analysisResult.result.outlierTest.n }} · {{ t('missing') }} = {{ analysisResult.result.outlierTest.missing }} · {{ t('invalid') }} = {{ analysisResult.result.outlierTest.invalid }}</p>
      <template v-if="analysisResult.result.outlierTest.available">
        <p>{{ t('grubbsCandidate') }}: <strong>{{ formatNumber(analysisResult.result.outlierTest.testedValue) }}</strong></p>
        <p>G = {{ formatNumber(analysisResult.result.outlierTest.result.statistic[0]) }} · U = {{ formatNumber(analysisResult.result.outlierTest.result.statistic[1]) }} · {{ t('p') }} = {{ formatPValue(analysisResult.result.outlierTest.result.pValue, locale) }}</p>
      </template>
      <p v-else>{{ t(analysisResult.result.outlierTest.reason === 'constant' ? 'grubbsConstant' : 'grubbsSampleSize') }}</p>
      <p>{{ t('grubbsHint') }}</p>
    </section>
    <StationarityResults v-if="analysisResult.result.kind==='stationarity'" :d="analysisResult.result.d" :D="analysisResult.result.D" :frequency="analysisResult.result.frequency" :observed="analysisResult.result.observed" :missing="analysisResult.result.missing" :tests="analysisResult.result.tests" :order-name="analysisResult.result.orderName" :on-apply="applyStationarityToArima" :locale="locale" />
    <DecompositionResults v-if="analysisResult.result.kind==='decomposition'" :series="analysisResult.result.series" :result="analysisResult.result.values" :method="analysisResult.result.method" :frequency="analysisResult.result.frequency" :order-name="analysisResult.result.orderName" :locale="locale" />
    <SpectrumResults v-if="analysisResult.result.kind==='spectral-analysis'" :result="analysisResult.result" :locale="locale" />
    <ForecastComparisonResults v-if="analysisResult.result.kind==='forecast-comparison'" :result="analysisResult.result" :locale="locale" />
    <TsCvResults v-if="analysisResult.result.kind==='tscv'" :accuracy="analysisResult.result.accuracyByHorizon" :errors="analysisResult.result.errors" :initial-window="analysisResult.result.initialWindow" :horizon="analysisResult.result.horizon" :model="analysisResult.result.model" :family="analysisResult.result.family" :mode="analysisResult.result.arimaMode" :order-name="analysisResult.result.orderName" :locale="locale" />
    <EtsResults v-if="analysisResult.result.kind==='ets'" :fit="analysisResult.result.values" :forecast="analysisResult.result.forecast" :plot-data="analysisResult.result.plotData" :diagnostics="analysisResult.result.diagnostics" :value-name="analysisResult.result.valueName" :order-name="analysisResult.result.orderName" :locale="locale" />
    <ArimaResults v-if="analysisResult.result.kind==='arima'" :fit="analysisResult.result.values" :forecast="analysisResult.result.forecast" :plot-data="analysisResult.result.plotData" :diagnostics="analysisResult.result.diagnostics" :value-name="analysisResult.result.valueName" :order-name="analysisResult.result.orderName" :locale="locale" />
    <MetaCumulativeResults v-if="analysisResult.result.kind==='meta-cumulative'" :overall="analysisResult.result.values" :cumulative="analysisResult.result.cumulative" :study-labels="analysisResult.result.studyLabels" :pooled="analysisResult.result.pooled" :exponentiate="analysisResult.result.exponentiate" :order-name="analysisResult.result.orderName" :locale="locale" />
    <MetaInfluenceResults v-if="analysisResult.result.kind==='meta-influence'" :overall="analysisResult.result.values" :influence="analysisResult.result.influence" :baujat-plot-data="analysisResult.result.baujatPlotData" :study-labels="analysisResult.result.studyLabels" :pooled="analysisResult.result.pooled" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
    <PublicationBiasResults v-if="analysisResult.result.kind==='publication-bias'"  :test="analysisResult.result.values" :trimfill="analysisResult.result.trimfill" :filled-side="analysisResult.result.filledSide" :method="analysisResult.result.method" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
    <MetaSubgroupResults v-if="analysisResult.result.kind==='meta-subgroup'" :fit="analysisResult.result.values" :subgroup-name="analysisResult.result.subgroupName" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
    <MetaRegressionResults v-if="analysisResult.result.kind==='meta-regression'" :fit="analysisResult.result.values" :moderator-name="analysisResult.result.moderatorName" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
    <NetworkMetaResults v-if="analysisResult.result.kind==='network-meta'" :fit="analysisResult.result.values" :graph-data="analysisResult.result.graphData" :ranking="analysisResult.result.ranking" :split="analysisResult.result.split" :league="analysisResult.result.league" :small-values="analysisResult.result.smallValues" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
    <MetaAnalysisResults v-if="analysisResult.result.kind==='meta'" :fit="analysisResult.result.values" :forest-data="analysisResult.result.forestData" :funnel-data="analysisResult.result.funnelData" :exponentiate="analysisResult.result.exponentiate" :locale="locale" />
    <LabbePlotResults v-if="analysisResult.result.kind==='meta-binary'" :fit="analysisResult.result.values" :plot-data="analysisResult.result.plotData" :locale="locale" />
    <QualityControlResults v-if="analysisResult.result.kind==='quality-control'" :chart-type="analysisResult.result.chartType" :qcc-type="analysisResult.result.qccType" :fit="analysisResult.result.values" :plot-data="analysisResult.result.plotData" :capability="analysisResult.result.capability" :capability-error="analysisResult.result.capabilityError" :locale="locale" />
    <GlmResults v-if="analysisResult.result.kind==='glm'" :row-numbers="fittedRowNumbers(analysisResult, analysisResult.result.fit, dataset)" :with-coefficients="!tables.length" :fit="shown.fit" :summary="shown.values" :confint="shown.confint" :confint-error="shown.confintError" :anova="shown.anova" :anova-error="shown.anovaError" :calibration-data="shown.calibrationData" :calibration-smooth="shown.calibrationSmooth" :locale="locale" />
    <CoxphZphDiagnostics :record="analysisResult" v-if="analysisResult.result.kind==='coxph'" :diagnostics="analysisResult.result.phDiagnostics" :error="analysisResult.result.phDiagnosticError" :locale="locale" />
    <SurvivalPlot :record="analysisResult" :ui-locale="uiLocale || locale" v-else-if="analysisResult.result.kind==='cuminc' && analysisResult.result.plotData" :plot-data="analysisResult.result.plotData" :fit="analysisResult.result.plotFit" :locale="locale" fun="event" title-key="cumincCurve" x-label-key="time" y-label-key="cumulativeIncidence" summary-title-key="cumincCurves" :show-censor-hint="false" :show-risk-table="false" :show-summary-counts="false" :show-summary-table="false" :show-confidence-band="false" />
    <SurvivalPlot :record="analysisResult" :ui-locale="uiLocale || locale" v-else-if="analysisResult.result.kind==='survival' && analysisResult.result.plotData" :plot-data="analysisResult.result.plotData" :table-data="analysisResult.result.tableData" :fit="analysisResult.result.values" :locale="locale" :fun="analysisResult.result.fun" :x-label-key="'time'" :y-label-key="{ surv: 'survivalProbability', event: 'cumulativeIncidence' }[analysisResult.result.fun] ?? ''" :test="survivalTest(analysisResult.result)" :conf-level="analysisResult.result.confLevel" />
    <AnalysisDiagnostics v-else-if="analysisResult.result.kind==='regression' && analysisResult.result.plotData" :plot-data="analysisResult.result.plotData" :row-numbers="inputRowNumbers(analysisResult, dataset)" :locale="locale" />
    <SurvivalPlot :record="analysisResult" :ui-locale="uiLocale || locale" v-if="analysisResult.result.kind==='coxph' && analysisResult.result.adjustedSurvival" :plot-data="analysisResult.result.adjustedSurvival.plotData" :fit="analysisResult.result.adjustedSurvival.fit" :locale="locale" :conf-level="analysisResult.result.adjustedSurvival.confLevel" title-key="coxAdjustedSurvivalCurve" summary-title-key="coxAdjustedSurvivalSummary" summary-label-key="coxProfileName" :show-censor-hint="false" :show-risk-table="false" :show-summary-counts="false" />
    <p v-else-if="analysisResult.result.kind==='coxph' && analysisResult.result.adjustedSurvivalError" class="field-hint cox-adjusted-survival-unavailable">{{ analysisResult.result.adjustedSurvivalError }}</p>
    <div v-if="analysisResult.result.kind==='cuminc'" class="cuminc-result-details">
      <section>
        <h3>{{ t('cumincCurves') }}</h3>
        <div class="table-scroll"><table class="result-table"><thead><tr><th>{{ t('cumincGroup') }}</th><th>{{ t('cumincCause') }}</th><th>{{ t('lastObservedTime') }}</th><th>{{ t('cumulativeIncidence') }}</th><th>{{ t('standardError') }}</th></tr></thead><tbody><tr v-for="row in analysisResult.result.curveSummaries" :key="row.group"><td>{{ row.stratum }}</td><td>{{ row.cause }}</td><td>{{ formatNumber(row.x) }}</td><td>{{ formatNumber(row.y) }}</td><td>{{ formatNumber(row.se) }}</td></tr></tbody></table></div>
      </section>
      <section v-if="analysisResult.result.tests.length">
        <h3>{{ t('grayTests') }}</h3>
        <div class="table-scroll"><table class="result-table"><thead><tr><th>{{ t('cumincCause') }}</th><th>{{ t('chiSquare') }}</th><th>{{ t('degreesFreedom') }}</th><th>{{ t('pValue') }}</th></tr></thead><tbody><tr v-for="test in analysisResult.result.tests" :key="test.cause"><td>{{ test.cause }}</td><td>{{ formatNumber(test.stat) }}</td><td>{{ test.df }}</td><td>{{ formatPValue(test.pValue, locale) }}</td></tr></tbody></table></div>
      </section>
      <section v-if="analysisResult.result.timepoints">
        <h3>{{ t('cumincTimepoints') }}</h3>
        <div class="table-scroll"><table class="result-table"><thead><tr><th>{{ t('curve') }}</th><th v-for="time in analysisResult.result.timepoints.times" :key="time">{{ formatNumber(time) }}</th></tr></thead><tbody><tr v-for="(name, index) in analysisResult.result.timepoints.curveNames" :key="name"><th>{{ name }}</th><td v-for="(estimate, timeIndex) in analysisResult.result.timepoints.est[index]" :key="timeIndex">{{ formatNumber(estimate) }}</td></tr></tbody></table></div>
        <h4>{{ t('cumincVariance') }}</h4>
        <div class="table-scroll"><table class="result-table"><thead><tr><th>{{ t('curve') }}</th><th v-for="time in analysisResult.result.timepoints.times" :key="time">{{ formatNumber(time) }}</th></tr></thead><tbody><tr v-for="(name, index) in analysisResult.result.timepoints.curveNames" :key="name"><th>{{ name }}</th><td v-for="(variance, timeIndex) in analysisResult.result.timepoints.var[index]" :key="timeIndex">{{ formatNumber(variance) }}</td></tr></tbody></table></div>
      </section>
    </div>
    <SurvivalComparison v-if="analysisResult.result.kind==='survival' && analysisResult.result.comparison" :comparison="analysisResult.result.comparison" :trend="analysisResult.result.trend ?? null" :rho="analysisResult.result.rho" :locale="locale" />
    <p v-if="analysisResult.result.kind==='survival' && analysisResult.result.comparisonUnavailable" class="field-hint">{{ analysisResult.result.comparisonUnavailableReason }}</p>
</template>
