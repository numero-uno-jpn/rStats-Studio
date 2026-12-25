<script setup>
// The values of a result to add to the data as columns (analyses/result-columns.js): which ones, and their names.
import { computed, nextTick, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { resultColumnText, whatText } from '../i18n/result-columns.js';
import { freeName } from '../services/transforms/reshape.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  offer: { type: Object, default: null }, // resultColumns(record)
  dataset: { type: Object, required: true },
  nameProblem: { type: Function, required: true },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['add', 'close']);
const T = computed(() => resultColumnText(props.locale));
const element = ref(null);
const columns = ref([]); // [{ output, chosen, name }]
const asked = ref(false); // problems are told once "Add" was pressed
const unused = computed(() => props.dataset.rows.length - (props.offer?.rowCount ?? 0));
const chosen = computed(() => columns.value.filter((column) => column.chosen));
function problemOf(column) {
  if (!column.chosen) return '';
  const name = column.name.trim();
  if (!name) return T.value('nameEmpty');
  if (chosen.value.some((other) => other !== column && other.name.trim() === name)) return createTranslator(props.locale)('duplicateName');
  return props.nameProblem(name);
}

watch(() => props.open, async (open) => {
  if (open) {
    const used = new Set(props.dataset.variables.flatMap(({ name, label }) => [name, label]));
    columns.value = (props.offer?.outputs ?? []).map((output) => ({ output, chosen: output.chosen, name: freeName(output.name, used) }));
    asked.value = false;
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    element.value?.querySelector('input')?.focus();
  } else if (element.value?.open) element.value.close();
});
async function add() {
  asked.value = true;
  if (chosen.value.length && !chosen.value.some(problemOf)) {
    emit('add', chosen.value.map(({ output, name }) => ({ output, name: name.trim() })));
    return;
  }
  await nextTick();
  (element.value?.querySelector('[aria-invalid="true"]') ?? element.value?.querySelector('input'))?.focus();
}
</script>

<template>
  <dialog ref="element" class="result-columns-dialog m-auto w-[min(40rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="result-columns-title" @cancel.prevent="emit('close')">
    <form v-if="open" class="flex h-[min(34rem,85vh)] flex-col gap-3 p-6" @submit.prevent="add">
      <h2 id="result-columns-title" class="m-0 text-xl font-bold leading-snug">{{ T('title') }}</h2>
      <p class="m-0 ui-help">{{ T('intro') }}</p>
      <ul class="m-0 min-h-0 flex-1 list-none overflow-auto rounded-md border border-line p-0">
        <li v-for="(column, index) in columns" :key="column.output.id" class="result-columns-item flex flex-col gap-2 border-b border-line p-3" :data-output="column.output.id">
          <label class="flex min-h-11 items-center gap-2 text-base font-bold"><input v-model="column.chosen" type="checkbox"> {{ whatText(locale, column.output) }}</label>
          <p v-if="column.output.what !== 'component'" class="m-0 ui-help">{{ T('what.' + column.output.what + '.note') }}</p>
          <p v-if="column.output.found === false" class="m-0 text-sm" role="status">{{ T('noOutlier') }}</p>
          <label v-if="column.chosen" class="flex flex-wrap items-center gap-2 text-base">{{ T('name') }}
            <input v-model="column.name" class="ui-input min-h-11 min-w-0 flex-1 text-base" type="text" :aria-invalid="asked && problemOf(column) ? 'true' : 'false'" :aria-describedby="asked && problemOf(column) ? 'result-column-problem-' + index : undefined"></label>
          <p v-if="asked && problemOf(column)" :id="'result-column-problem-' + index" class="m-0 text-sm text-danger" role="alert">{{ problemOf(column) }}</p>
        </li>
      </ul>
      <p v-if="unused > 0" class="m-0 text-sm" role="status">{{ T(chosen.some(({ output }) => output.elsewhere !== undefined) ? 'unusedMarked' : 'unused', { n: unused }) }}</p>
      <p v-if="asked && !chosen.length" class="m-0 text-sm text-danger" role="alert">{{ T('chooseOne') }}</p>
      <div class="flex flex-wrap justify-between gap-2">
        <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ T('close') }}</button>
        <button type="submit" class="result-columns-add ui-button ui-button--primary">{{ T('add') }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.result-columns-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); }
.result-columns-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
.result-columns-item:last-child { border-bottom: 0; }
</style>
