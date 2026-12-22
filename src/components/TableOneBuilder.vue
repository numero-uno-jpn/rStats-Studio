<script setup>
// Table 1 in the centre (the view switch's "Table 1"): settings on the right, the table on the left. The model and
// its text come from services/table-one.js and table-one-format.js; every number is calculated by rStats.js.
import { computed, inject, ref, watch } from 'vue';
import { loadRStatsAreas } from '../services/rstats.js';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import {
  BOSCHLOO_MAX_N, CATEGORICAL_TESTS, CONTINUOUS_TESTS, TWO_BY_TWO_TESTS,
  buildTableOne, defaultTableOneSettings, defaultTarget, levelItems, mergeLevelItems,
} from '../services/table-one.js';
import { createTableOneFormatter, tableOneClipboard } from '../services/table-one-format.js';
import { tableOneLabel } from '../i18n/table-one.js';
import { notify } from '../composables/useNotifications.js';
import TableOneWizard from './TableOneWizard.vue';
import ResultLanguageToggle from './ResultLanguageToggle.vue';
import SortableList from './SortableList.vue';
import { moveItem } from '../services/sortable.js';

const props = defineProps({
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const label = computed(() => tableOneLabel(props.locale));
const L = (key, params) => label.value(key, params);
// The table itself (cells, headings, notes, tooltips on its cells, copies) follows the result language (§29).
const resultLanguage = inject('resultLanguage', null);
const resultLocale = computed(() => resultLanguage?.resultLocale.value ?? props.locale);
const resultLabel = computed(() => tableOneLabel(resultLocale.value));
const R = (key, params) => resultLabel.value(key, params);

// rStats.js: the tests, the descriptive statistics and tableOneSmd (causal).
const rs = ref(null);
const loadError = ref('');
loadRStatsAreas(['tests', 'descriptive', 'causal']).then((areas) => { rs.value = areas; }).catch((error) => { loadError.value = error.message || String(error); });

// The data as analyses see them (missing codes and the row filter applied).
const analysis = computed(() => {
  try { return { dataset: buildAnalysisDataset(props.dataset).dataset }; } catch (error) { return { error: error.message || String(error) }; }
});
const data = computed(() => analysis.value.dataset ?? { variables: props.dataset.variables, rows: [] });
const variables = computed(() => data.value.variables.filter((variable) => variable.role !== 'id'));
const variableOf = (id) => data.value.variables.find((variable) => variable.id === id);
const valuesOf = (variable) => data.value.rows.map((row) => row[variable.name]);
const nameOf = (variable) => variable?.label || variable?.name || '';
const isNumeric = (variable) => ['number', 'integer'].includes(variable?.type);

// The settings, remembered in this browser for each dataset (not in the Notebook or the project file).
const STORAGE_KEY = 'rStatsStudioTableOne';
function readStore() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}
function normalize(saved) {
  const base = defaultTableOneSettings();
  return {
    grouping: { ...base.grouping, ...(saved?.grouping || {}) },
    targets: Array.isArray(saved?.targets) ? saved.targets.filter((target) => target?.column) : [],
    continuousColumns: Array.isArray(saved?.continuousColumns) ? saved.continuousColumns : [],
    options: { ...base.options, ...(saved?.options || {}) },
  };
}
const settings = ref(normalize(readStore()[props.dataset.id]));
watch(() => props.dataset.id, (id) => { settings.value = normalize(readStore()[id]); });
watch(settings, (value) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readStore(), [props.dataset.id]: value })); } catch { /* a preference only */ }
}, { deep: true });

// Rows whose variable is gone (deleted or hidden) are left out of the table, not of the settings.
const shownTargets = computed(() => settings.value.targets.filter((target) => variableOf(target.column)));
const usedIds = computed(() => new Set(settings.value.targets.map((target) => target.column)));
const addable = computed(() => variables.value.filter((variable) => !usedIds.value.has(variable.id) && variable.id !== settings.value.grouping.column));
const addChoice = ref('');
function addVariable(id) {
  const variable = variableOf(id);
  if (variable) settings.value.targets.push(defaultTarget(variable, valuesOf(variable)));
  addChoice.value = '';
}
function addAll() {
  for (const variable of addable.value) settings.value.targets.push(defaultTarget(variable, valuesOf(variable)));
}
function removeTarget(index) { settings.value.targets.splice(index, 1); }
function moveTarget(from, to) { settings.value.targets = moveItem(settings.value.targets, from, to); }
function setType(target, type) {
  target.type = type;
  const variable = variableOf(target.column);
  if (type === 'categorical' && !target.levels?.length && variable) target.levels = levelItems(variable, valuesOf(variable));
  target.test = 'auto';
}
function setSummary(target, summary) {
  target.summary = summary;
  target.dispersion = summary === 'median' ? 'iqr' : 'sd';
  target.test = 'auto';
  // The wizard's answer no longer stands for this row.
  delete target.wizard;
}
const openDetails = ref('');

// The wizard works on a copy of the settings; "Apply" brings back the grouping, the rows, and whether p and SMD are shown.
const wizardOpen = ref(false);
function applyWizard(draft) {
  settings.value = { ...settings.value, grouping: draft.grouping, targets: draft.targets, options: { ...settings.value.options, showPValue: draft.options.showPValue, showSMD: draft.options.showSMD } };
  wizardOpen.value = false;
}

// Grouping: its levels kept up to date with the data (new levels at the end, removed ones dropped).
const groupVariable = computed(() => variableOf(settings.value.grouping.column));
const groupItems = computed(() => (groupVariable.value ? mergeLevelItems(settings.value.grouping.levels, groupVariable.value, valuesOf(groupVariable.value)) : []));
function setGrouping(id) {
  const variable = variableOf(id);
  settings.value.grouping = { ...settings.value.grouping, column: id || null, levels: variable ? levelItems(variable, valuesOf(variable)) : [], ordered: variable?.role === 'ordinal' };
  settings.value.targets = settings.value.targets.filter((target) => target.column !== id);
}
function targetItems(target) {
  const variable = variableOf(target.column);
  return variable ? mergeLevelItems(target.levels, variable, valuesOf(variable)) : [];
}
function toggleLevel(owner, items, index) {
  const next = items.map((item) => ({ ...item }));
  next[index].enabled = !next[index].enabled;
  owner.levels = next;
}
function moveLevel(owner, items, from, to) { owner.levels = moveItem(items.map((item) => ({ ...item })), from, to); }
const levelKey = (item) => item.value;
const levelName = (item) => item.value;
const groupingCandidates = computed(() => variables.value.filter((variable) => !isNumeric(variable) || variable.role !== 'continuous'));
const continuousCandidates = computed(() => variables.value.filter((variable) => isNumeric(variable) && variable.role === 'continuous'));
function toggleContinuousColumn(id) {
  const list = settings.value.continuousColumns;
  const at = list.indexOf(id);
  if (at >= 0) list.splice(at, 1); else list.push(id);
}

// The model and its text.
const model = computed(() => {
  if (!rs.value || analysis.value.error || !shownTargets.value.length) return null;
  return buildTableOne(data.value, { ...settings.value, targets: shownTargets.value }, rs.value);
});
const formatter = computed(() => createTableOneFormatter({ locale: resultLocale.value, label: R, options: model.value?.options ?? settings.value.options }));
const matrix = computed(() => (model.value && !model.value.error ? formatter.value.matrix(model.value) : null));
const rowOf = (target) => model.value?.rows?.find((row) => row.column === target.column && (row.kind === 'continuous' || row.kind === 'categorical'));

const testChoices = (target) => (target.type === 'continuous' ? CONTINUOUS_TESTS : CATEGORICAL_TESTS).filter((test) => test !== 'auto' && test !== 'none');
function autoLabel(target) {
  const row = rowOf(target);
  return row?.test ? L('tableOneTestAuto', { name: L('tableOneTest.' + row.test) }) : L('tableOneTestAutoNone');
}
function pTitle(row) {
  if (!row.result) return '';
  const name = R('tableOneTest.' + row.test);
  if (row.result.error) return `${name}\n${R('tableOneTestFailed', { message: row.result.error })}`;
  return [name, ...(row.smallExpected ? [R('tableOneSmallExpectedTitle')] : []), ...(row.result.warnings ?? [])].join('\n');
}
// Rows whose chi-squared test rests on small expected counts: a hint on the screen only (not in copies or the CSV).
const smallExpectedNames = computed(() => (matrix.value?.showP ? model.value.rows.filter((row) => row.smallExpected).map((row) => row.label).join(', ') : ''));
function smdTitle(row) {
  if (!row.smd) return '';
  const pairs = row.smd.pairs.map((pair) => `${formatter.value.columnLabel({ key: pair.a, label: pair.a })} vs ${formatter.value.columnLabel({ key: pair.b, label: pair.b })}: ${formatter.value.number(pair.value, 3)}`);
  return [pairs.length > 1 ? R('tableOneSmdPairs', { count: pairs.length }) : '', ...pairs].filter(Boolean).join('\n');
}
const errorText = computed(() => {
  if (loadError.value) return loadError.value;
  if (analysis.value.error) return L('tableOneRowFilterError', { message: analysis.value.error });
  if (model.value?.error === 'tooManyGroups') return L('tableOneTooManyGroups', { count: model.value.count });
  if (model.value?.error === 'tooManyCells') return L('tableOneTooManyCells', { count: model.value.count });
  return '';
});

async function copy(kind) {
  if (!matrix.value) return;
  try {
    await navigator.clipboard.writeText(tableOneClipboard(matrix.value, kind));
    notify(L('tableOneCopied'), { tone: 'success' });
  } catch { notify(L('tableOneCopyFailed'), { tone: 'error' }); }
}
function downloadCsv() {
  if (!matrix.value) return;
  const escape = (text) => (/[",\r\n]/.test(text) || text !== text.trim() ? '"' + text.replaceAll('"', '""') + '"' : text);
  const lines = [matrix.value.header, ...matrix.value.body, ...matrix.value.notes.map((note) => [note])].map((cells) => cells.map((cell) => escape(String(cell))).join(','));
  const blob = new Blob(['﻿', lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'rstats-studio-table-1.csv';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>

<template>
  <section class="table-one-builder" aria-labelledby="table-one-title">
    <div class="table-one-heading">
      <h2 id="table-one-title">{{ L('tableOneTitle') }}</h2>
      <p>{{ L('tableOneIntro') }}</p>
    </div>
    <div class="table-one-body">
      <div class="table-one-figure">
        <div v-if="rs" class="table-one-actions">
          <button type="button" class="table-one-wizard-open ui-button" :class="shownTargets.length ? 'ui-button--secondary' : 'ui-button--primary'" @click="wizardOpen = true">{{ L('tableOneWizard') }}</button>
        </div>
        <div v-if="matrix" class="table-one-actions">
          <ResultLanguageToggle />
          <button type="button" class="ui-button ui-button--secondary" @click="copy('tsv')">{{ L('tableOneCopyTsv') }}</button>
          <button type="button" class="ui-button ui-button--secondary" @click="copy('markdown')">{{ L('tableOneCopyMarkdown') }}</button>
          <button type="button" class="ui-button ui-button--secondary" @click="copy('html')">{{ L('tableOneCopyHtml') }}</button>
          <button type="button" class="ui-button ui-button--secondary" @click="downloadCsv">{{ L('tableOneDownloadCsv') }}</button>
        </div>
        <p v-if="errorText" class="table-one-error" role="alert">{{ errorText }}</p>
        <p v-else-if="!shownTargets.length" class="table-one-hint">{{ L('tableOneEmpty') }}</p>
        <p v-else-if="!rs" class="table-one-hint" role="status">{{ L('tableOneLoading') }}</p>
        <template v-if="matrix">
          <div class="result-table-wrap">
            <table class="result-table table-one-table">
              <thead><tr><th scope="col"></th><th v-for="(heading, index) in matrix.header.slice(1)" :key="index" scope="col">{{ heading }}</th></tr></thead>
              <tbody>
                <tr v-for="(row, index) in model.rows" :key="index" :class="'table-one-row--' + row.kind">
                  <th scope="row">{{ matrix.body[index][0] }}</th>
                  <td v-for="column in model.columns" :key="column.key">{{ formatter.cellText(row, column) }}</td>
                  <td v-if="matrix.showP" :title="pTitle(row)">{{ formatter.pText(row, model) }}<span v-if="row.smallExpected" class="table-one-small-expected" role="img" :aria-label="R('tableOneSmallExpectedTitle')"> ⚠</span></td>
                  <td v-if="matrix.showSmd" :title="smdTitle(row)">{{ formatter.smdText(row) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="matrix.notes.length" class="table-one-notes"><span v-for="note in matrix.notes" :key="note">{{ note }}</span></p>
          <p v-if="smallExpectedNames" class="table-one-hint table-one-small-expected-note">{{ L('tableOneSmallExpected', { names: smallExpectedNames, test: L('tableOneTest') }) }}</p>
          <p class="table-one-hint">{{ L('tableOneMethodNote') }}</p>
        </template>
      </div>

      <aside class="table-one-settings" :aria-label="L('tableOneTitle')">
        <details class="table-one-section" open>
          <summary>{{ L('tableOneGrouping') }}</summary>
          <label class="table-one-field"><span>{{ L('tableOneGrouping') }}</span>
            <select id="table-one-grouping" :value="settings.grouping.column || ''" @change="setGrouping($event.target.value)">
              <option value="">{{ L('tableOneNoGrouping') }}</option>
              <option v-for="variable in groupingCandidates" :key="variable.id" :value="variable.id">{{ nameOf(variable) }}</option>
            </select></label>
          <template v-if="groupVariable">
            <fieldset class="table-one-levels"><legend>{{ L('tableOneLevels') }}</legend>
              <SortableList :items="groupItems" :item-key="levelKey" :item-label="levelName" :label="L('tableOneLevels')" :locale="locale" list-class="table-one-level-list" @move="(from, to) => moveLevel(settings.grouping, groupItems, from, to)">
                <template #default="{ item, index }"><label class="table-one-level"><input type="checkbox" :checked="item.enabled" @change="toggleLevel(settings.grouping, groupItems, index)"> {{ item.value }}</label></template>
              </SortableList>
            </fieldset>
            <label class="table-one-check"><input v-model="settings.grouping.ordered" type="checkbox"> {{ L('tableOneOrdered') }}</label>
            <label class="table-one-check"><input v-model="settings.grouping.showOther" type="checkbox"> {{ L('tableOneGroupOther') }}</label>
            <label class="table-one-check"><input v-model="settings.grouping.showMissing" type="checkbox"> {{ L('tableOneGroupMissing') }}</label>
          </template>
          <fieldset v-else-if="continuousCandidates.length" class="table-one-levels"><legend>{{ L('tableOneContinuousColumns') }}</legend>
            <label v-for="variable in continuousCandidates" :key="variable.id" class="table-one-check"><input type="checkbox" :checked="settings.continuousColumns.includes(variable.id)" @change="toggleContinuousColumn(variable.id)"> {{ nameOf(variable) }}</label>
            <p class="table-one-hint">{{ L('tableOneContinuousColumnsHint') }}</p>
          </fieldset>
        </details>

        <details class="table-one-section" open>
          <summary>{{ L('tableOneVariables') }}</summary>
          <div class="table-one-add">
            <label class="table-one-field"><span>{{ L('tableOneAddVariable') }}</span>
              <select id="table-one-add" v-model="addChoice" @change="addVariable(addChoice)">
                <option value="">—</option>
                <option v-for="variable in addable" :key="variable.id" :value="variable.id">{{ nameOf(variable) }}</option>
              </select></label>
            <button type="button" class="ui-button ui-button--secondary" :disabled="!addable.length" @click="addAll">{{ L('tableOneAddAll') }}</button>
          </div>
          <SortableList :items="settings.targets" :item-key="(target) => target.column" :item-label="(target) => nameOf(variableOf(target.column)) || target.column" :label="L('tableOneVariables')" :locale="locale"
            list-class="table-one-targets" item-class="table-one-target-item" @move="moveTarget">
            <template #default="{ item: target, index }">
            <div class="table-one-target" :data-column="target.column">
              <div class="table-one-target-head">
                <button type="button" class="table-one-target-name" :aria-expanded="openDetails === target.column" @click="openDetails = openDetails === target.column ? '' : target.column">{{ nameOf(variableOf(target.column)) || target.column }}</button>
                <button type="button" class="ui-button ui-button--text" :aria-label="L('tableOneRemove') + ': ' + nameOf(variableOf(target.column))" @click="removeTarget(index)">×</button>
              </div>
              <div v-if="openDetails === target.column" class="table-one-target-details" role="group" :aria-label="L('tableOneDetails', { name: nameOf(variableOf(target.column)) })">
                <label class="table-one-field"><span>{{ L('tableOneType') }}</span>
                  <select :value="target.type" @change="setType(target, $event.target.value)">
                    <option value="continuous" :disabled="!isNumeric(variableOf(target.column))">{{ L('tableOneTypeContinuous') }}</option>
                    <option value="categorical">{{ L('tableOneTypeCategorical') }}</option>
                  </select></label>
                <template v-if="target.type === 'continuous'">
                  <label class="table-one-field"><span>{{ L('tableOneSummary') }}</span>
                    <select :value="target.summary" @change="setSummary(target, $event.target.value)">
                      <option value="mean">{{ L('tableOneSummaryChoiceMean') }}</option>
                      <option value="median">{{ L('tableOneSummaryChoiceMedian') }}</option>
                    </select></label>
                  <label class="table-one-field"><span>{{ L('tableOneDispersion') }}</span>
                    <select v-model="target.dispersion">
                      <template v-if="target.summary === 'mean'"><option value="sd">{{ L('tableOneDispSd') }}</option><option value="sem">{{ L('tableOneDispSem') }}</option><option value="ci">{{ L('tableOneDispCi') }}</option></template>
                      <option v-else value="iqr">{{ L('tableOneDispIqr') }}</option>
                      <option value="none">{{ L('tableOneDispNone') }}</option>
                    </select></label>
                  <label class="table-one-check"><input v-model="target.showRange" type="checkbox"> {{ L('tableOneShowRange') }}</label>
                </template>
                <template v-else>
                  <fieldset class="table-one-levels"><legend>{{ L('tableOneLevels') }}</legend>
                    <SortableList :items="targetItems(target)" :item-key="levelKey" :item-label="levelName" :label="L('tableOneLevels')" :locale="locale" list-class="table-one-level-list" @move="(from, to) => moveLevel(target, targetItems(target), from, to)">
                      <template #default="{ item, index: levelIndex }"><label class="table-one-level"><input type="checkbox" :checked="item.enabled" @change="toggleLevel(target, targetItems(target), levelIndex)"> {{ item.value }}</label></template>
                    </SortableList>
                  </fieldset>
                  <label class="table-one-check"><input v-model="target.ordered" type="checkbox"> {{ L('tableOneOrdered') }}</label>
                  <label class="table-one-check"><input v-model="target.showOther" type="checkbox"> {{ L('tableOneRowOther') }}</label>
                  <label class="table-one-check"><input v-model="target.showMissing" type="checkbox"> {{ L('tableOneRowMissing') }}</label>
                </template>
                <label class="table-one-field"><span>{{ L('tableOneTest') }}</span>
                  <select v-model="target.test">
                    <option value="auto">{{ autoLabel(target) }}</option>
                    <option v-for="test in testChoices(target)" :key="test" :value="test">{{ L('tableOneTest.' + test) }}</option>
                    <option value="none">{{ L('tableOneTestNone') }}</option>
                  </select></label>
              </div>
            </div>
            </template>
          </SortableList>
        </details>

        <details class="table-one-section">
          <summary>{{ L('tableOneDisplay') }}</summary>
          <label class="table-one-check"><input v-model="settings.options.showOverall" type="checkbox"> {{ L('tableOneShowOverall') }}</label>
          <label v-if="settings.options.showOverall" class="table-one-field"><span>{{ L('tableOneShowOverall') }}</span>
            <select v-model="settings.options.overallPosition"><option value="left">{{ L('tableOneOverallLeft') }}</option><option value="right">{{ L('tableOneOverallRight') }}</option></select></label>
          <label class="table-one-check"><input v-model="settings.options.showGroupN" type="checkbox"> {{ L('tableOneShowGroupN') }}</label>
          <label class="table-one-check"><input v-model="settings.options.showContinuousN" type="checkbox"> {{ L('tableOneShowContinuousN') }}</label>
          <label class="table-one-check"><input v-model="settings.options.showPValue" type="checkbox"> {{ L('tableOneShowPValue') }}</label>
          <label class="table-one-check"><input v-model="settings.options.showSMD" type="checkbox"> {{ L('tableOneShowSmd') }}</label>
          <label class="table-one-field"><span>{{ L('tableOneCategoryFormat') }}</span>
            <select v-model="settings.options.categoryFormat"><option value="n-percent">{{ L('tableOneSummaryNPercent') }}</option><option value="percent-n-total">{{ L('tableOneSummaryPercentN') }}</option></select></label>
          <label class="table-one-field"><span>{{ L('tableOneConfidenceLevel') }}</span>
            <select v-model.number="settings.options.confidenceLevel"><option :value="0.9">90%</option><option :value="0.95">95%</option><option :value="0.99">99%</option></select></label>
          <label class="table-one-field"><span>{{ L('tableOneDigits') }}</span><input v-model.number="settings.options.digits" type="number" min="1" max="6"></label>
          <label class="table-one-field"><span>{{ L('tableOnePDigits') }}</span><input v-model.number="settings.options.pDigits" type="number" min="2" max="4"></label>
          <label class="table-one-field"><span>{{ L('tableOnePercentDigits') }}</span><input v-model.number="settings.options.percentDigits" type="number" min="0" max="2"></label>
          <label class="table-one-field"><span>{{ L('tableOneMarks') }}</span>
            <select v-model="settings.options.marks"><option v-for="style in ['asterisks', 'symbols', 'numbers', 'letters']" :key="style" :value="style">{{ L('tableOneMarks' + style[0].toUpperCase() + style.slice(1)) }}</option></select></label>
        </details>

        <details class="table-one-section">
          <summary>{{ L('tableOneTests') }}</summary>
          <label class="table-one-field"><span>{{ L('tableOneTwoByTwo') }}</span>
            <select id="table-one-two-by-two" v-model="settings.options.twoByTwoTest"><option v-for="test in TWO_BY_TWO_TESTS" :key="test" :value="test">{{ L('tableOneTest.' + test) + (test === 'boschloo' ? ` (N ≤ ${BOSCHLOO_MAX_N})` : '') }}</option></select></label>
          <label class="table-one-field"><span>{{ L('tableOneTwoGroupNonParametric') }}</span>
            <select v-model="settings.options.twoGroupNonParametric"><option value="brunner-munzel">{{ L('tableOneTest.brunner-munzel') }}</option><option value="mann-whitney">{{ L('tableOneTest.mann-whitney') }}</option></select></label>
          <label class="table-one-check"><input v-model="settings.options.useBinom" type="checkbox"> {{ L('tableOneUseBinom') }}</label>
          <label class="table-one-check"><input v-model="settings.options.useCochranArmitage" type="checkbox"> {{ L('tableOneUseCochranArmitage') }}</label>
          <label class="table-one-field"><span>{{ L('tableOneOrdinalAssociation') }}</span>
            <select v-model="settings.options.ordinalAssociation"><option value="none">{{ L('tableOneOrdinalNone') }}</option><option v-for="test in ['spearman', 'kendall', 'linear-by-linear']" :key="test" :value="test">{{ L('tableOneTest.' + test) }}</option></select></label>
          <label class="table-one-check"><input v-model="settings.options.useJonckheere" type="checkbox"> {{ L('tableOneUseJonckheere') }}</label>
          <label class="table-one-check"><input v-model="settings.options.useLinearTrend" type="checkbox"> {{ L('tableOneUseLinearTrend') }}</label>
        </details>
      </aside>
    </div>
    <TableOneWizard :open="wizardOpen" :dataset="data" :settings="settings" :rs="rs" :locale="locale" @close="wizardOpen = false" @apply="applyWizard" />
  </section>
</template>

<style scoped>
.table-one-heading h2 { margin: 0; }
.table-one-heading p { margin: 4px 0 12px; color: var(--theme-text-secondary); }
.table-one-body { display: grid; grid-template-columns: minmax(0, 3fr) minmax(16rem, 1fr); gap: 16px; align-items: start; }
@media (max-width: 900px) { .table-one-body { grid-template-columns: minmax(0, 1fr); } }
.table-one-figure { min-width: 0; display: grid; gap: 10px; }
.table-one-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.table-one-table th[scope="row"] { white-space: pre; font-weight: 400; background: transparent; color: var(--ink); }
.table-one-table .table-one-row--continuous th[scope="row"], .table-one-table .table-one-row--categorical th[scope="row"], .table-one-table .table-one-row--n th[scope="row"] { font-weight: 700; }
.table-one-table td { white-space: nowrap; }
.table-one-notes { display: grid; gap: 2px; margin: 0; font-size: 14px; }
.table-one-hint { margin: 0; color: var(--theme-text-secondary); font-size: 13px; }
.table-one-error { margin: 0; color: var(--theme-error-text, var(--theme-text-primary)); }
.table-one-settings { display: grid; gap: 10px; align-content: start; min-width: 0; font-size: 14px; }
.table-one-section { border-bottom: 1px solid var(--line); padding-bottom: 8px; display: grid; gap: 8px; }
.table-one-section > summary { cursor: pointer; padding: 4px 0; font-weight: 700; }
.table-one-field { display: grid; gap: 4px; }
.table-one-field > span { color: var(--theme-text-secondary); }
.table-one-field select, .table-one-field input {
  min-width: 0; min-height: 36px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit;
}
.table-one-check { display: flex; align-items: flex-start; gap: 8px; }
.table-one-check input { margin-top: 3px; }
.table-one-levels { display: grid; gap: 2px; margin: 0; padding: 6px 8px; border: 1px solid var(--line); border-radius: 6px; }
.table-one-levels legend { padding: 0 4px; color: var(--theme-text-secondary); }
.table-one-level { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.table-one-add { display: grid; gap: 6px; }
.table-one-add .ui-button { justify-self: start; }
:deep(.table-one-target-item) { align-items: flex-start; border: 1px solid var(--line); border-radius: 6px; padding: 2px 6px 2px 2px; }
:deep(.table-one-target-item) > .sortable-handle { margin-top: 2px; }
.table-one-target { flex: 1; min-width: 0; }
.table-one-target-head { display: flex; align-items: center; gap: 2px; }
.table-one-target-name { flex: 1; min-width: 0; padding: 4px; border: 0; background: transparent; color: var(--theme-text-primary); font: inherit; font-weight: 700; text-align: left; cursor: pointer; overflow-wrap: anywhere; }
.table-one-target-name:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.table-one-target-details { display: grid; gap: 8px; padding: 6px 2px 4px; }
</style>
