<script setup>
// One control of a generated form, whatever fills it: typed, a column, several columns, a fitted model of the log.
// GeneratedForm.vue decides which are shown and where; folded ones report to "More settings" that they were changed.
import { computed, inject, onBeforeUnmount, ref, watchEffect } from 'vue';
import AnalysisVariablePicker from '../components/AnalysisVariablePicker.vue';
import ColumnListPicker from '../components/ColumnListPicker.vue';
import FormField from '../components/fields/FormField.vue';
import { browserText } from '../i18n/analysis-browser.js';
import GeneratedField from './GeneratedField.vue';
import HelpText from './HelpText.vue';
import { helpOf } from './help.js';
import ModelListPicker from './ModelListPicker.vue';
import { controlKind, modelSpec, takesColumn } from './form-state.js';

const props = defineProps({
  control: { type: Object, required: true },
  overload: { type: Object, required: true },
  fn: { type: String, required: true },
  value: { default: undefined },
  fieldId: { type: String, required: true },
  copy: { type: Object, required: true },
  // Of a field of several columns (GeneratedForm.vue pickerProps), of a field of one column, of a fitted model.
  picker: { type: Object, default: null },
  variables: { type: Array, default: () => [] },
  models: { type: Array, default: () => [] },
  makers: { type: Array, default: () => [] }, // [{ section, name }]: the analyses that make such a model
  otherResults: { type: Boolean, default: false }, // the log has results, though none for this field
  columnsFrom: { type: String, default: '' }, // the field whose columns are offered here, when there is one
});
const emit = defineEmits(['update']);
const { dataset, locale } = inject('analysisContext');
const openAnalysis = inject('openAnalysis', null);
const kind = computed(() => controlKind(props.control, props.overload));
const required = computed(() => Boolean(props.control.required));
const help = computed(() => helpOf(props.control, props.fn, locale.value));
const update = (value) => emit('update', value);
// A model is chosen from the results of the log. While there is none to choose, the field says how to get one instead of
// showing an empty list. A choice whose card was deleted stays in sight, so that it can be taken back.
const multiple = computed(() => Boolean(modelSpec(props.overload, props.control.path)?.multiple));
const chosenModels = computed(() => (kind.value === 'model' ? [props.value?.card, props.value?.cards].flat().filter(Boolean) : []));
const goneModels = computed(() => chosenModels.value.filter((id) => !props.models.some((model) => model.id === id)));
const plainErrors = computed(() => props.models.some(({ id, robust }) => robust && chosenModels.value.includes(id)));
const nothingToChoose = computed(() => (kind.value === 'model' ? !props.models.length && !goneModels.value.length
  : kind.value === 'position' && !props.variables.length && !props.value));
const noModelsText = computed(() => (!required.value ? props.copy.noModelsOptional : props.otherResults ? props.copy.noModelsUsable : props.copy.noModels));
const shownMakers = ref(4); // the usual ones come first in the bindings

const more = inject('moreOptions', null);
if (more && kind.value !== 'form') {
  const key = Symbol(props.fieldId);
  watchEffect(() => more.set(key, { label: props.control.label, changed: Boolean(props.value), reset: () => update(undefined) }));
  onBeforeUnmount(() => more.remove(key));
}
</script>

<template>
  <GeneratedField v-if="kind === 'form'" :control="control" :fn="fn" :value="value" :field-id="fieldId" :engine-default="copy.engineDefault" :optional="copy.optional" :variables="variables" :ways="takesColumn(control) && variables.length ? { typed: copy.typed, column: copy.fromColumn, choose: copy.chooseColumn } : null" @update="update" />
  <ColumnListPicker v-else-if="picker" :id="fieldId" v-bind="picker" foldable :data-path="control.path" :label="control.label" :required="required"
    :model-value="value?.columns || []" :dataset="dataset" :locale="locale" @update:model-value="update($event.length ? { columns: $event } : undefined)">
    <template v-if="help.what" #help><HelpText :text="help.what" /></template>
  </ColumnListPicker>
  <FormField v-else :id="fieldId" :label="control.label" :required="required" :group="nothingToChoose" :advice-text="help.advice" :data-path="control.path">
    <template v-if="help.what" #tip><HelpText :text="help.what" /></template>
    <p v-if="nothingToChoose && kind === 'position'" class="option-field-note">{{ copy.columnsFirst.replace('{field}', () => columnsFrom) }}</p>
    <AnalysisVariablePicker v-else-if="['values', 'name', 'position'].includes(kind)" :id="fieldId" :model-value="value?.column || ''" keeps-other :variables="variables" :dataset="dataset" :locale="locale"
      :allow-empty="true" :empty-label="required ? copy.chooseColumn : copy.noColumn" @update:model-value="update($event ? { column: $event } : undefined)" />
    <template v-else-if="kind === 'model'">
      <ModelListPicker v-if="multiple && !nothingToChoose" :gone-label="copy.modelGone" :id="fieldId" :label="control.label" :model-value="value?.cards || []" :models="models" :locale="locale"
        @update:model-value="update($event.length ? { cards: $event } : undefined)" />
      <select v-else-if="!nothingToChoose" :id="fieldId" :value="value?.card || ''" @change="update($event.target.value ? { card: $event.target.value } : undefined)">
        <option value="">{{ copy.chooseModel }}</option>
        <option v-if="goneModels.length" :value="goneModels[0]" disabled>{{ copy.modelGone }}</option>
        <option v-for="model in models" :key="model.id" :value="model.id">{{ model.label }}</option>
      </select>
      <p v-if="plainErrors" class="option-field-note generated-plain-errors">{{ browserText(locale, 'plainErrors') }}</p>
      <div v-if="!models.length" class="generated-makers">
        <p class="option-field-note">{{ noModelsText }}</p>
        <ul><li v-for="maker in makers.slice(0, shownMakers)" :key="maker.section"><button type="button" class="ui-button ui-button--text" @click="openAnalysis?.(maker.section)">{{ maker.name }}</button></li>
          <li v-if="makers.length > shownMakers"><button type="button" class="ui-button ui-button--text" @click="shownMakers = makers.length">{{ copy.moreMakers.replace('{n}', makers.length - shownMakers) }}</button></li></ul>
      </div>
    </template>
  </FormField>
</template>

<style scoped>
.generated-makers ul { display: flex; flex-wrap: wrap; gap: 0 16px; margin: 0; padding: 0; list-style: none; }
</style>
