<script setup>
// "New column from an expression": name + R-style expression (services/row-filter.js), checked
// as you type with a preview of the first rows. Emits 'create' ({ name, expression }) or 'close'.
import { computed, nextTick, ref, watch } from 'vue';
import { rowFilterMessages, uiMessages, worksheetEditMessages } from '../i18n/app-copy.js';
import { compileRowExpression } from '../services/row-filter.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  defaultName: { type: String, default: '' },
});
const emit = defineEmits(['create', 'close']);
const copy = computed(() => worksheetEditMessages[props.locale] || worksheetEditMessages.en);
const filterCopy = computed(() => rowFilterMessages[props.locale] || rowFilterMessages.en);
const ui = computed(() => uiMessages[props.locale] || uiMessages.en);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

const element = ref(null);
const nameInput = ref(null);
const name = ref('');
const expression = ref('');
let opener = null;

watch(() => props.open, async (open) => {
  if (open) {
    opener = document.activeElement;
    name.value = props.defaultName;
    expression.value = '';
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    nameInput.value?.focus();
    nameInput.value?.select();
  } else if (element.value?.open) {
    element.value.close();
    if (opener?.isConnected) opener.focus();
    opener = null;
  }
});

const preview = computed(() => {
  const text = expression.value.trim();
  if (!text) return { values: [] };
  try {
    const { value } = compileRowExpression(text, props.dataset.variables);
    const show = (item) => (item === null ? 'NA' : typeof item === 'boolean' ? (item ? 'TRUE' : 'FALSE') : String(item));
    return { values: props.dataset.rows.slice(0, 5).map((row) => show(value(row))) };
  } catch (error) {
    if (!error.code) throw error;
    return { error, values: [] };
  }
});
const errorText = computed(() => {
  const error = preview.value.error;
  if (!error) return '';
  return fill(filterCopy.value.errorAt, { position: error.position + 1 }) + fill(filterCopy.value[error.code] || error.code, { detail: error.detail });
});
const canCreate = computed(() => name.value.trim() && expression.value.trim() && !preview.value.error);
function submit() {
  if (canCreate.value) emit('create', { name: name.value.trim(), expression: expression.value.trim() });
}
</script>

<template>
  <dialog ref="element" class="computed-column-dialog m-auto w-[min(40rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="computed-column-title" @cancel.prevent="emit('close')">
    <form v-if="open" class="flex flex-col gap-4 p-6" @submit.prevent="submit">
      <h2 id="computed-column-title" class="m-0 text-xl font-bold leading-snug">{{ copy.computeTitle }}</h2>
      <label class="flex flex-col gap-1 text-sm font-bold">{{ copy.computeName }}
        <input id="computed-column-name" ref="nameInput" v-model="name" class="ui-input min-h-11 text-base font-normal" type="text" autocomplete="off">
      </label>
      <label class="flex flex-col gap-1 text-sm font-bold">{{ copy.computeExpression }}
        <input id="computed-column-expression" v-model="expression" class="ui-input min-h-11 font-mono text-base font-normal" type="text"
          spellcheck="false" autocomplete="off" aria-describedby="computed-column-help computed-column-status" :aria-invalid="preview.error ? 'true' : 'false'">
      </label>
      <p id="computed-column-help" class="m-0 ui-help">{{ copy.computeHelp }}</p>
      <p id="computed-column-status" class="m-0 min-h-5 text-sm" :class="preview.error ? 'text-danger' : 'text-fg-muted'" aria-live="polite">
        <template v-if="preview.error">{{ errorText }}</template>
        <template v-else-if="preview.values.length">{{ fill(copy.computePreview, { values: preview.values.join(', ') }) }}</template>
      </p>
      <div class="flex flex-wrap justify-end gap-3">
        <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ ui.cancel }}</button>
        <button type="submit" class="ui-button ui-button--primary computed-column-create" :disabled="!canCreate">{{ copy.create }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.computed-column-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); }
.computed-column-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
</style>
