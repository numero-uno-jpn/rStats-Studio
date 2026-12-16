<script setup>
// The cells that match a worksheet search. Choosing one emits 'go' ({ x, y }); closing keeps the
// highlights in the worksheet (Worksheet.vue clears them when the search is cleared).
import { computed, nextTick, ref, watch } from 'vue';
import { worksheetEditMessages } from '../i18n/app-copy.js';
import InfoTip from './InfoTip.vue';
import { getInterfaceHelp } from '../i18n/help/interface.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  query: { type: String, default: '' },
  matches: { type: Array, default: () => [] }, // { x, y, row, column, value }
  total: { type: Number, default: 0 },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['go', 'close']);
const copy = computed(() => worksheetEditMessages[props.locale] || worksheetEditMessages.en);
const help = computed(() => getInterfaceHelp(props.locale, 'worksheetSearch') || getInterfaceHelp('en', 'worksheetSearch'));
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const element = ref(null);

watch(() => props.open, async (open) => {
  if (open) {
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    element.value?.querySelector('.worksheet-search-go, .worksheet-search-close')?.focus();
  } else if (element.value?.open) {
    element.value.close();
  }
});
</script>

<template>
  <dialog ref="element" class="worksheet-search-dialog m-auto w-[min(40rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="worksheet-search-title" @cancel.prevent="emit('close')">
    <div v-if="open" class="flex max-h-[80vh] flex-col gap-3 p-6">
      <h2 id="worksheet-search-title" class="m-0 text-xl font-bold leading-snug">{{ copy.searchTitle }}</h2><InfoTip :label="help.label" :text="help.text" />
      <p class="m-0 text-base" role="status">
        <template v-if="total">{{ fill(copy.searchCount, { n: total, q: query }) }}<template v-if="matches.length < total"> {{ fill(copy.searchShowing, { shown: matches.length }) }}</template></template>
        <template v-else>{{ fill(copy.searchNone, { q: query }) }}</template>
      </p>
      <p v-if="total" class="m-0 ui-help">{{ copy.searchHint }}</p>
      <div v-if="total" class="min-h-0 overflow-auto rounded-md border border-line">
        <table class="worksheet-search-results w-full border-collapse text-sm">
          <thead class="sticky top-0 bg-surface-2">
            <tr><th scope="col" class="px-3 py-2 text-left">{{ copy.searchRow }}</th><th scope="col" class="px-3 py-2 text-left">{{ copy.searchColumn }}</th><th scope="col" class="px-3 py-2 text-left">{{ copy.searchValue }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="match in matches" :key="match.x + ':' + match.y" class="border-t border-line">
              <td class="px-3 py-1">{{ match.row }}</td>
              <td class="px-3 py-1">{{ match.column }}</td>
              <td class="px-3 py-1">
                <button type="button" class="worksheet-search-go ui-button ui-button--text min-h-9 justify-start px-1 text-left font-normal" @click="emit('go', match)">{{ match.value }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex justify-end">
        <button type="button" class="worksheet-search-close ui-button ui-button--secondary" @click="emit('close')">{{ copy.searchClose }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.worksheet-search-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); }
.worksheet-search-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
</style>
