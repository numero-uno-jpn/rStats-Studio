<script setup>
// "Match columns" for a card that cannot run on the current data as it is (blocked or other data;
// docs/NOTEBOOK_DATA_CHANGES.ja.md §7.5): each column the card used gets a column of the current data,
// same names proposed first. The caller runs the analysis as a new card with the mapped settings.
import { computed, nextTick, ref, watch } from 'vue';
import { cardStatusMessages } from '../i18n/app-copy.js';
import { FORMULA_SECTIONS } from '../services/column-mapping.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  record: { type: Object, default: null },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  typeLabel: { type: Function, default: (variable) => variable?.type ?? '' },
});
const emit = defineEmits(['apply', 'close']);
const copy = computed(() => cardStatusMessages[props.locale] || cardStatusMessages.en);
const element = ref(null);
const choices = ref({});

// The columns the card used, as they were when it was made.
const usedColumns = computed(() => {
  const created = props.record?.inputSnapshot?.dataset?.variables || [];
  const ids = props.record?.dependencies?.datasetWide ? null : new Set(props.record?.dependencies?.columnIds || []);
  return created.filter((variable) => !ids || ids.has(variable.id));
});
const currentColumns = computed(() => props.dataset.variables.filter((variable) => !variable.excluded));
const complete = computed(() => usedColumns.value.every((variable) => choices.value[variable.id]));
const formulaNote = computed(() => Boolean(props.record && (FORMULA_SECTIONS[props.record.section] || String(props.record.options?.regressionFormula || '').trim() || String(props.record.options?.ordinalFormula || '').trim())));

watch(() => props.open, async (open) => {
  if (open) {
    choices.value = Object.fromEntries(usedColumns.value.map((variable) => [
      variable.id, currentColumns.value.find((current) => current.name === variable.name)?.id ?? '',
    ]));
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    element.value?.querySelector('select')?.focus();
  } else if (element.value?.open) {
    element.value.close();
  }
});

function apply() {
  if (!complete.value) return;
  emit('apply', new Map(Object.entries(choices.value)));
}
</script>

<template>
  <dialog ref="element" class="column-mapping-dialog m-auto w-[min(40rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="column-mapping-title" @cancel.prevent="emit('close')">
    <form v-if="open && record" class="flex max-h-[85vh] flex-col gap-3 p-6" @submit.prevent="apply">
      <h2 id="column-mapping-title" class="m-0 text-xl font-bold leading-snug">{{ copy.mappingTitle }}</h2>
      <p class="m-0 ui-help">{{ copy.mappingIntro }}</p>
      <div class="min-h-0 overflow-auto rounded-md border border-line">
        <table class="w-full border-collapse text-sm">
          <thead class="bg-surface-2"><tr><th scope="col" class="px-3 py-2 text-left">{{ copy.mappingCreated }}</th><th scope="col" class="px-3 py-2 text-left">{{ copy.mappingCurrent }}</th></tr></thead>
          <tbody>
            <tr v-for="variable in usedColumns" :key="variable.id" class="border-t border-line" :data-column="variable.name">
              <th scope="row" class="px-3 py-2 text-left font-normal"><strong>{{ variable.name }}</strong> <small class="text-fg-muted">{{ typeLabel(variable) }}</small></th>
              <td class="px-3 py-2">
                <label class="sr-only" :for="'column-map-' + variable.id">{{ copy.mappingCurrent }}: {{ variable.name }}</label>
                <select :id="'column-map-' + variable.id" v-model="choices[variable.id]" class="ui-input w-full">
                  <option value="">{{ copy.mappingNone }}</option>
                  <option v-for="current in currentColumns" :key="current.id" :value="current.id">{{ current.name }}</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="formulaNote" class="m-0 ui-help">{{ copy.mappingFormula }}</p>
      <p v-if="!complete" class="m-0 text-sm" role="status">{{ copy.mappingIncomplete }}</p>
      <div class="flex justify-end gap-2">
        <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ copy.cancel }}</button>
        <button type="submit" class="ui-button ui-button--primary column-mapping-run" :disabled="!complete">{{ copy.mappingRun }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.column-mapping-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); }
.column-mapping-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
</style>
