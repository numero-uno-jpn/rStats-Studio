<script setup>
// The settings form of a generated analysis (section `rs:<function name>`), drawn from rstats-ui's metadata
// (guide §9 "other frameworks"): the controls of the chosen overload, their localized labels and help, and
// the conditions under which they show. Columns, the data and fitted models are chosen with Studio's own
// pickers (form-state.js keeps references to them). The state lives in the option `generatedForms`.
import { computed, inject, ref, toRaw, watch } from 'vue';
import { getVisibleUiControls, resolveUiDefinition, splitUiInlineCode } from '@numero-uno-jpn/rstats-ui';
import AnalysisVariablePicker from '../components/AnalysisVariablePicker.vue';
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

const names = computed(() => formulaNames(dataset.value.variables));
const scales = computed(() => variableScales(dataset.value));
const formula = computed(() => (state.value && overload.value ? stateFormula(state.value, overload.value, names.value) : ''));
const formulaEdited = computed(() => typeof state.value?.formula === 'string');
const models = computed(() => notebookModels(analysisHistory.value, locale.value));
const modelsFor = (path) => models.value.filter((item) => modelSpec(overload.value, path).kinds.includes(item.fitClass));
const levels = computed(() => (state.value && overloadMetadata.value ? levelEntries(overloadMetadata.value, overload.value, state.value, dataset.value) : []));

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
const help = (text) => splitUiInlineCode(text || '');
const choicesOf = (control) => control.choices ?? (control.options ?? control.acceptedValues ?? []).map((value) => ({ value }));
const variablesFor = (accepted) => compatibleVariables(dataset.value, scales.value, accepted);
const isOptional = (control) => !control.required;

// Values of the free-form inputs (arrays, unions, tuples, records): JSON, or text for a union.
const textOf = (value) => (value === undefined || value === null ? '' : typeof value === 'string' ? value : JSON.stringify(value));
function parseText(control, text) {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  try { return JSON.parse(trimmed); } catch { /* not JSON */ }
  if (control.widget === 'array-input' || control.widget === 'numeric-vector-input') {
    const parts = trimmed.split(/[\s,;]+/).filter(Boolean);
    return parts.every((part) => Number.isFinite(Number(part))) ? parts.map(Number) : parts;
  }
  return trimmed;
}
const numberOf = (text) => (text === '' ? undefined : Number(text));
const choiceValue = (control, text) => choicesOf(control).find((choice) => String(choice.value) === text)?.value;
</script>

<template>
  <div class="generated-form" :data-function="binding?.fn">
    <p v-if="loadError" class="error-banner" role="alert">{{ loadError }}</p>
    <p v-else-if="!definition" class="form-hint">{{ copy.loading }}</p>
    <template v-else-if="state">
      <p class="form-hint generated-source">{{ copy.source.replace('{fn}', binding.fn) }}</p>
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
            <div v-for="(slot, name) in overload.formula.slots" :key="name" class="form-field">
              <label :for="fieldId('slot-' + name)">{{ bindingText(slot.label, locale) }}</label>
              <select v-if="slot.multiple" :id="fieldId('slot-' + name)" multiple :value="state.slots[name] || []"
                @change="updateSlot(name, [...$event.target.selectedOptions].map((option) => option.value))">
                <option v-for="variable in variablesFor(slotScales(overloadMetadata, slot))" :key="variable.id" :value="variable.id">{{ variable.label || variable.name }}</option>
              </select>
              <AnalysisVariablePicker v-else :id="fieldId('slot-' + name)" :model-value="state.slots[name] || ''" :variables="variablesFor(slotScales(overloadMetadata, slot))"
                :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="copy.chooseColumn" @update:model-value="updateSlot(name, $event)" />
            </div>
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

        <div v-else class="form-field" :data-path="control.path">
          <label :for="fieldId(control.path)">{{ control.label }}<span v-if="control.required" aria-hidden="true"> *</span></label>
          <!-- A column's values or a column name -->
          <AnalysisVariablePicker v-if="['values', 'name'].includes(controlKind(control, overload))" :id="fieldId(control.path)"
            :model-value="state.values[control.path]?.column || ''" :variables="variablesFor(overload.scales?.[control.path] ?? control.acceptedScales)" :dataset="dataset" :locale="locale"
            :allow-empty="true" :empty-label="copy.chooseColumn" @update:model-value="update(control.path, $event ? { column: $event } : undefined)" />
          <select v-else-if="['names', 'matrix'].includes(controlKind(control, overload))" :id="fieldId(control.path)" multiple :value="state.values[control.path]?.columns || []"
            @change="update(control.path, $event.target.selectedOptions.length ? { columns: [...$event.target.selectedOptions].map((option) => option.value) } : undefined)">
            <option v-for="variable in dataset.variables" :key="variable.id" :value="variable.id">{{ variable.label || variable.name }}</option>
          </select>
          <!-- The formula of an overload with no template is written in the text field from the start (see below). -->
          <p v-else-if="controlKind(control, overload) === 'data'" :id="fieldId(control.path)" class="generated-data">{{ copy.currentData }}</p>
          <template v-else-if="controlKind(control, overload) === 'model'">
            <select v-if="modelSpec(overload, control.path).multiple" :id="fieldId(control.path)" multiple :value="state.values[control.path]?.cards || []"
              @change="update(control.path, $event.target.selectedOptions.length ? { cards: [...$event.target.selectedOptions].map((option) => option.value) } : undefined)">
              <option v-for="model in modelsFor(control.path)" :key="model.id" :value="model.id">{{ model.label }}</option>
            </select>
            <select v-else :id="fieldId(control.path)" :value="state.values[control.path]?.card || ''" @change="update(control.path, $event.target.value ? { card: $event.target.value } : undefined)">
              <option value="">{{ copy.chooseModel }}</option>
              <option v-for="model in modelsFor(control.path)" :key="model.id" :value="model.id">{{ model.label }}</option>
            </select>
            <small v-if="!modelsFor(control.path).length" class="form-hint">{{ copy.noModels.replace('{kinds}', modelSpec(overload, control.path).kinds.join(', ')) }}</small>
          </template>
          <small v-if="control.help" class="form-hint"><template v-for="(part, index) in help(control.help)" :key="index"><code v-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template></small>
        </div>
      </template>

      <!-- Category order and event values (rStats.js `levels`) of the chosen columns -->
      <fieldset v-if="levels.length" class="generated-levels">
        <legend>{{ copy.levels }}</legend>
        <div v-for="entry in levels" :key="entry.columnId" class="form-field">
          <label :for="fieldId('levels-' + entry.columnId)">{{ (entry.meaning === 'binary' ? copy.eventValue : copy.firstLevel).replace('{column}', entry.variable.label || entry.variable.name) }}</label>
          <select :id="fieldId('levels-' + entry.columnId)" :value="String(entry.levels?.[entry.meaning === 'binary' ? 1 : 0] ?? '')"
            @change="updateLevels(entry.columnId, entry.meaning === 'binary'
              ? [entry.candidates.find((value) => String(value) !== $event.target.value), entry.candidates.find((value) => String(value) === $event.target.value)]
              : [entry.candidates.find((value) => String(value) === $event.target.value), ...entry.candidates.filter((value) => String(value) !== $event.target.value)])">
            <option v-for="value in entry.candidates" :key="String(value)" :value="String(value)">{{ value }}</option>
          </select>
        </div>
      </fieldset>

      <details v-if="optionControls.length" class="analysis-advanced-options generated-options">
        <summary>{{ copy.options }}</summary>
        <div v-for="control in optionControls" :key="control.path" class="form-field" :data-path="control.path">
          <label v-if="control.widget === 'checkbox'" class="checkbox-field">
            <input :id="fieldId(control.path)" type="checkbox" :checked="state.values[control.path] === true" @change="update(control.path, $event.target.checked)"> {{ control.label }}
          </label>
          <template v-else>
            <label :for="fieldId(control.path)">{{ control.label }}<span v-if="control.required" aria-hidden="true"> *</span></label>
            <select v-if="control.widget === 'select'" :id="fieldId(control.path)" :value="textOf(state.values[control.path])" @change="update(control.path, choiceValue(control, $event.target.value))">
              <option v-if="isOptional(control) && control.defaultValue === undefined" value="">{{ copy.engineDefault }}</option>
              <option v-for="choice in choicesOf(control)" :key="String(choice.value)" :value="String(choice.value)">{{ choice.label ?? choice.value }}</option>
            </select>
            <input v-else-if="control.widget === 'number-input'" :id="fieldId(control.path)" type="number" step="any" :min="control.min" :max="control.max"
              :value="state.values[control.path] ?? ''" @change="update(control.path, numberOf($event.target.value))">
            <input v-else :id="fieldId(control.path)" type="text" spellcheck="false" :value="textOf(state.values[control.path])"
              @change="update(control.path, parseText(control, $event.target.value))">
          </template>
          <small v-if="control.help" class="form-hint"><template v-for="(part, index) in help(control.help)" :key="index"><code v-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template></small>
        </div>
      </details>
    </template>
  </div>
</template>
