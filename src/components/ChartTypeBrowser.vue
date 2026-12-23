<script setup>
// Choosing a chart type (docs/UI_SPECIFICATION.ja.md §43): the same dialog as for the analyses, with a small picture
// and one line on what each type shows. Types the data has no columns for stand last in their group and say what is
// missing; they can still be chosen. The search reads the lines too.
import { computed } from 'vue';
import AppIcon from './AppIcon.vue';
import { CHART_THUMBNAILS } from '../charts/chart-thumbnails.js';
import { CHART_TYPE_GROUPS, missingColumns } from '../charts/chart-types.js';
import { useBrowserDialog } from '../composables/useBrowserDialog.js';
import { browserText } from '../i18n/analysis-browser.js';
import { chartKindText } from '../i18n/chart-kinds.js';
import { variableInspectorMessages } from '../i18n/app-copy.js';
import { markMatch, searchAnalyses } from '../services/analysis-search.js';

const props = defineProps({
  kind: { type: String, required: true },
  locale: { type: String, default: 'en' },
  copy: { type: Object, required: true }, // chartTypeMessages of the locale
  label: { type: Function, required: true }, // (kind, locale?) => the type's name
  columns: { type: Object, required: true }, // how many columns the data has: { numeric, category, any, time }
});
const emit = defineEmits(['select']);

const W = (key, values) => browserText(props.locale, key, values);
const closeLabel = computed(() => (variableInspectorMessages[props.locale] ?? variableInspectorMessages.en).close);
const say = computed(() => chartKindText(props.locale));
const KINDS = [...new Set(CHART_TYPE_GROUPS.flatMap(({ kinds }) => kinds))];
const items = computed(() => new Map(KINDS.map((id) => {
  const missing = missingColumns(id, props.columns).map(([column, n]) => say.value(`missing.${column}`, { n }));
  return [id, { id, name: props.label(id), note: props.copy[`note.${id}`] ?? '', missing: missing.length ? say.value('text.missing', { list: missing.join(say.value('text.missingJoin')) }) : '' }];
})));
const usableFirst = (list) => [...list.filter(({ missing }) => !missing), ...list.filter(({ missing }) => missing)];

const { open, area, search, trigger, searchInput, panel, content, show, hide, showArea, onKeydown, onPanelClick } = useBrowserDialog({
  first: () => found.value[0]?.id, choose, choices: '[data-section]',
});
defineExpose({ show });
const searching = computed(() => Boolean(search.value.trim()));
const found = computed(() => {
  // The English name finds a type in every language; the name of a group finds the types in it.
  const groupsOf = (kind) => CHART_TYPE_GROUPS.filter(({ kinds }) => kinds.includes(kind)).map(({ id }) => props.copy[`group.${id}`]);
  const list = [...items.value.values()].map(({ id, name, note }) => ({ id, name, terms: [id, props.label(id, 'en'), ...groupsOf(id)], texts: [note] }));
  return usableFirst(searchAnalyses(list, search.value).map(({ id }) => items.value.get(id)));
});
const groupsShown = computed(() => {
  if (searching.value) return [{ id: 'found', items: found.value }];
  // On the first page a type stands once, in the first group that has it.
  const seen = new Set();
  return CHART_TYPE_GROUPS.filter(({ id }) => area.value === 'common' || area.value === id).map(({ id, kinds }) => ({
    id, label: props.copy[`group.${id}`], items: usableFirst(kinds.filter((kind) => !seen.has(kind) && seen.add(kind)).map((kind) => items.value.get(kind))),
  })).filter(({ items: list }) => list.length);
});

function choose(id) {
  emit('select', id);
  hide();
}
</script>

<template>
  <div class="chart-type-picker relative min-w-0 font-sans text-fg">
    <button id="chart-type-picker-button" ref="trigger" type="button" aria-haspopup="dialog" :aria-expanded="open ? 'true' : 'false'"
      class="chart-type-picker-button browser-trigger flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input-line bg-surface px-3 text-left text-sm hover:bg-btn-secondary"
      @click="open ? hide() : show()">
      <span class="flex min-w-0 flex-col">
        <span class="text-xs text-fg-muted">{{ copy.title }}</span>
        <strong class="truncate">{{ label(kind) }}</strong>
      </span>
      <span class="text-fg-muted"><AppIcon name="open" /></span>
    </button>
    <dialog v-if="open" id="chart-type-picker-panel" ref="panel" :aria-label="copy.title"
      class="chart-type-picker-panel browser-panel m-auto rounded-xl border border-line bg-surface p-0 text-fg shadow-xl"
      @cancel.prevent="hide()" @click="onPanelClick" @keydown="onKeydown">
      <div class="browser browser--cards" :data-area="searching ? 'search' : area">
        <div class="browser-head">
          <label class="browser-search"><span class="sr-only">{{ W('search') }}</span>
            <input id="chart-type-picker-search" ref="searchInput" v-model="search" type="search" autocomplete="off" :placeholder="W('search')" class="ui-input min-h-11 text-base">
          </label>
          <button type="button" class="ui-button ui-button--secondary" @click="hide()">{{ closeLabel }}</button>
        </div>
        <nav class="browser-areas" :aria-label="copy.title">
          <button v-for="entry in [{ id: 'common', icon: '▦' }, ...CHART_TYPE_GROUPS]" :key="entry.id" type="button" :data-area-button="entry.id"
            :aria-current="!searching && area === entry.id ? 'true' : undefined" @click="showArea(entry.id)">
            <span aria-hidden="true" class="browser-area-icon">{{ entry.icon }}</span>{{ entry.id === 'common' ? say('text.allTypes') : copy['group.' + entry.id] }}
          </button>
        </nav>
        <div ref="content" class="browser-content" tabindex="-1">
          <p v-if="searching" class="browser-count" role="status">{{ found.length ? say('text.typesFound', { n: found.length }) : copy.empty }}</p>
          <button v-else-if="area !== 'common'" type="button" class="browser-back ui-button ui-button--text" @click="showArea('common')"><AppIcon name="previous" /> {{ say('text.allTypes') }}</button>
          <section v-for="group in groupsShown" :key="group.id" class="browser-group" :data-group="group.id" :aria-label="group.label">
            <h3 v-if="group.label">{{ group.label }}</h3>
            <ul>
              <li v-for="item in group.items" :key="item.id">
                <button type="button" class="browser-item chart-card" :data-section="item.id" :data-missing="item.missing ? 'true' : undefined" :aria-current="item.id === kind ? 'true' : undefined" @click="choose(item.id)">
                  <!-- eslint-disable-next-line vue/no-v-html -- fixed drawings of ours, no data -->
                  <svg class="chart-card-picture" viewBox="0 0 80 48" aria-hidden="true" focusable="false" v-html="CHART_THUMBNAILS[item.id]" />
                  <span class="chart-card-text">
                    <span class="browser-name">{{ item.name }}</span>
                    <span class="browser-note">{{ markMatch(item.note, search)[0] }}<mark v-if="markMatch(item.note, search)[1]">{{ markMatch(item.note, search)[1] }}</mark>{{ markMatch(item.note, search)[2] }}</span>
                    <span v-if="item.missing" class="chart-card-missing">{{ item.missing }}</span>
                  </span>
                </button>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped src="./browser.css"></style>
<style scoped>
.browser--cards .browser-group ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 8px; }
.browser--cards .browser-group li { display: flex; }
.browser--cards .browser-group h3 { margin-bottom: 8px; padding: 0; }
.chart-card { flex-direction: row; align-items: flex-start; justify-content: flex-start; gap: 12px; padding: 8px; border-color: var(--theme-border); }
.chart-card-picture { flex: none; width: 80px; height: 48px; margin-top: 2px; color: var(--theme-brand-primary); }
.chart-card-text { display: flex; min-width: 0; flex-direction: column; gap: 2px; }
.chart-card .browser-note { line-height: 1.4; }
.chart-card[data-missing] { border-style: dashed; }
.chart-card[data-missing] .chart-card-picture { color: var(--theme-text-secondary); opacity: .6; }
.chart-card-missing { color: var(--theme-text-primary); font-size: 13px; font-weight: 700; line-height: 1.4; }
</style>
