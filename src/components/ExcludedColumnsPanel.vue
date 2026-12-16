<script setup>
// "Columns not used" below the worksheet: a collapsed one-line summary; opened, one toggle chip
// per column (pressed = not used) with a search box for wide data. Emits 'set' (ids, excluded).
import { computed, ref } from 'vue';
import { variableDefinitionMessages } from '../i18n/app-copy.js';
import InfoTip from './InfoTip.vue';
import { getInterfaceHelp } from '../i18n/help/interface.js';

const props = defineProps({
  variables: { type: Array, required: true },
  locale: { type: String, default: 'en' },
  idPrefix: { type: String, default: 'excluded-columns' },
});
const emit = defineEmits(['set']);

const copy = computed(() => variableDefinitionMessages[props.locale] || variableDefinitionMessages.en);
const help = computed(() => getInterfaceHelp(props.locale, 'excludedColumns') || getInterfaceHelp('en', 'excludedColumns'));
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
const excludedIds = computed(() => props.variables.filter((variable) => variable.excluded).map((variable) => variable.id));
const query = ref('');
const shown = computed(() => {
  const text = query.value.trim().toLowerCase();
  if (!text) return props.variables;
  return props.variables.filter((variable) => [variable.name, variable.label].some((name) => name?.toLowerCase().includes(text)));
});
</script>

<template>
  <details class="excluded-columns-panel rounded-md border border-line bg-surface px-3 py-1 font-sans text-fg">
    <summary class="flex min-h-8 cursor-pointer items-center gap-2 text-sm">
      <span class="font-bold">{{ copy.excludedTitle }}</span><InfoTip :label="help.label" :text="help.text" />
      <span class="excluded-columns-summary text-xs text-fg-muted">{{ excludedIds.length ? fill(copy.excludedSummary, { n: excludedIds.length }) : copy.excludedNone }}</span>
    </summary>
    <div class="flex flex-col gap-2 pb-2 pt-1">
      <p class="m-0 ui-help">{{ copy.excludedHelp }}</p>
      <div class="flex flex-wrap items-center gap-2">
        <template v-if="variables.length > 12">
          <label class="sr-only" :for="idPrefix + '-find'">{{ copy.excludedFind }}</label>
          <input :id="idPrefix + '-find'" v-model="query" class="ui-input w-48" type="search" autocomplete="off" :placeholder="copy.excludedFind">
        </template>
        <button v-if="excludedIds.length" type="button" class="ui-button ui-button--text ui-button--dense excluded-columns-show-all" @click="emit('set', excludedIds, false)">{{ copy.excludedShowAll }}</button>
      </div>
      <div class="flex max-h-40 flex-wrap gap-1 overflow-y-auto" role="group" :aria-label="copy.excludedTitle">
        <button v-for="variable in shown" :key="variable.id" type="button" class="ui-chip excluded-column-toggle"
          :class="variable.excluded ? 'text-fg-muted line-through' : ''" :aria-pressed="variable.excluded ? 'true' : 'false'"
          :data-variable="variable.name" @click="emit('set', [variable.id], !variable.excluded)">{{ variable.name }}</button>
      </div>
    </div>
  </details>
</template>
