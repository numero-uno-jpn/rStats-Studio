<script setup>
import { computed, inject, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import PlotChart from './PlotChart.vue';
import { RISK_PLACES, riskHeight, survivalSpec } from '../charts/survival.js';
import { PALETTE_IDS, paletteColors } from '../charts/palettes.js';
import { chartOptionMessages } from '../i18n/app-copy.js';
import { figureWords } from '../i18n/figure-words.js';

const props = defineProps({
  // The record of the result: the palette and the place of the numbers at risk are kept with it.
  record: { type: Object, default: null },
  plotData: { type: Object, required: true },
  tableData: { type: Object, default: null },
  fit: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  fun: { type: String, default: 'surv' },
  titleKey: { type: String, default: 'survivalCurve' },
  xLabelKey: { type: String, default: '' },
  yLabelKey: { type: String, default: '' },
  summaryTitleKey: { type: String, default: 'survivalSummary' },
  summaryLabelKey: { type: String, default: 'stratum' },
  showCensorHint: { type: Boolean, default: true },
  confLevel: { type: Number, default: null },
  // The test of the groups { name, p (its text) }: it can be shown in the figure.
  test: { type: Object, default: null },
  showRiskTable: { type: Boolean, default: true },
  showSummaryCounts: { type: Boolean, default: true },
  showSummaryTable: { type: Boolean, default: true },
  showConfidenceBand: { type: Boolean, default: true },
});
const t = computed(() => createTranslator(props.locale));
// The curves by the names of their groups: "group=A" of the engine is A, and a curve of a cause names the cause.
const curveNames = computed(() => {
  const names = new Map();
  for (const { group, stratum, cause } of props.plotData.layers.steps) {
    if (names.has(group)) continue;
    const ofCause = `${t.value('cumincCause')} ${cause}`;
    names.set(group, cause === undefined ? plainName(group) : props.record?.options?.cumincGroupVariable ? `${stratum}, ${ofCause}` : ofCause);
  }
  return names;
});
function plainName(name) { return String(name).replace(/^group=/, ''); }
const named = (rows) => (rows ?? []).map((row) => ({ ...row, group: curveNames.value.get(row.group) ?? plainName(row.group) }));
const layers = computed(() => ({ steps: named(props.plotData.layers.steps), censor: named(props.plotData.layers.censor), riskTable: named(props.plotData.layers.riskTable) }));
const groups = computed(() => (props.plotData.meta?.groups ?? [...curveNames.value.keys()]).map((group) => curveNames.value.get(group) ?? plainName(group)));
const riskTimes = computed(() => [...new Set(layers.value.riskTable.map((row) => row.x))]);
const riskRows = computed(() => groups.value.map((group) => ({ group, values: riskTimes.value.map((time) => riskValue(group, time)) })));
const detailedRows = computed(() => Array.isArray(props.tableData?.layers?.rows) ? named(props.tableData.layers.rows) : []);
const hasRestrictedMean = computed(() => Array.isArray(props.fit.rmean) && props.fit.rmean.some(Number.isFinite));
const summaryRows = computed(() => (props.fit.medianRows || []).map((stratum, index) => ({
  stratum: plainName(stratum),
  records: props.fit.records?.[index] ?? '—',
  events: props.fit.events?.[index] ?? '—',
  median: props.fit.median?.[index]?.[0],
  lower: props.fit.median?.[index]?.[1],
  upper: props.fit.median?.[index]?.[2],
  restrictedMean: props.fit.rmean?.[index],
})));
const numberFormat = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }));
function fmt(value) { return Number.isFinite(value) ? numberFormat.value.format(value) : '—'; }

function riskValue(group, time) {
  return layers.value.riskTable.find((row) => row.group === group && row.x === time)?.nRisk ?? '—';
}
function formatTime(value) {
  return new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }).format(value);
}
const saveChoice = inject('saveResultFigure', null);
const palette = ref('theme');
watch(() => props.record?.figure?.palette, (id) => { palette.value = PALETTE_IDS.includes(id) ? id : 'theme'; }, { immediate: true });
const riskPlace = ref('none');
watch(() => props.record?.figure?.risk, (place) => { riskPlace.value = RISK_PLACES.includes(place) ? place : 'none'; }, { immediate: true });
function keepChoice(choice) {
  if (props.record) saveChoice?.(props.record.id, { ...(props.record.figure ?? {}), ...choice });
}
function choosePalette(id) {
  palette.value = id;
  keepChoice({ palette: id });
}
function chooseRiskPlace(place) {
  riskPlace.value = place;
  keepChoice({ risk: place });
}
const showP = ref(false);
watch(() => props.record?.figure?.p, (shown) => { showP.value = shown === true; }, { immediate: true });
function chooseP(shown) {
  showP.value = shown;
  keepChoice({ p: shown });
}
// The column of the groups, before their names in the legend.
const groupColumn = computed(() => {
  const { section, options = {}, inputSnapshot } = props.record ?? {};
  const id = { survival: options.survivalGroupVariable, cuminc: options.cumincGroupVariable }[section];
  const variable = id && inputSnapshot?.dataset?.variables?.find((item) => item.id === id);
  return variable ? variable.label || variable.name : '';
});
const canShowRisk = computed(() => Boolean(props.showRiskTable && props.record && layers.value.riskTable.length));
// The numbers at the times rStats.js gives them for; the curve of log(-log(S)) is drawn over log(time).
const risk = computed(() => {
  if (!canShowRisk.value || riskPlace.value === 'none') return undefined;
  const overLog = props.fun === 'cloglog';
  const rows = layers.value.riskTable.filter(({ x }) => !overLog || x > 0).map(({ group, x, nRisk }) => ({ group, x: overLog ? Math.log(x) : x, nRisk }));
  return { place: riskPlace.value, rows, title: t.value('riskTable'), format: fmt, ...(overLog ? { tickFormat: fmt } : {}) };
});
const chartHeight = computed(() => 360 + (['below', 'above'].includes(risk.value?.place) ? riskHeight(groups.value) : 0));
const paletteTexts = computed(() => chartOptionMessages[props.locale] ?? chartOptionMessages.en);
// Colours along the one-colour gradient are taken far apart; the other palettes in their order.
function rangeOf(colors) {
  const all = paletteColors(palette.value, { series: colors?.series, base: colors?.categorical, background: colors?.background });
  const count = groups.value.length;
  return palette.value === 'gradient' && count > 1 && count < all.length
    ? groups.value.map((_, index) => all[Math.round((index * (all.length - 1)) / (count - 1))])
    : all;
}
const chartSpec = computed(() => {
  const chosen = palette.value;
  const data = {
    steps: layers.value.steps,
    censor: layers.value.censor,
    groups: groups.value,
    showBand: props.showConfidenceBand && props.fun !== 'cumhaz',
    unitDomain: props.fun === 'surv' || props.fun === 'event',
    risk: risk.value,
    legendTitle: groupColumn.value,
    note: showP.value && props.test ? `${props.test.name}: p ${/^[<>]/.test(props.test.p) ? props.test.p.replace(/^([<>])\s*/, '$1 ') : `= ${props.test.p}`}` : '',
    labels: {
      x: props.xLabelKey ? t.value(props.xLabelKey) : props.plotData.meta.xLabel,
      y: props.yLabelKey ? t.value(props.yLabelKey) : props.plotData.meta.yLabel,
      censored: t.value('censored'),
    },
  };
  return (Plot, context) => survivalSpec(Plot, context, { ...data, range: chosen === 'theme' ? undefined : rangeOf(context.colors) });
});
const chartTable = computed(() => ({
  columns: [
    { key: 'group', label: t.value('group') },
    { key: 'x', label: props.xLabelKey ? t.value(props.xLabelKey) : props.plotData.meta.xLabel },
    { key: 'y', label: props.yLabelKey ? t.value(props.yLabelKey) : props.plotData.meta.yLabel },
    { key: 'ymin', label: t.value('ciLowerLimit') },
    { key: 'ymax', label: t.value('ciUpperLimit') },
  ],
  rows: layers.value.steps,
}));
</script>

<template>
  <section class="survival-plot" aria-labelledby="survival-plot-title">
    <div class="survival-plot-heading">
      <h3 id="survival-plot-title">{{ t(titleKey) }}</h3>
      <span v-if="showCensorHint">{{ t('censorMarksHint') }}</span>
      <label v-if="record && groups.length > 1" class="survival-palette"><span>{{ paletteTexts.palette }}</span>
        <select :value="palette" @change="choosePalette($event.target.value)"><option v-for="id in PALETTE_IDS" :key="id" :value="id">{{ paletteTexts[`palette.${id}`] }}</option></select></label>
      <label v-if="canShowRisk" class="survival-palette survival-risk-place"><span>{{ paletteTexts.riskPlace }}</span>
        <select :value="riskPlace" @change="chooseRiskPlace($event.target.value)"><option v-for="place in RISK_PLACES" :key="place" :value="place">{{ paletteTexts[`riskPlace.${place}`] }}</option></select></label>
      <label v-if="record && test" class="survival-palette survival-p"><input type="checkbox" :checked="showP" @change="chooseP($event.target.checked)"><span>{{ figureWords(locale)('showP') }}</span></label>
    </div>
    <PlotChart :spec="chartSpec" :title="t(titleKey)" :table="chartTable" :locale="locale" :height="chartHeight" host-class="survival-plot-host" filename="survival-curve" />
    <section v-if="showSummaryTable" class="survival-summary-section" aria-labelledby="survival-summary-title">
      <h4 id="survival-summary-title">{{ t(summaryTitleKey) }}</h4>
      <div class="survival-summary-table-wrap">
        <table class="survival-summary-table">
          <thead><tr><th scope="col">{{ t(summaryLabelKey) }}</th><th v-if="showSummaryCounts" scope="col">{{ t('records') }}</th><th v-if="showSummaryCounts" scope="col">{{ t('events') }}</th><th scope="col">{{ t('median') }}</th><th scope="col">{{ t('medianLower') }}<span v-if="confLevel !== null"> ({{ fmt(confLevel * 100) }}%)</span></th><th scope="col">{{ t('medianUpper') }}<span v-if="confLevel !== null"> ({{ fmt(confLevel * 100) }}%)</span></th><th v-if="hasRestrictedMean" scope="col">{{ t('restrictedMean') }}</th></tr></thead>
          <tbody>
            <tr v-for="row in summaryRows" :key="row.stratum">
              <th scope="row">{{ row.stratum }}</th><td v-if="showSummaryCounts">{{ row.records }}</td><td v-if="showSummaryCounts">{{ row.events }}</td><td>{{ fmt(row.median) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td><td v-if="hasRestrictedMean">{{ fmt(row.restrictedMean) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul v-if="fit.warnings?.length" class="survival-summary-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warning }}</li></ul>
    </section>
    <section v-if="showRiskTable" class="survival-risk-section" aria-labelledby="survival-risk-title">
      <h4 id="survival-risk-title">{{ t('riskTable') }}</h4>
      <div class="survival-risk-table-wrap">
        <table v-if="detailedRows.length" class="survival-risk-table">
          <thead><tr><th scope="col">{{ t('group') }}</th><th scope="col">{{ t('time') }}</th><th scope="col">{{ t('atRisk') }}</th><th scope="col">{{ t('events') }}</th><th scope="col">{{ t('censored') }}</th><th scope="col">{{ t('survivalProbability') }}</th></tr></thead>
          <tbody>
            <tr v-for="(row, index) in detailedRows" :key="index">
              <th scope="row">{{ row.group }}</th><td>{{ formatTime(row.x) }}</td><td>{{ row.nRisk }}</td><td>{{ row.nEvent }}</td><td>{{ row.nCensor }}</td><td>{{ fmt(row.surv) }}</td>
            </tr>
          </tbody>
        </table>
        <table v-else class="survival-risk-table">
          <thead><tr><th>{{ t('group') }}</th><th v-for="time in riskTimes" :key="time">{{ formatTime(time) }}</th></tr></thead>
          <tbody>
            <tr v-for="row in riskRows" :key="row.group">
              <th scope="row">{{ row.group }}</th>
              <td v-for="(value, index) in row.values" :key="riskTimes[index]">{{ value }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
</template>

<style scoped>
.survival-plot { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.survival-plot-heading { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: .5rem; }
.survival-plot-heading h3, .survival-risk-section h4 { margin: 0; font-size: 1rem; }
.survival-plot-heading span { color: var(--muted, #586579); font-size: .875rem; }
.survival-palette { display: flex; align-items: center; gap: 8px; color: var(--theme-text-primary); font-size: 14px; }
.survival-palette select { width: auto; min-height: 40px; }
@media print { .survival-palette { display: none; } }
.survival-plot :deep(.survival-plot-host) { min-height: 280px; width: 100%; margin-top: .75rem; }
.survival-summary-section, .survival-risk-section { margin-top: 1rem; }
.survival-summary-section h4, .survival-risk-section h4 { margin: 0; font-size: .95rem; }
.survival-summary-table-wrap { overflow-x: auto; margin-top: .5rem; }
.survival-summary-table { border-collapse: collapse; width: 100%; font-size: .875rem; font-variant-numeric: tabular-nums; }
.survival-summary-table th, .survival-summary-table td { border-bottom: 1px solid var(--border, #d8dee8); padding: .45rem .6rem; text-align: right; white-space: nowrap; }
.survival-summary-table th:first-child { text-align: left; }
.survival-summary-warnings { color: var(--muted, #586579); font-size: .875rem; }
.survival-risk-table-wrap { overflow-x: auto; margin-top: .5rem; }
.survival-risk-table { border-collapse: collapse; width: 100%; font-size: .875rem; font-variant-numeric: tabular-nums; }
.survival-risk-table th, .survival-risk-table td { border-bottom: 1px solid var(--border, #d8dee8); padding: .45rem .6rem; text-align: right; white-space: nowrap; }
.survival-risk-table th:first-child { text-align: left; }
</style>
