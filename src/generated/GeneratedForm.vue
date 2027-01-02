<script setup>
// The settings form of a generated analysis (section `rs:<function name>`), drawn from rstats-ui's metadata
// (guide §9 "other frameworks"): the controls of the chosen overload, their localized labels and help, and
// the conditions under which they show. Columns, the data and fitted models are chosen with Studio's own
// pickers (form-state.js keeps references to them). The state lives in the option `generatedForms`.
import ColumnPages from '../components/ColumnPages.vue';
import { computed, inject, ref, toRaw, watch } from 'vue';
import AnalysisVariablePicker from '../components/AnalysisVariablePicker.vue';
import ColumnListPicker from '../components/ColumnListPicker.vue';
import FormulaField from '../components/fields/FormulaField.vue';
import NumberField from '../components/fields/NumberField.vue';
import MoreOptions from '../components/fields/MoreOptions.vue';
import GeneratedControl from './GeneratedControl.vue';
import { controlsInSight, formDefinition, withParts } from './definition.js';
import { modelParts, predictorSlot } from './model-parts.js';
import { fromTitles, sameModel, toTitles, written } from '../services/model-formula.js';
import { inOrder, tiersOf } from './field-tiers.js';
import { shownControl } from './typed-control.js';
import SortableList from '../components/SortableList.vue';
import { usedRows } from '../services/used-rows.js';
import { generatedMessages } from '../i18n/app-copy.js';
import { optionText } from '../i18n/options/index.js';
import { bindingFor, bindingText } from './catalog.js';
import {
  compatibleVariables, controlKind, createFormState, fieldVariables, formulaNames, levelEntries, modelSpec, overloadBinding, overloadKey, slotScales, solvedPaths, stateFormula, takesColumn, variableScales,
} from './form-state.js';
import { makerOf } from '../analyses/handed-on.js';
import { USUAL_LEVEL } from './level.js';
import { asksLevel, functionMetadata, notebookModels } from './run.js';
import { loadUiManifest, loadUiTranslator } from './ui-metadata.js';
import { unlessTyping } from '../services/typing.js';

const { analysisHistory, dataset, generatedForms, locale, saveLevelOrder, section, t } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const copy = computed(() => generatedMessages[locale.value] || generatedMessages.en);
const binding = computed(() => bindingFor(section.value));
const loaded = ref(null); // { manifest, translator } of the binding's area in the current locale
const loadError = ref('');

watch([binding, locale], async ([current, code]) => {
  loaded.value = null;
  loadError.value = '';
  if (!current) return;
  try {
    const [manifest, translator] = await Promise.all([loadUiManifest(current.area), loadUiTranslator(code, current.area)]);
    if (binding.value === current && locale.value === code) loaded.value = { manifest, translator };
  } catch (error) {
    if (binding.value === current && locale.value === code) loadError.value = error.message || String(error);
  }
}, { immediate: true });

const state = computed(() => generatedForms.value?.[section.value] ?? null);
const overload = computed(() => binding.value && overloadBinding(binding.value, state.value?.overloadId));
const definition = computed(() => loaded.value && overload.value
  ? formDefinition(loaded.value.manifest, binding.value.fn, overload.value.id, loaded.value.translator) : null);
const overloadMetadata = computed(() => loaded.value && functionMetadata(loaded.value.manifest, binding.value.fn)?.overloads.find((item) => item.id === overload.value.id));

// The state is plain JSON data (a card keeps it with structuredClone; reactive copies cannot be cloned).
function setState(next) {
  generatedForms.value = { ...toRaw(generatedForms.value), [section.value]: JSON.parse(JSON.stringify(next)) };
}
// A new form (or one for another overload) starts from the overload's documented defaults.
watch(definition, (current) => {
  if (!current) return;
  if (!state.value || ![overloadKey(overload.value), ...(overload.value.was ?? [])].includes(state.value.overloadId)) setState(createFormState(current, overload.value));
  else {
    const shown = withParts(state.value, current, overload.value, dataset.value.variables);
    if (JSON.stringify(shown) !== JSON.stringify(state.value)) setState(shown);
  }
}, { immediate: true });

function chooseOverload(id) {
  if (!loaded.value) return;
  const next = overloadBinding(binding.value, id);
  setState(createFormState(formDefinition(loaded.value.manifest, binding.value.fn, next.id, loaded.value.translator), next));
}
const update = (path, value) => setState({ ...state.value, values: { ...state.value.values, [path]: value } });
const updateSlot = (slot, value) => setState({ ...state.value, slots: { ...state.value.slots, [slot]: value } });
const updateLevels = (columnId, levels) => setState({ ...state.value, levels: { ...state.value.levels, [columnId]: levels } });
// The value that is to be found has no field; the others beside it have to be given.
const solved = computed(() => solvedPaths(overload.value, state.value));
const givenBeside = computed(() => (overload.value?.solves ?? []).flat().filter((path) => !solved.value.includes(path)));
const solveName = (paths) => paths.map((path) => definition.value.controls.find((control) => control.path === path)?.label).join(' + ');
function solveFor(first) {
  const paths = overload.value.solves.find((item) => item[0] === first);
  setState({ ...state.value, solve: first, values: { ...state.value.values, ...Object.fromEntries(paths.map((path) => [path, undefined])) } });
}
const orderLabel = (entry) => copy.value.levelOrder.replace('{column}', entry.variable.label || entry.variable.name);
function followColumn({ columnId }) {
  const { [columnId]: _, ...rest } = state.value.levels ?? {};
  setState({ ...state.value, levels: rest });
}
function moveLevel(entry, from, to) {
  const order = [...entry.levels];
  order.splice(to, 0, ...order.splice(from, 1));
  if (!entry.inColumns) { updateLevels(entry.columnId, order); return; }
  followColumn(entry);
  saveLevelOrder(entry.inColumns, order);
}

// The categories to choose from are those of the calculation: without the missing codes and the rows left out.
const used = computed(() => ({ ...dataset.value, rows: usedRows(dataset.value) }));
const names = computed(() => formulaNames(dataset.value.allVariables ?? dataset.value.variables));
const scales = computed(() => variableScales(dataset.value));
const formula = computed(() => (state.value && overload.value ? stateFormula(state.value, overload.value, names.value, used.value) : ''));
// ---- The content of a model: the field the other analyses of models have ----
const predictors = computed(() => predictorSlot(binding.value?.fn, overload.value));
const formulaColumns = computed(() => dataset.value.variables.map((variable) => ({ name: names.value.get(variable.id), title: variable.label || variable.name, column: variable.name, variable })));
const builtFormula = () => stateFormula({ ...state.value, formula: null }, overload.value, names.value, used.value);
// The formula is kept only when it says more than the chosen columns.
function setFormula(text) {
  const next = !text.trim() || sameModel(text, builtFormula()) ? null : text;
  if (next !== state.value.formula) setState({ ...state.value, formula: next });
}
const isCategory = ({ role }) => ['nominal', 'ordinal'].includes(role);
const formulaEdited = computed(() => typeof state.value?.formula === 'string');
const models = computed(() => notebookModels(analysisHistory.value, locale.value));
const modelsFor = (path) => models.value.filter((item) => modelSpec(overload.value, path).kinds.includes(item.fitClass));
const levels = computed(() => (state.value && overloadMetadata.value ? levelEntries(overloadMetadata.value, overload.value, state.value, used.value) : []));

// The controls shown: those whose conditions hold, without groups, hidden ones and `levels` (shown below).
const controls = computed(() => {
  if (!definition.value || !state.value) return [];
  const hidden = new Set(overload.value.hidden ?? []);
  const first = state.value.values[Object.keys(overload.value.models ?? {})[0]];
  const context = models.value.find((model) => model.id === (first?.card ?? first?.cards?.[0]));
  return controlsInSight(definition.value, state.value.values, context ? { fitClass: context.fitClass } : {})
    .filter((control) => control.widget !== 'group' && !hidden.has(control.path) && controlKind(control, overload.value) !== 'levels')
    .filter((control) => !control.requiresAdapter || controlKind(control, overload.value) !== 'form' || control.widget === 'record-input')
    .map((control) => (controlKind(control, overload.value) === 'form' ? { ...shownControl(control, binding.value.fn), offered: overload.value.offered?.[control.path] } : control))
    .map((control) => (control.neededInPart ? { ...control, required: false } : control))
    .filter((control) => !solved.value.includes(control.path))
    .map((control) => (givenBeside.value.includes(control.path) ? { ...control, required: true } : control));
});
// The data are always those of the worksheet, so that there is nothing to fill in.
const kindOf = (control) => controlKind(control, overload.value);
const ordered = computed(() => inOrder(controls.value.filter((control) => !['data', 'formula'].includes(kindOf(control))), kindOf));
const tiers = computed(() => tiersOf(ordered.value, overload.value ?? {}, (control) => kindOf(control) !== 'form'));
const formulaControl = computed(() => controls.value.find((control) => kindOf(control) === 'formula') ?? null);
const onlyData = computed(() => !tiers.value.basic.length && !formulaControl.value && controls.value.some((control) => kindOf(control) === 'data'));
const hasMore = computed(() => Boolean(tiers.value.more.length || tiers.value.tuning.length || (formulaControl.value && !formulaEdited.value && !predictors.value)));
// The analyses that make a model for the field, by their names (those whose results the log keeps for others).
const makersFor = (path) => [...new Set(modelSpec(overload.value, path).kinds.map(makerOf).filter(Boolean))].map((id) => ({ section: id, name: t(id) }));
function controlProps(control) {
  const kind = kindOf(control);
  return {
    control, overload: overload.value, fn: binding.value.fn, value: state.value.values[control.path], fieldId: fieldId(control.path), copy: copy.value,
    ...(overload.value.columnKinds?.[control.path] ? { picker: pickerProps(control.path) } : {}),
    ...(['values', 'name'].includes(kind) ? { variables: fieldVariables(dataset.value, control, { scales: scales.value, accepted: overload.value.scales?.[control.path] ?? control.acceptedScales }) } : {}),
    ...(kind === 'position' ? { variables: dataset.value.variables.filter(({ id }) => state.value.values[overload.value.positionIn]?.columns?.includes(id)), columnsFrom: definition.value.controls.find(({ path }) => path === overload.value.positionIn)?.label } : {}),
    ...(kind === 'form' && takesColumn(control) ? { variables: dataset.value.variables.filter((variable) => ['number', 'integer'].includes(variable.type) && !variable.excluded) } : {}),
    ...(kind === 'model' ? { models: modelsFor(control.path), makers: makersFor(control.path), otherResults: analysisHistory.value.length > 0 } : {}),
  };
}
// What is still to be filled in, said beside the button that runs the analysis.
const isEmpty = (control) => {
  const value = state.value.values[control.path];
  if (kindOf(control) === 'form') return value === undefined || value === null || value === '';
  if (kindOf(control) === 'model') {
    // One whose card was deleted has to be chosen again.
    const ids = [value?.card, value?.cards].flat().filter(Boolean);
    const known = new Set(modelsFor(control.path).map(({ id }) => id));
    return !ids.length || ids.some((id) => !known.has(id));
  }
  return !(value?.column || value?.columns?.length);
};
const missing = computed(() => {
  if (!state.value || !definition.value) return [];
  const slots = formulaControl.value && !formulaEdited.value ? Object.entries(overload.value.formula.slots ?? {}) : [];
  return [
    ...slots.filter(([name]) => ![state.value.slots[name]].flat().filter(Boolean).length).map(([, slot]) => bindingText(slot.label, locale.value)),
    ...(formulaControl.value && formulaEdited.value && !state.value.formula.trim() ? [formulaControl.value.label] : []),
    ...ordered.value.filter((control) => control.required && isEmpty(control)).map((control) => control.label),
  ];
});
const note = computed(() => (missing.value.length ? copy.value.stillNeeded.replace('{fields}', () => missing.value.join(', ')) : ''));
// The longest one shown keeps its room. Leaving the last field takes the note away: a page scrolled to its end would get
// shorter and move the Run button from under the click.
const longestNote = ref('');
watch([note, () => binding.value?.fn, copy], ([text, section, words], [, before, wordsBefore] = []) => {
  if (section !== before || words !== wordsBefore || text.length > longestNote.value.length) longestNote.value = text;
}, { immediate: true });

// The level of the intervals beside the result. The usual one is not kept, so that the settings of a card from before stay the same.
const levelAsked = computed(() => Boolean(binding.value) && asksLevel(binding.value.fn, formula.value));
const setLevel = (value) => setState({ ...state.value, confidence: value === USUAL_LEVEL ? undefined : value });

const fieldId = (path) => 'generated-' + path.replace(/[^\w-]/g, '-');
// What a picker of several columns needs of the binding's `columnKinds`. Terms come from the columns of the chosen model.
const accepts = (reason, variables) => ({ ids: variables.map((variable) => variable.id ?? variable), reason });
function pickerProps(path) {
  const { kind, min, max, order, square } = overload.value.columnKinds[path];
  const first = state.value.values[Object.keys(overload.value.models ?? {})[0]];
  const known = kind === 'terms' ? models.value.find((model) => model.id === first?.card)?.columnIds : null;
  // The covariates are not the treatment or the weights chosen beside them.
  if (overload.value.columns?.[path] === 'frame') {
    const taken = Object.values(state.value.values).map((value) => value?.column).filter(Boolean);
    return { kind, min, max, order, square, accepts: accepts('used', dataset.value.variables.filter(({ id }) => !taken.includes(id))) };
  }
  return { kind, min, max, order, square, accepts: known?.length ? accepts('notInModel', known) : null };
}
const variablesFor = (accepted) => compatibleVariables(dataset.value, scales.value, accepted);

</script>

<template>
  <div class="generated-form" :data-function="binding?.fn">
    <p v-if="loadError" class="error-banner" role="alert">{{ loadError }}</p>
    <p v-else-if="!definition" class="form-hint" aria-busy="true">{{ copy.loading }}</p>
    <template v-else-if="state">
      <div v-if="binding.overloads.length > 1" class="form-field">
        <label :for="fieldId('overload')">{{ copy.overload }}</label>
        <select :id="fieldId('overload')" :value="overloadKey(overload)" @change="chooseOverload($event.target.value)">
          <option v-for="item in binding.overloads" :key="overloadKey(item)" :value="overloadKey(item)">{{ bindingText(item.label, locale) }}</option>
        </select>
      </div>

      <div v-if="overload.solves" class="form-field">
        <label :for="fieldId('solve')">{{ copy.solve }}</label>
        <select :id="fieldId('solve')" :value="solved[0] ?? ''" @change="solveFor($event.target.value)">
          <option v-if="!solved.length" value="" disabled></option>
          <option v-for="paths in overload.solves" :key="paths[0]" :value="paths[0]">{{ solveName(paths) }}</option>
        </select>
      </div>

      <p v-if="onlyData" class="form-hint">{{ copy.onlyData }}</p>
      <!-- A formula: one column picker per slot of the binding's template; written by hand, it takes their place -->
      <div v-if="formulaControl" class="generated-formula" :data-path="formulaControl.path">
        <template v-if="!formulaEdited || predictors">
          <template v-for="(slot, name) in overload.formula.slots" :key="name">
            <ColumnListPicker v-if="slot.multiple" :id="fieldId('slot-' + name)" :kind="slot.kind ?? 'predictors'" :order="slot.order" required :accepts="accepts('scale', variablesFor(slotScales(overloadMetadata, slot)))"
              :label="bindingText(slot.label, locale)" :model-value="state.slots[name] || []" :dataset="dataset" :locale="locale" @update:model-value="updateSlot(name, $event)" />
            <div v-else class="form-field">
              <label :for="fieldId('slot-' + name)">{{ bindingText(slot.label, locale) }}<span aria-hidden="true"> *</span></label>
              <AnalysisVariablePicker :id="fieldId('slot-' + name)" :model-value="state.slots[name] || ''" keeps-other :variables="variablesFor(slotScales(overloadMetadata, slot))"
                :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="copy.chooseColumn" @update:model-value="updateSlot(name, $event)" />
            </div>
          </template>
          <FormulaField v-if="predictors" :id="fieldId(formulaControl.path)" :key="binding.fn + overload.id" :model-value="formula" help="formula" :columns="formulaColumns"
            :build="builtFormula" :choose="(ids) => updateSlot(predictors, ids)" :additions="modelParts(binding.fn).additions" :slopes="modelParts(binding.fn).slopes"
            :factor="({ category }) => Boolean(overload.factorTerms) && category" :coded="(variable) => !overload.factorTerms && isCategory(variable)" @update:model-value="setFormula" />
        </template>
        <template v-else>
          <div class="form-field">
            <label :for="fieldId(formulaControl.path)">{{ formulaControl.label }}<span aria-hidden="true"> *</span></label>
            <input :id="fieldId(formulaControl.path)" type="text" spellcheck="false" :value="unlessTyping(fieldId(formulaControl.path), toTitles(state.formula, formulaColumns))" @change="setState({ ...state, formula: fromTitles($event.target.value, formulaColumns).formula })">
            <small class="form-hint">{{ copy.formulaNames }}</small>
            <ColumnPages v-slot="{ items }" :items="dataset.variables" :locale="locale" height="12rem"><small class="form-hint"><code v-for="variable in items" :key="variable.id" class="generated-name">{{ written(variable.label || variable.name) }}</code></small></ColumnPages>
          </div>
          <button v-if="overload.formula.template" type="button" class="button button-secondary" @click="setState({ ...state, formula: null })">{{ copy.useSlots }}</button>
        </template>
      </div>
      <GeneratedControl v-for="control in tiers.basic" :key="overload.id + control.path" v-bind="controlProps(control)" @update="update(control.path, $event)" />

      <!-- Category order and event values (rStats.js `levels`) of the chosen columns -->
      <fieldset v-if="levels.length" class="generated-levels">
        <legend>{{ copy.levels }}</legend>
        <div v-for="entry in levels.filter((item) => !item.linked)" :key="entry.columnId" class="form-field">
          <!-- Where the whole order counts, every category is shown and can be moved. -->
          <template v-if="entry.meaning === 'ordered' && entry.levels?.length > 2">
            <p class="generated-level-order">{{ orderLabel(entry) }}</p>
            <SortableList :items="entry.levels" :item-key="String" :item-label="String" :label="orderLabel(entry)" :locale="locale" numbered @move="(from, to) => moveLevel(entry, from, to)">
              <template #default="{ item: level }"><span>{{ level }}</span></template>
            </SortableList>
            <p v-if="entry.differs" class="form-hint order-differs">{{ O('order.differs') }} <button type="button" class="ui-button ui-button--text" @click="followColumn(entry)">{{ O('order.follow') }}</button></p>
          </template>
          <template v-else>
          <label :for="fieldId('levels-' + entry.columnId)">{{ (entry.event ? copy.eventValue : copy.firstLevel).replace('{column}', entry.variable.label || entry.variable.name) }}</label>
          <select :id="fieldId('levels-' + entry.columnId)" :value="String(entry.levels?.[entry.event ? 1 : 0] ?? '')"
            @change="updateLevels(entry.columnId, entry.event
              ? [entry.candidates.find((value) => String(value) !== $event.target.value), entry.candidates.find((value) => String(value) === $event.target.value)]
              : [entry.candidates.find((value) => String(value) === $event.target.value), ...entry.candidates.filter((value) => String(value) !== $event.target.value)])">
            <option v-for="value in entry.candidates" :key="String(value)" :value="String(value)">{{ value }}</option>
          </select>
          </template>
        </div>
      </fieldset>

      <NumberField v-if="levelAsked" :id="fieldId('confidence')" :model-value="state.confidence ?? USUAL_LEVEL" label="confidenceLevel" help="confidence" :min="0.5" :max="0.9999" :step="0.01" level @update:model-value="setLevel" />

      <MoreOptions v-if="hasMore" class="generated-options">
        <div v-if="formulaControl && !formulaEdited && !predictors" class="generated-write-formula">
          <p v-if="formula" class="form-hint generated-formula-preview"><code>{{ formula }}</code></p>
          <button type="button" class="ui-button ui-button--text" @click="setState({ ...state, formula: formula })">{{ copy.editFormula }}</button>
        </div>
        <GeneratedControl v-for="control in tiers.more" :key="overload.id + control.path" v-bind="controlProps(control)" @update="update(control.path, $event)" />
        <MoreOptions v-if="tiers.tuning.length" class="generated-tuning" :title="copy.tuning">
          <GeneratedControl v-for="control in tiers.tuning" :key="overload.id + control.path" v-bind="controlProps(control)" @update="update(control.path, $event)" />
        </MoreOptions>
      </MoreOptions>
      <!-- Below the button: above it, the line would move the button from under the click that leaves the last field. -->
      <Teleport defer to="#run-note"><div v-if="longestNote" class="generated-note"><p aria-hidden="true">{{ longestNote }}</p><p v-if="note" class="generated-missing" role="status">{{ note }}</p></div></Teleport>
    </template>
  </div>
</template>

<style scoped>
.generated-note { display: grid; margin: 8px 0 0; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
.generated-note p { grid-area: 1 / 1; margin: 0; }
.generated-note p[aria-hidden] { visibility: hidden; }
</style>
