<script setup>
// Table 1 in the centre (the view switch's "Table 1"): settings on the right, the table on the left. The model and
// its text come from services/table-one.js and table-one-format.js; every number is calculated by rStats.js.
import { computed, inject, ref, watch } from 'vue';
import AnalysisVariablePicker from './AnalysisVariablePicker.vue';
import ColumnRow from './ColumnRow.vue';
import SettingTip from './SettingTip.vue';
import LevelInput from './fields/LevelInput.vue';
import { loadRStatsAreas } from '../services/rstats.js';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import {
  BOSCHLOO_MAX_N, TWO_BY_TWO_TESTS,
  buildTableOne, continuousItems, defaultTableOneSettings, defaultTarget, levelItems, mergeLevelItems,
} from '../services/table-one.js';
import { MARK_PRESETS, NAME_COLUMN, P_COLUMN, SMD_COLUMN, createTableOneFormatter, isRaised } from '../services/table-one-format.js';
import { MIN_COLUMN_WIDTH, buildTableOneSvg, columnWidths, measureText } from '../services/table-one-image.js';
import { copyTable, saveTable } from '../services/table-export.js';
import { discouragedReason, testContext, testOptions, testSetting } from '../services/table-one-wizard.js';
import { tableOneLabel } from '../i18n/table-one.js';
import { notify } from '../composables/useNotifications.js';
import TableOneWizard from './TableOneWizard.vue';
import ResultLanguageToggle from './ResultLanguageToggle.vue';
import SortableList from './SortableList.vue';
import TestPicker from './TestPicker.vue';
import ColumnResizer from './ColumnResizer.vue';
import TableOneExportMenu from './TableOneExportMenu.vue';
import { moveItem } from '../services/sortable.js';
import { keepTabSetting, tabSetting } from '../services/tab-settings.js';
import { warningTexts } from '../services/engine-warnings.js';

const BY_CONTINUOUS = '__continuous';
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
loadRStatsAreas(['tests', 'descriptive', 'causal', 'distributions']).then((areas) => { rs.value = areas; }).catch((error) => { loadError.value = error.message || String(error); });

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

// The settings, remembered in this browser for each dataset (not in the Notebook or the project file);
// each tab keeps its own while it is open.
const STORAGE_KEY = 'rStatsStudioTableOne';
function readStore() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}
function normalize(saved) {
  const base = defaultTableOneSettings();
  return {
    // Kept before "byContinuous" was a choice: the columns were in the table whenever there was no grouping.
    grouping: { ...base.grouping, byContinuous: !saved?.grouping?.column && saved?.continuousColumns?.length > 0, ...(saved?.grouping || {}) },
    targets: Array.isArray(saved?.targets) ? saved.targets.filter((target) => target?.column) : [],
    continuousColumns: Array.isArray(saved?.continuousColumns) ? saved.continuousColumns : [],
    continuousOrder: Array.isArray(saved?.continuousOrder) ? saved.continuousOrder : [],
    options: { ...base.options, ...(saved?.options || {}) },
    // { column: px }, for the columns whose heading was dragged.
    columnWidths: { ...(saved?.columnWidths || {}) },
  };
}
const tabKey = (id) => `${STORAGE_KEY}:${id}`;
const savedSettings = (id) => normalize(tabSetting(tabKey(id), () => readStore()[id]));
const settings = ref(savedSettings(props.dataset.id));
watch(() => props.dataset.id, (id) => { settings.value = savedSettings(id); });
watch(settings, (value) => {
  keepTabSetting(tabKey(props.dataset.id), value);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readStore(), [props.dataset.id]: value })); } catch { /* a preference only */ }
}, { deep: true });

// Rows whose variable is gone (deleted or hidden) are left out of the table, not of the settings.
const shownTargets = computed(() => settings.value.targets.filter((target) => variableOf(target.column)));
const usedIds = computed(() => new Set(settings.value.targets.map((target) => target.column)));
const addable = computed(() => variables.value.filter((variable) => !usedIds.value.has(variable.id) && variable.id !== settings.value.grouping.column));
function addVariable(id) {
  const variable = variableOf(id);
  if (variable) settings.value.targets.push(defaultTarget(variable, valuesOf(variable)));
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
  settings.value.grouping = { ...settings.value.grouping, column: variable?.id ?? null, byContinuous: id === BY_CONTINUOUS, levels: variable ? levelItems(variable, valuesOf(variable)) : [], ordered: variable?.role === 'ordinal' };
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
// The continuous columns are the exception: the last choice of "Group by", and their list shows only once it is chosen.
const continuousList = computed(() => continuousItems(variables.value, settings.value));
const byContinuous = computed(() => !groupVariable.value && settings.value.grouping.byContinuous);
const otherGroupings = computed(() => (continuousList.value.length || byContinuous.value ? [{ value: BY_CONTINUOUS, label: L('tableOneByContinuous') }] : []));
function moveContinuousColumn(from, to) { settings.value.continuousOrder = moveItem(continuousList.value.map((item) => item.variable.id), from, to); }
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

// The tests that fit a row, the same in its settings and behind its p-value (services/table-one-wizard.js).
const contextOf = (row) => testContext(row, { groupOrdered: settings.value.grouping.ordered });
function choicesOf(target) {
  const row = rowOf(target);
  return row ? testOptions(contextOf(row), target.test === 'auto' ? null : target.test) : { sound: [], discouraged: [] };
}
function againstOf(target) {
  const row = rowOf(target);
  return row?.test ? discouragedReason(row.test, contextOf(row)) : null;
}
// The p-value of a row is a button that changes its test; the column stays while every row has "No test".
const hasTest = (row) => row.kind === 'continuous' || row.kind === 'categorical';
const showPColumn = computed(() => Boolean(matrix.value && model.value.grouped && settings.value.options.showPValue && model.value.rows.some(hasTest)));
function chooseTest(row, test) {
  const target = settings.value.targets.find((item) => item.column === row.column);
  if (target) target.test = testSetting(test, target, contextOf(row), model.value.options);
}
function autoLabel(target) {
  const row = rowOf(target);
  return row?.test ? L('tableOneTestAuto', { name: L('tableOneTest.' + row.test) }) : L('tableOneTestAutoNone');
}
function pTitle(row) {
  if (!row.result) return '';
  const name = R('tableOneTest.' + row.test);
  if (row.result.error) return `${name}\n${R('tableOneTestFailed', { message: row.result.error })}`;
  return [name, ...(row.smallExpected ? [R('tableOneSmallExpectedTitle')] : []), ...warningTexts(row.result.warnings, resultLocale.value)].join('\n');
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

// Copying and saving, in six formats (TableOneExportMenu). The images are drawn from the same matrix, with the widths
// of the screen.
const exported = () => ({
  matrix: matrix.value, svg: () => buildTableOneSvg(matrix.value, imageWidths(), R('tableOneTitle')),
  name: 'rstats-studio-table-1', title: R('tableOneTitle'), lang: resultLocale.value,
});
async function copy(kind) {
  if (!matrix.value) return;
  try { await copyTable(kind, exported()); notify(L('tableOneCopied'), { tone: 'success' }); } catch { notify(L('tableOneCopyFailed'), { tone: 'error' }); }
}
async function save(kind) {
  if (!matrix.value) return;
  try { await saveTable(kind, exported()); } catch { notify(L('tableOneSaveFailed'), { tone: 'error' }); }
}

// The widths of the columns, by the column's name. Until one is moved the table lays itself out; then every column has a
// width of its own, so that the others stay where they are.
const table = ref(null);
const moving = ref(null);
const keptWidths = computed(() => moving.value ?? settings.value.columnWidths);
const screenKeys = computed(() => (matrix.value ? [NAME_COLUMN, ...model.value.columns.map((column) => column.key), ...(showPColumn.value ? [P_COLUMN] : []), ...(matrix.value.showSmd ? [SMD_COLUMN] : [])] : []));
// The content of a column, with the table's own font; 26: the cells' padding, 24: the place of ⚠.
function contentWidth(index) {
  const key = screenKeys.value[index];
  const at = matrix.value.columnKeys.indexOf(key);
  const font = table.value ? getComputedStyle(table.value).fontFamily : undefined;
  const heading = at < 0 ? R('tableOnePValue') : matrix.value.header[at];
  const cells = at < 0 ? ['—'] : matrix.value.body.map((row) => row[at]);
  const extra = key === P_COLUMN && model.value.rows.some((row) => row.smallExpected) ? 24 : 0;
  return Math.ceil(Math.max(...[heading, ...cells].map((text) => measureText(text, { bold: true, font })))) + 26 + extra;
}
const widths = computed(() => columnWidths(screenKeys.value, keptWidths.value, contentWidth));
const imageWidths = () => (widths.value ? widths.value.filter((_, index) => matrix.value.columnKeys.includes(screenKeys.value[index])) : null);
function resizeColumn(key, width) {
  // The first move keeps every column as it is on the screen (rounded up: a fraction less would break its lines).
  moving.value ??= { ...settings.value.columnWidths, ...Object.fromEntries([...table.value.querySelectorAll('thead th')].map((th, index) => [screenKeys.value[index], Math.ceil(th.getBoundingClientRect().width)])) };
  moving.value = { ...moving.value, [key]: width };
}
function commitWidths() {
  if (moving.value) Object.assign(settings.value.columnWidths, moving.value);
  moving.value = null;
}
function fitColumn(index) {
  resizeColumn(screenKeys.value[index], Math.max(MIN_COLUMN_WIDTH, contentWidth(index)));
  commitWidths();
}
function resetWidths() {
  for (const key of Object.keys(settings.value.columnWidths)) delete settings.value.columnWidths[key];
}
const headingOf = (index) => (index === 0 ? L('tableOneNameColumn') : screenKeys.value[index] === P_COLUMN ? R('tableOnePValue') : matrix.value.header[index]);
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
          <TableOneExportMenu :label="L" @copy="copy" @save="save" />
        </div>
        <p v-if="errorText" class="table-one-error" role="alert">{{ errorText }}</p>
        <p v-else-if="!shownTargets.length" class="table-one-hint">{{ L('tableOneEmpty') }}</p>
        <p v-else-if="!rs" class="table-one-hint" role="status">{{ L('tableOneLoading') }}</p>
        <template v-if="matrix">
          <div class="result-table-wrap table-one-wrap">
            <table ref="table" class="result-table table-one-table" :class="{ 'has-widths': widths }" :style="widths ? { width: widths.reduce((sum, width) => sum + width, 0) + 'px' } : null">
              <colgroup v-if="widths"><col v-for="(width, index) in widths" :key="screenKeys[index]" :style="{ width: width + 'px' }"></colgroup>
              <thead><tr><th v-for="(key, index) in screenKeys" :key="key" scope="col">{{ index === 0 ? '' : headingOf(index) }}<ColumnResizer :label="L('tableOneColumnWidth', { name: headingOf(index) })" :min="MIN_COLUMN_WIDTH" @resize="resizeColumn(key, $event)" @commit="commitWidths" @fit="fitColumn(index)" /></th></tr></thead>
              <tbody>
                <tr v-for="(row, index) in model.rows" :key="index" :class="'table-one-row--' + row.kind">
                  <th scope="row">{{ matrix.body[index][0] }}</th>
                  <td v-for="column in model.columns" :key="column.key">{{ formatter.cellText(row, column) }}</td>
                  <td v-if="showPColumn" :title="pTitle(row)"><TestPicker v-if="hasTest(row)" :text="formatter.pParts(row, model).value || '—'" :mark="formatter.pParts(row, model).mark" :raised="isRaised(settings.options.marks)" :name="row.label" :context="contextOf(row)" :current="row.test ?? 'none'" :label="L" @choose="chooseTest(row, $event)" /><span v-if="row.smallExpected" class="table-one-small-expected" role="img" :aria-label="R('tableOneSmallExpectedTitle')"> ⚠</span></td>
                  <td v-if="matrix.showSmd" :title="smdTitle(row)">{{ formatter.smdText(row) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <button v-if="widths" type="button" class="table-one-reset-widths ui-button ui-button--text" @click="resetWidths">{{ L('tableOneResetWidths') }}</button>
          <div v-if="matrix.notes.length" class="table-one-notes-area">
            <p class="table-one-notes"><span v-for="note in matrix.marked.notes" :key="note.mark + note.text"><component :is="matrix.marked.raised ? 'sup' : 'span'" v-if="note.mark">{{ note.mark }}</component> {{ note.text }}</span></p>
            <label v-if="matrix.marked.notes.some(({ mark }) => mark)" class="table-one-marks"><span>{{ L('tableOneMarks') }}</span>
              <select id="table-one-marks" v-model="settings.options.marks"><option v-for="preset in MARK_PRESETS" :key="preset.id" :value="preset.id">{{ preset.name }}</option></select></label>
          </div>
          <p v-if="smallExpectedNames" class="table-one-hint table-one-small-expected-note">{{ L('tableOneSmallExpected', { names: smallExpectedNames, test: L('tableOneTest') }) }}</p>
          <p v-if="matrix.methodNotes.length" class="table-one-hint">{{ matrix.methodNotes.map((key) => L(key)).join(/^(ja|zh)/.test(locale) ? '' : ' ') }}</p>
        </template>
      </div>

      <aside class="table-one-settings" :aria-label="L('tableOneTitle')">
        <details class="table-one-section" open>
          <summary>{{ L('tableOneGrouping') }}</summary>
          <div class="table-one-field"><label for="table-one-grouping">{{ L('tableOneGrouping') }}</label>
            <AnalysisVariablePicker id="table-one-grouping" :model-value="byContinuous ? BY_CONTINUOUS : settings.grouping.column || ''" :other-choices="otherGroupings" :variables="groupingCandidates" :dataset="data" :locale="locale" allow-empty :empty-label="L('tableOneNoGrouping')" :preview="false" @update:model-value="setGrouping" /></div>
          <template v-if="groupVariable">
            <fieldset class="table-one-levels"><legend>{{ L('tableOneLevels') }}</legend>
              <SortableList :items="groupItems" :item-key="levelKey" :item-label="levelName" :label="L('tableOneLevels')" :locale="locale" list-class="table-one-level-list" @move="(from, to) => moveLevel(settings.grouping, groupItems, from, to)">
                <template #default="{ item, index }"><label class="table-one-level"><input type="checkbox" :checked="item.enabled" @change="toggleLevel(settings.grouping, groupItems, index)"> {{ item.value }}</label></template>
              </SortableList>
            </fieldset>
            <div class="table-one-with-tip"><label class="table-one-check"><input v-model="settings.grouping.ordered" type="checkbox"> {{ L('tableOneOrdered') }}</label><SettingTip name="table.ordered" :label="L('tableOneOrdered')" :locale="locale" /></div>
            <label class="table-one-check"><input v-model="settings.grouping.showOther" type="checkbox"> {{ L('tableOneGroupOther') }}</label>
            <label class="table-one-check"><input v-model="settings.grouping.showMissing" type="checkbox"> {{ L('tableOneGroupMissing') }}</label>
          </template>
          <fieldset v-else-if="byContinuous" class="table-one-levels table-one-continuous"><legend>{{ L('tableOneContinuousColumns') }}</legend>
            <SortableList v-if="continuousList.length" :items="continuousList" :item-key="(item) => item.variable.id" :item-label="(item) => nameOf(item.variable)" :label="L('tableOneContinuousColumns')" :locale="locale" @move="moveContinuousColumn">
              <template #default="{ item }"><ColumnRow v-slot="{ describedBy }" :variable="item.variable" :dataset="data" :locale="locale"><input type="checkbox" :checked="item.enabled" :aria-describedby="describedBy" @change="toggleContinuousColumn(item.variable.id)"></ColumnRow></template>
            </SortableList>
            <p class="table-one-hint">{{ L('tableOneContinuousColumnsHint') }}</p>
            <div class="table-one-with-tip"><label class="table-one-field"><span>{{ L('tableOneCorrelation') }}</span>
              <select id="table-one-correlation" v-model="settings.options.correlation"><option value="auto">{{ L('tableOneCorrelationAuto') }}</option><option value="pearson">Pearson</option><option value="spearman">Spearman</option></select></label><SettingTip name="table.correlation" :label="L('tableOneCorrelation')" :locale="locale" /></div>
          </fieldset>
        </details>

        <details class="table-one-section" open>
          <summary>{{ L('tableOneVariables') }}</summary>
          <div class="table-one-add">
            <div class="table-one-field"><label for="table-one-add">{{ L('tableOneAddVariable') }}</label>
              <AnalysisVariablePicker id="table-one-add" model-value="" :variables="addable" :dataset="data" :locale="locale" allow-empty empty-label="—" empty-disabled :preview="false" @update:model-value="addVariable" /></div>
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
                  <div class="table-one-with-tip"><label class="table-one-field"><span>{{ L('tableOneDispersion') }}</span>
                    <select v-model="target.dispersion">
                      <template v-if="target.summary === 'mean'"><option value="sd">{{ L('tableOneDispSd') }}</option><option value="sem">{{ L('tableOneDispSem') }}</option><option value="ci">{{ L('tableOneDispCi') }}</option></template>
                      <option v-else value="iqr">{{ L('tableOneDispIqr') }}</option>
                      <option value="none">{{ L('tableOneDispNone') }}</option>
                    </select></label><SettingTip name="table.dispersion" :label="L('tableOneDispersion')" :locale="locale" /></div>
                  <label class="table-one-check"><input v-model="target.showRange" type="checkbox"> {{ L('tableOneShowRange') }}</label>
                </template>
                <template v-else>
                  <fieldset class="table-one-levels"><legend>{{ L('tableOneLevels') }}</legend>
                    <SortableList :items="targetItems(target)" :item-key="levelKey" :item-label="levelName" :label="L('tableOneLevels')" :locale="locale" list-class="table-one-level-list" @move="(from, to) => moveLevel(target, targetItems(target), from, to)">
                      <template #default="{ item, index: levelIndex }"><label class="table-one-level"><input type="checkbox" :checked="item.enabled" @change="toggleLevel(target, targetItems(target), levelIndex)"> {{ item.value }}</label></template>
                    </SortableList>
                  </fieldset>
                  <div class="table-one-with-tip"><label class="table-one-check"><input v-model="target.ordered" type="checkbox"> {{ L('tableOneOrdered') }}</label><SettingTip name="table.ordered" :label="L('tableOneOrdered')" :locale="locale" /></div>
                  <label class="table-one-check"><input v-model="target.showOther" type="checkbox"> {{ L('tableOneRowOther') }}</label>
                  <label class="table-one-check"><input v-model="target.showMissing" type="checkbox"> {{ L('tableOneRowMissing') }}</label>
                </template>
                <label class="table-one-field"><span>{{ L('tableOneTest') }}</span>
                  <select v-model="target.test">
                    <option value="auto">{{ autoLabel(target) }}</option>
                    <option v-for="test in choicesOf(target).sound" :key="test" :value="test">{{ L('tableOneTest.' + test) }}</option>
                    <optgroup v-if="choicesOf(target).discouraged.length" :label="L('tableOneDiscouraged')"><option v-for="test in choicesOf(target).discouraged" :key="test" :value="test">{{ L('tableOneTest.' + test) }}</option></optgroup>
                    <option value="none">{{ L('tableOneTestNone') }}</option>
                  </select></label>
                <p v-if="againstOf(target)" class="table-one-hint table-one-against">{{ L(againstOf(target)) }}</p>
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
          <div class="table-one-with-tip"><label class="table-one-check"><input v-model="settings.options.showContinuousN" type="checkbox"> {{ L('tableOneShowContinuousN') }}</label><SettingTip name="table.continuousN" :label="L('tableOneShowContinuousN')" :locale="locale" /></div>
          <label class="table-one-check"><input v-model="settings.options.showPValue" type="checkbox"> {{ L('tableOneShowPValue') }}</label>
          <div class="table-one-with-tip"><label class="table-one-check"><input v-model="settings.options.showSMD" type="checkbox"> {{ L('tableOneShowSmd') }}</label><SettingTip name="table.smd" :label="L('tableOneShowSmd')" :locale="locale" /></div>
          <label class="table-one-field"><span>{{ L('tableOneCategoryFormat') }}</span>
            <select v-model="settings.options.categoryFormat"><option value="n-percent">{{ L('tableOneSummaryNPercent') }}</option><option value="percent-n-total">{{ L('tableOneSummaryPercentN') }}</option></select></label>
          <div class="table-one-with-tip"><div class="table-one-field"><label for="table-one-confidence">{{ L('tableOneConfidenceLevel') }}</label>
            <LevelInput id="table-one-confidence" :key="dataset.id" v-model="settings.options.confidenceLevel" :locale="locale" /></div><SettingTip name="table.confidence" :label="L('tableOneConfidenceLevel')" :locale="locale" /></div>
          <label class="table-one-field"><span>{{ L('tableOneDigits') }}</span><input v-model.number="settings.options.digits" type="number" min="1" max="6"></label>
          <label class="table-one-field"><span>{{ L('tableOnePDigits') }}</span><input v-model.number="settings.options.pDigits" type="number" min="2" max="4"></label>
          <label class="table-one-field"><span>{{ L('tableOnePercentDigits') }}</span><input v-model.number="settings.options.percentDigits" type="number" min="0" max="2"></label>
        </details>

        <details class="table-one-section">
          <summary>{{ L('tableOneTests') }}</summary>
          <div class="table-one-with-tip"><label class="table-one-field"><span>{{ L('tableOneTwoByTwo') }}</span>
            <select id="table-one-two-by-two" v-model="settings.options.twoByTwoTest"><option v-for="test in TWO_BY_TWO_TESTS" :key="test" :value="test">{{ L('tableOneTest.' + test) + (test === 'boschloo' ? ` (N ≤ ${BOSCHLOO_MAX_N})` : '') }}</option></select></label><SettingTip name="table.twoByTwo" :label="L('tableOneTwoByTwo')" :locale="locale" /></div>
          <div class="table-one-with-tip"><label class="table-one-field"><span>{{ L('tableOneTwoGroupNonParametric') }}</span>
            <select v-model="settings.options.twoGroupNonParametric"><option value="brunner-munzel">{{ L('tableOneTest.brunner-munzel') }}</option><option value="mann-whitney">{{ L('tableOneTest.mann-whitney') }}</option></select></label><SettingTip name="table.twoGroupNonParametric" :label="L('tableOneTwoGroupNonParametric')" :locale="locale" /></div>
          <div class="table-one-with-tip"><label class="table-one-check"><input v-model="settings.options.useBinom" type="checkbox"> {{ L('tableOneUseBinom') }}</label><SettingTip name="table.binom" :label="L('tableOneUseBinom')" :locale="locale" /></div>
          <div class="table-one-with-tip"><label class="table-one-check"><input v-model="settings.options.useCochranArmitage" type="checkbox"> {{ L('tableOneUseCochranArmitage') }}</label><SettingTip name="table.cochranArmitage" :label="L('tableOneUseCochranArmitage')" :locale="locale" /></div>
          <div class="table-one-with-tip"><label class="table-one-field"><span>{{ L('tableOneOrdinalAssociation') }}</span>
            <select v-model="settings.options.ordinalAssociation"><option value="none">{{ L('tableOneOrdinalNone') }}</option><option v-for="test in ['spearman', 'kendall', 'linear-by-linear']" :key="test" :value="test">{{ L('tableOneTest.' + test) }}</option></select></label><SettingTip name="table.ordinalAssociation" :label="L('tableOneOrdinalAssociation')" :locale="locale" /></div>
          <div class="table-one-with-tip"><label class="table-one-check"><input v-model="settings.options.useJonckheere" type="checkbox"> {{ L('tableOneUseJonckheere') }}</label><SettingTip name="table.trend" :label="L('tableOneUseJonckheere')" :locale="locale" /></div>
          <div class="table-one-with-tip"><label class="table-one-check"><input v-model="settings.options.useLinearTrend" type="checkbox"> {{ L('tableOneUseLinearTrend') }}</label><SettingTip name="table.trend" :label="L('tableOneUseLinearTrend')" :locale="locale" /></div>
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
.table-one-figure { min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
.table-one-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.table-one-table th[scope="row"] { white-space: pre; font-weight: 400; background: transparent; color: var(--ink); }
.table-one-table .table-one-row--continuous th[scope="row"], .table-one-table .table-one-row--categorical th[scope="row"], .table-one-table .table-one-row--n th[scope="row"] { font-weight: 700; }
/* As wide as its content, also on a wide screen; a wider table scrolls in its frame. */
.table-one-wrap { width: fit-content; max-width: 100%; }
.table-one-wrap .table-one-table { width: auto; }
.table-one-table td { white-space: nowrap; }
.table-one-table thead th { position: relative; }
/* With widths of its own the table does not follow its content: what does not fit goes on to the next line. */
.table-one-table.has-widths { table-layout: fixed; }
.table-one-table.has-widths th, .table-one-table.has-widths td { white-space: normal; overflow-wrap: anywhere; }
.table-one-table.has-widths th[scope="row"] { white-space: pre-wrap; }
.table-one-reset-widths { justify-self: start; }
.table-one-notes-area { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px 32px; }
.table-one-marks { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; min-width: 0; color: var(--theme-text-secondary); font-size: 13px; }
.table-one-marks select {
  min-width: 0; max-width: 100%; min-height: 36px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit;
}
.table-one-notes { display: grid; gap: 2px; margin: 0; font-size: 14px; }
.table-one-hint { margin: 0; color: var(--theme-text-secondary); font-size: 13px; }
.table-one-error { margin: 0; color: var(--theme-error-text, var(--theme-text-primary)); }
.table-one-settings { display: grid; gap: 10px; align-content: start; min-width: 0; font-size: 14px; }
.table-one-section { border-bottom: 1px solid var(--line); padding-bottom: 8px; display: grid; gap: 8px; }
.table-one-section > summary { cursor: pointer; padding: 4px 0; font-weight: 700; }
.table-one-field { display: grid; gap: 4px; }
.table-one-field > span, .table-one-field > label { color: var(--theme-text-secondary); }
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
.table-one-with-tip { display: flex; align-items: flex-start; gap: 4px; }
.table-one-with-tip > label { flex: 1; min-width: 0; }
.table-one-add .ui-button { justify-self: start; }
:deep(.table-one-target-item) { align-items: flex-start; border: 1px solid var(--line); border-radius: 6px; padding: 2px 6px 2px 2px; }
:deep(.table-one-target-item) > .sortable-handle { margin-top: 2px; }
.table-one-target { flex: 1; min-width: 0; }
.table-one-target-head { display: flex; align-items: center; gap: 2px; }
.table-one-target-name { flex: 1; min-width: 0; padding: 4px; border: 0; background: transparent; color: var(--theme-text-primary); font: inherit; font-weight: 700; text-align: left; cursor: pointer; overflow-wrap: anywhere; }
.table-one-target-name:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.table-one-target-details { display: grid; gap: 8px; padding: 6px 2px 4px; }
</style>
