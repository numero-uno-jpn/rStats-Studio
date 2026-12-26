<script setup>
// Shown while no data are open (services: data/empty.js): in the data pane with the ways to bring data in, elsewhere as a notice.
import { computed } from 'vue';
import { sampleDataMessages } from '../i18n/app-copy.js';
import { dataFileText } from '../i18n/data-files.js';
import { directText } from '../i18n/direct-entry.js';

const props = defineProps({
  locale: { type: String, required: true },
  t: { type: Function, required: true },
  // The ways to bring data in are offered in one place only.
  start: { type: Boolean, default: false },
});
const emit = defineEmits(['action']);
const D = computed(() => dataFileText(props.locale));
const ways = computed(() => [
  { id: 'import-data', label: props.t('importData') + '…' },
  { id: 'paste-data', label: directText(props.locale)('pasteData') },
  { id: 'sample-data', label: (sampleDataMessages[props.locale] ?? sampleDataMessages.en).menuItem },
]);
</script>

<template>
  <div class="no-data" :class="{ 'no-data--start': start }">
    <p class="no-data-title">{{ D('none') }}</p>
    <p>{{ D(start ? 'start' : 'elsewhere') }}</p>
    <div v-if="start" class="no-data-ways">
      <button v-for="(way, index) in ways" :key="way.id" type="button" class="ui-button" :class="index ? 'ui-button--secondary' : 'ui-button--primary'" :data-action="way.id" @click="emit('action', way.id)">{{ way.label }}</button>
    </div>
  </div>
</template>

<style scoped>
.no-data { padding: 24px 16px; border: 1px dashed var(--theme-border-hover); border-radius: 8px; color: var(--theme-text-primary); line-height: 1.7; }
.no-data p { margin: 0; }
.no-data .no-data-title { margin-bottom: 4px; font-size: 16px; font-weight: 700; }
.no-data-ways { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
</style>
