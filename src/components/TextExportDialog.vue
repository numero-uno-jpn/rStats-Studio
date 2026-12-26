<script setup>
// "Export to a text file" of the Data menu: the format, and what a file of that format does not keep.
import { computed, nextTick, ref, watch } from 'vue';
import { exportRowNamesLabels } from '../i18n/app-copy.js';
import { dataFileText } from '../i18n/data-files.js';
import { filteredRows, notSaved, TEXT_FORMATS } from '../services/text-export.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  dataset: { type: Object, required: true },
  locale: { type: String, required: true },
  // The name of the menu item that saves the whole work as a file.
  projectItem: { type: String, required: true },
});
const emit = defineEmits(['save', 'close']);
const D = computed(() => dataFileText(props.locale));
const element = ref(null);
const format = ref('csv');
const includeRowNames = ref(false);
const hasRowNames = computed(() => props.open && props.dataset.rows.some((row) => row.__sourceRowName !== undefined));
// The rows left by the row filter; null without one.
const filtered = computed(() => (props.open ? filteredRows(props.dataset) : null));
const rowsWanted = ref('all');
const onlyFiltered = computed(() => Boolean(filtered.value) && rowsWanted.value === 'filtered');
const lost = computed(() => (props.open ? notSaved(props.dataset, format.value, { onlyFiltered: onlyFiltered.value }) : []));
const save = () => emit('save', format.value, { includeRowNames: hasRowNames.value && includeRowNames.value, onlyFiltered: onlyFiltered.value });

watch(() => props.open, async (open) => {
  if (!open) { if (element.value?.open) element.value.close(); return; }
  rowsWanted.value = 'all';
  await nextTick();
  if (!element.value?.open) element.value?.showModal();
  element.value?.querySelector('input:checked')?.focus();
});
</script>

<template>
  <Teleport to="body">
    <dialog ref="element" class="text-export-dialog m-auto w-[min(36rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg" aria-labelledby="text-export-title"
      @cancel.prevent="emit('close')" @click.self="emit('close')">
      <form v-if="open" class="paste-dialog-body" @submit.prevent="save">
        <h2 id="text-export-title">{{ D('title') }}</h2>
        <div class="text-export-content">
          <fieldset>
            <legend>{{ D('format') }}</legend>
            <label v-for="id in TEXT_FORMATS" :key="id" class="text-export-format">
              <input v-model="format" type="radio" name="text-export-format" :value="id">
              <span><strong>{{ D(id) }}</strong><small>{{ D(id + '.note') }}</small></span>
            </label>
          </fieldset>
          <fieldset v-if="filtered">
            <legend>{{ D('rows') }}</legend>
            <label class="text-export-format"><input v-model="rowsWanted" type="radio" name="text-export-rows" value="all"> <span>{{ D('rows.all', { n: dataset.rows.length }) }}</span></label>
            <label class="text-export-format"><input v-model="rowsWanted" type="radio" name="text-export-rows" value="filtered" :disabled="!filtered.length">
              <span>{{ D('rows.filtered', { n: filtered.length }) }}<small>{{ dataset.rowFilter.expression }}</small></span></label>
          </fieldset>
          <label v-if="hasRowNames" class="text-export-format"><input v-model="includeRowNames" type="checkbox"> <span>{{ exportRowNamesLabels[locale] ?? exportRowNamesLabels.en }}</span></label>
          <section v-if="lost.length" class="text-export-lost" aria-live="polite">
            <h3>{{ D('lost') }}</h3>
            <ul><li v-for="key in lost" :key="key">{{ D('lost.' + key) }}</li></ul>
          </section>
          <p>{{ D('whole', { item: projectItem }) }}</p>
        </div>
        <div class="paste-actions">
          <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ D('cancel') }}</button>
          <button type="submit" class="ui-button ui-button--primary">{{ D('save') }}</button>
        </div>
      </form>
    </dialog>
  </Teleport>
</template>

<style scoped src="../styles/paste-dialog.css"></style>
<style scoped>
.text-export-content { flex: 1 1 auto; display: flex; flex-direction: column; gap: 16px; min-height: 0; overflow: auto; }
.text-export-content fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
.text-export-content legend { margin-bottom: 4px; padding: 0; font-weight: 700; }
.text-export-format { display: flex; align-items: flex-start; gap: 8px; min-height: 44px; padding: 8px 0; cursor: pointer; }
.text-export-format input { flex: none; width: 20px; height: 20px; margin: 2px 0 0; }
.text-export-format small { display: block; color: var(--theme-text-secondary); font-size: 14px; }
.text-export-lost { padding: 12px 16px; border-left: 4px solid var(--theme-warning, var(--theme-border-hover)); background: var(--theme-bg-tertiary); }
.text-export-lost ul { margin: 0; padding-left: 20px; line-height: 1.7; }
</style>
