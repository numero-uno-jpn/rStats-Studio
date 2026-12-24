<script setup>
// The settings form of a generated analysis (section `rs:<function name>`), drawn from rstats-ui's metadata
// (guide §9 "other frameworks"): the controls of the chosen overload, their localized labels and help, and
// the conditions under which they show. Columns, the data and fitted models are chosen with Studio's own
// pickers (form-state.js keeps references to them). The state lives in the option `generatedForms`.
import { computed, inject, ref, toRaw, watch } from 'vue';
import { getVisibleUiControls, resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import AnalysisVariablePicker from '../components/AnalysisVariablePicker.vue';
import ColumnListPicker from '../components/ColumnListPicker.vue';
import FormField from '../components/fields/FormField.vue';
import MoreOptions from '../components/fields/MoreOptions.vue';
import GeneratedField from './GeneratedField.vue';
import HelpText from './HelpText.vue';
import ModelListPicker from './ModelListPicker.vue';
import SortableList from '../components/SortableList.vue';
import { usedRows } from '../services/used-rows.js';
import { generatedMessages } from '../i18n/app-copy.js';
import { bindingFor, bindingText } from './catalog.js';
import {
  compatibleVariables, controlKind, createFormState, formulaNames, levelEntries, modelSpec, overloadBinding, overloadKey, slotScales, stateFormula, variableScales,
} from './form-state.js';
import { functionMetadata, notebookModels } from './run.js';
import { loadUiManifest, loadUiTranslator } from './ui-metadata.js';

const { analysisHistory, dataset, generatedForms, locale, section } = inject('analysisContext');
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
    loadError.value = error.message || String(error);
  }
}, { immediate: true });

const state = computed(() => generatedForms.value?.[section.value] ?? null);
const overload = computed(() => binding.value && overloadBinding(binding.value, state.value?.overloadId));
const definition = computed(() => loaded.value && overload.value
  ? resolveUiDefinition(loaded.value.manifest, binding.value.fn, overload.value.id, loaded.value.translator) : null);
const overloadMetadata = computed(() => loaded.value && functionMetadata(loaded.value.manifest, binding.value.fn)?.overloads.find((item) => item.id === overload.value.id));

// The state is plain JSON data (a card keeps it with structuredClone; reactive copies cannot be cloned).
function setState(next) {
  generatedForms.value = { ...toRaw(generatedForms.value), [section.value]: JSON.parse(JSON.stringify(next)) };
}
// A new form (or one for another overload) starts from the overload's documented defaults.
watch(definition, (current) => {
  if (current && (!state.value || state.value.overloadId !== overloadKey(overload.value))) setState(createFormState(current, overload.value));
}, { immediate: true });

function chooseOverload(id) {
  if (!loaded.value) return;
  const next = overloadBinding(binding.value, id);
  setState(createFormState(resolveUiDefinition(loaded.value.manifest, binding.value.fn, next.id, loaded.value.translator), next));
}
const update = (path, value) => setState({ ...state.value, values: { ...state.value.values, [path]: value } });
const updateSlot = (slot, value) => setState({ ...state.value, slots: { ...state.value.slots, [slot]: value } });
const updateLevels = (columnId, levels) => setState({ ...state.value, levels: { ...state.value.levels, [columnId]: levels } });
const orderLabel = (entry) => copy.value.levelOrder.replace('{column}', entry.variable.label || entry.variable.name);
function moveLevel(entry, from, to) {
  const order = [...entry.levels];
  order.splice(to, 0, ...order.splice(from, 1));
  updateLevels(entry.columnId, order);
}

// The categories to choose from are those of the calculation: without the missing codes and the rows left out.
const used = computed(() => ({ ...dataset.value, rows: usedRows(dataset.value) }));
const names = computed(() => formulaNames(dataset.value.allVariables ?? dataset.value.variables));
const scales = computed(() => variableScales(dataset.value));
const formula = computed(() => (state.value && overload.value ? stateFormula(state.value, overload.value, names.value, used.value) : ''));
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
  return getVisibleUiControls(definition.value, state.value.values, context ? { fitClass: context.fitClass } : {})
    .filter((control) => control.widget !== 'group' && !hidden.has(control.path) && controlKind(control, overload.value) !== 'levels')
    .filter((control) => !control.requiresAdapter || controlKind(control, overload.value) !== 'form' || control.widget === 'record-input');
});
// The function's arguments first, then the options chosen as columns (weights, IDs).
const mainControls = computed(() => controls.value.filter((control) => !control.path.startsWith('options.') || controlKind(control, overload.value) !== 'form')
  .sort((a, b) => Number(a.path.startsWith('options.')) - Number(b.path.startsWith('options.'))));
const optionControls = computed(() => controls.value.filter((control) => !mainControls.value.includes(control)));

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
    <p v-else-if="!definition" class="form-hint">{{ copy.loading }}</p>
    <template v-else-if="state">
      <div v-if="binding.overloads.length > 1" class="form-field">
        <label :for="fieldId('overload')">{{ copy.overload }}</label>
        <select :id="fieldId('overload')" :value="overloadKey(overload)" @change="chooseOverload($event.target.value)">
          <option v-for="item in binding.overloads" :key="overloadKey(item)" :value="overloadKey(item)">{{ bindingText(item.label, locale) }}</option>
        </select>
      </div>

      <template v-for="control in mainControls" :key="control.path">
        <!-- A formula: one column picker per slot of the binding's template, and the formula they build -->
        <fieldset v-if="controlKind(control, overload) === 'formula'" class="generated-formula">
          <legend>{{ control.label }}</legend>
          <template v-if="!formulaEdited">
            <template v-for="(slot, name) in overload.formula.slots" :key="name">
            <ColumnListPicker v-if="slot.multiple" :id="fieldId('slot-' + name)" :kind="slot.kind ?? 'predictors'" :order="slot.order" :accepts="accepts('scale', variablesFor(slotScales(overloadMetadata, slot)))"
              :label="bindingText(slot.label, locale)" :model-value="state.slots[name] || []" :dataset="dataset" :locale="locale" @update:model-value="updateSlot(name, $event)" />
            <div v-else class="form-field">
              <label :for="fieldId('slot-' + name)">{{ bindingText(slot.label, locale) }}</label>
              <AnalysisVariablePicker :id="fieldId('slot-' + name)" :model-value="state.slots[name] || ''" keeps-other :variables="variablesFor(slotScales(overloadMetadata, slot))"
                :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="copy.chooseColumn" @update:model-value="updateSlot(name, $event)" />
            </div>
            </template>
            <p class="form-hint generated-formula-preview"><code>{{ formula || copy.formulaIncomplete }}</code></p>
            <button type="button" class="button button-secondary" @click="setState({ ...state, formula: formula })">{{ copy.editFormula }}</button>
          </template>
          <template v-else>
            <div class="form-field">
              <label :for="fieldId(control.path)">{{ control.label }}</label>
              <input :id="fieldId(control.path)" type="text" spellcheck="false" :value="state.formula" @change="setState({ ...state, formula: $event.target.value })">
              <small class="form-hint">{{ copy.formulaNames }} <code v-for="variable in dataset.variables" :key="variable.id" class="generated-name">{{ names.get(variable.id) }}</code></small>
            </div>
            <button v-if="overload.formula.template" type="button" class="button button-secondary" @click="setState({ ...state, formula: null })">{{ copy.useSlots }}</button>
          </template>
        </fieldset>

        <!-- An argument the user types (a probability, a number of clusters, ...) -->
        <GeneratedField v-else-if="controlKind(control, overload) === 'form'" :control="control" :fn="binding.fn" :value="state.values[control.path]"
          :field-id="fieldId(control.path)" :engine-default="copy.engineDefault" @update="update(control.path, $event)" />
        <!-- Several columns: what they are and how many the function needs come from the binding's `columnKinds` -->
        <ColumnListPicker v-else-if="overload.columnKinds?.[control.path]" :id="fieldId(control.path)" v-bind="pickerProps(control.path)" :data-path="control.path" :label="control.label" :required="control.required"
          :model-value="state.values[control.path]?.columns || []" :dataset="dataset" :locale="locale" @update:model-value="update(control.path, $event.length ? { columns: $event } : undefined)">
          <template v-if="control.help" #help><HelpText :text="control.help" /></template>
        </ColumnListPicker>
        <FormField v-else :id="fieldId(control.path)" :label="control.label" :required="Boolean(control.required)" :data-path="control.path">
          <template v-if="control.help" #tip><HelpText :text="control.help" /></template>
          <!-- A column's values or a column name -->
          <AnalysisVariablePicker v-if="['values', 'name'].includes(controlKind(control, overload))" :id="fieldId(control.path)"
            :model-value="state.values[control.path]?.column || ''" keeps-other :variables="variablesFor(overload.scales?.[control.path] ?? control.acceptedScales)" :dataset="dataset" :locale="locale"
            :allow-empty="true" :empty-label="copy.chooseColumn" @update:model-value="update(control.path, $event ? { column: $event } : undefined)" />
          <!-- The formula of an overload with no template is written in the text field from the start (see below). -->
          <p v-else-if="controlKind(control, overload) === 'data'" :id="fieldId(control.path)" class="generated-data">{{ copy.currentData }}</p>
          <template v-else-if="controlKind(control, overload) === 'model'">
            <ModelListPicker v-if="modelSpec(overload, control.path).multiple" :id="fieldId(control.path)" :label="control.label" :model-value="state.values[control.path]?.cards || []" :models="modelsFor(control.path)" :locale="locale"
              @update:model-value="update(control.path, $event.length ? { cards: $event } : undefined)" />
            <select v-else :id="fieldId(control.path)" :value="state.values[control.path]?.card || ''" @change="update(control.path, $event.target.value ? { card: $event.target.value } : undefined)">
              <option value="">{{ copy.chooseModel }}</option>
              <option v-for="model in modelsFor(control.path)" :key="model.id" :value="model.id">{{ model.label }}</option>
            </select>
            <small v-if="!modelsFor(control.path).length" class="form-hint">{{ copy.noModels.replace('{kinds}', modelSpec(overload, control.path).kinds.join(', ')) }}</small>
          </template>
        </FormField>
      </template>

      <!-- Category order and event values (rStats.js `levels`) of the chosen columns -->
      <fieldset v-if="levels.length" class="generated-levels">
        <legend>{{ copy.levels }}</legend>
        <div v-for="entry in levels.filter((item) => !item.linked)" :key="entry.columnId" class="form-field">
          <!-- Where the whole order counts, every category is shown and can be moved. -->
          <template v-if="entry.meaning === 'ordered' && entry.levels?.length > 2">
            <p class="generated-level-order">{{ orderLabel(entry) }}</p>
            <SortableList :items="entry.levels" :item-key="String" :item-label="String" :label="orderLabel(entry)" :locale="locale" @move="(from, to) => moveLevel(entry, from, to)">
              <template #default="{ item: level, index }"><span>{{ index + 1 }}. {{ level }}</span></template>
            </SortableList>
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

      <MoreOptions v-if="optionControls.length" class="generated-options" :title="copy.options">
        <GeneratedField v-for="control in optionControls" :key="control.path" :control="control" :fn="binding.fn" :value="state.values[control.path]"
          :field-id="fieldId(control.path)" :engine-default="copy.engineDefault" @update="update(control.path, $event)" />
      </MoreOptions>
    </template>
  </div>
</template>
