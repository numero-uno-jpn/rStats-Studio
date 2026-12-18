<script setup>
// The rStats.js sample datasets (Data menu > Open sample data). Lists the catalog, shows the
// chosen dataset's description, licence and source, and emits 'open' (the catalog entry).
// Downloading and replacing the data is done by the caller (composables/useAnalysisPresets.js).
import { computed, nextTick, ref, watch } from 'vue';
import { sampleDataMessages } from '../i18n/app-copy.js';
import InfoTip from './InfoTip.vue';
import { getInterfaceHelp } from '../i18n/help/interface.js';
import { fetchCatalog, fetchSampleMetadata, fillTemplate, sampleDataErrorMessage } from '../services/sample-datasets.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['open', 'close']);
const copy = computed(() => sampleDataMessages[props.locale] || sampleDataMessages.en);
const help = computed(() => getInterfaceHelp(props.locale, 'sampleData') || getInterfaceHelp('en', 'sampleData'));
const element = ref(null);
const entries = ref([]);
const status = ref('idle'); // idle | loading | ready | error
const errorMessage = ref('');
const selectedId = ref('');
const metadata = ref(null);
const selected = computed(() => entries.value.find((entry) => entry.id === selectedId.value) ?? null);
const formatCount = (value) => new Intl.NumberFormat(props.locale).format(value);

async function loadCatalog() {
  status.value = 'loading';
  errorMessage.value = '';
  try {
    entries.value = await fetchCatalog();
    status.value = 'ready';
    if (!selectedId.value && entries.value.length) selectedId.value = entries.value[0].id;
  } catch (error) {
    errorMessage.value = sampleDataErrorMessage(error, props.locale);
    status.value = 'error';
  }
}

watch(selected, async (entry) => {
  metadata.value = null;
  if (!entry) return;
  const loaded = await fetchSampleMetadata(entry);
  if (selected.value?.id === entry.id) metadata.value = loaded;
});

watch(() => props.open, async (open) => {
  if (open) {
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    if (status.value !== 'ready') await loadCatalog();
    await nextTick();
    element.value?.querySelector('.sample-data-option[aria-selected="true"], .sample-data-close')?.focus();
  } else if (element.value?.open) {
    element.value.close();
  }
});

const sourceUrl = computed(() => (selected.value?.sourceDoi ? 'https://doi.org/' + selected.value.sourceDoi : selected.value?.sourceRepository) || '');
</script>

<template>
  <dialog ref="element" class="sample-data-dialog m-auto w-[min(56rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="sample-data-title" @cancel.prevent="emit('close')">
    <div v-if="open" class="flex h-[min(44rem,85vh)] flex-col gap-3 p-6">
      <h2 id="sample-data-title" class="m-0 text-xl font-bold leading-snug">{{ copy.title }}</h2><InfoTip :label="help.label" :text="help.text" />
      <p class="m-0 ui-help">{{ copy.intro }}</p>
      <p v-if="status==='loading'" class="m-0" role="status">{{ copy.loadingCatalog }}</p>
      <p v-else-if="status==='error'" class="m-0 error-banner" role="alert">{{ errorMessage }}</p>
      <div v-else-if="status==='ready'" class="grid min-h-0 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <ul class="sample-data-list m-0 min-h-0 list-none overflow-auto rounded-md border border-line p-1" role="listbox" :aria-label="copy.title">
          <li v-for="entry in entries" :key="entry.id">
            <button type="button" role="option" class="sample-data-option w-full rounded px-3 py-2 text-left" :aria-selected="entry.id===selectedId ? 'true' : 'false'" :data-sample-id="entry.id" @click="selectedId = entry.id">
              <strong class="block">{{ entry.name }}</strong>
              <small class="block">{{ fillTemplate(copy.rowsColumns, { rows: formatCount(entry.rows), columns: formatCount(entry.columns) }) }} · {{ entry.origin === 'synthetic' ? copy.synthetic : copy.real }} · {{ entry.license }}</small>
            </button>
          </li>
        </ul>
        <section v-if="selected" class="sample-data-detail flex min-h-0 flex-col gap-2 overflow-auto" aria-live="polite">
          <h3 class="m-0 text-lg font-bold">{{ selected.name }}</h3>
          <p v-if="metadata?.description" class="m-0" lang="en">{{ metadata.description }}</p>
          <dl class="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt>{{ copy.license }}</dt>
            <dd class="m-0"><a v-if="selected.licenseUrl" :href="selected.licenseUrl" target="_blank" rel="noopener noreferrer">{{ selected.license }}</a><template v-else>{{ selected.license }}</template></dd>
            <template v-if="sourceUrl">
              <dt>{{ copy.source }}</dt>
              <dd class="m-0 break-all"><a :href="sourceUrl" target="_blank" rel="noopener noreferrer">{{ sourceUrl }}</a></dd>
            </template>
          </dl>
          <p v-if="metadata?.origin?.citation" class="m-0 ui-help" lang="en">{{ metadata.origin.citation }}</p>
          <p class="m-0 ui-help">{{ copy.replaceNote }}</p>
        </section>
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" class="sample-data-close ui-button ui-button--secondary" @click="emit('close')">{{ copy.close }}</button>
        <button type="button" class="sample-data-open ui-button ui-button--primary" :disabled="!selected || busy" @click="emit('open', selected)">{{ busy ? copy.opening : copy.open }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.sample-data-dialog { box-shadow: 0 24px 60px var(--theme-shadow-large); }
.sample-data-dialog::backdrop { background: rgb(13 28 47 / 0.45); }
.sample-data-option { border: 1px solid transparent; background: transparent; color: inherit; }
.sample-data-option:hover { background: var(--theme-bg-secondary); }
.sample-data-option[aria-selected="true"] { border-color: var(--theme-brand-primary); background: color-mix(in srgb, var(--theme-brand-primary) 10%, var(--theme-bg-primary)); }
</style>
