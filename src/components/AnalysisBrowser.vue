<script setup>
// Choosing an analysis (docs/UI_SPECIFICATION.ja.md §38): a button with the current analysis opens a dialog with the
// areas on the left (data/analysis-areas.js) and the analyses of one area on the right, the common ones first. The
// search looks through all of them, their descriptions included (services/analysis-search.js). Keyboard: the search
// box gets focus, ↓/↑ move through the analyses, Enter chooses, Escape or a click outside closes and returns to the
// button. Those that go on from the result of another analysis stand in a list of
// their own: two buttons above switch between the lists (services/analysis-steps.js). On a narrow screen the areas stand
// above the common analyses, and an area is a page of its own.
import { computed, ref, shallowRef, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import guidesByExport from '../data/beginner-guides/by-export.json';
import { AREAS, COMMON, PLACES, sectionsIn } from '../data/analysis-areas.js';
import { useBrowserDialog } from '../composables/useBrowserDialog.js';
import { browserText } from '../i18n/analysis-browser.js';
import { variableInspectorMessages } from '../i18n/app-copy.js';
import { analysisItems } from '../services/analysis-list.js';
import { markMatch, searchAnalyses } from '../services/analysis-search.js';
import { goesOn, isReady, splitSteps } from '../services/analysis-steps.js';
import { loadGuideTexts } from '../services/guide-texts.js';

const props = defineProps({
  section: { type: String, required: true },
  locale: { type: String, default: 'en' },
  t: { type: Function, required: true },
  /** The functions whose results the log holds for other analyses. */
  made: { type: Array, default: () => [] },
});
const emit = defineEmits(['select', 'use', 'closed']);

const RECENT_KEY = 'rStatsStudioRecentAnalyses';
const RECENT_COUNT = 5;
const SHOWN_AT_ONCE = 60;

const { open, area, search, trigger, searchInput, panel, content, show, hide, showArea, onKeydown, onPanelClick } = useBrowserDialog({
  first: () => shown.value[0]?.id, choose, choices: '[data-section], [data-recent]',
});
// The analyses a result can be used in, as a page of its own: { name, uses: [{ section, … }], robust }.
const given = shallowRef(null);
async function showUses(result, from) {
  await show(from);
  given.value = result;
  await showArea('result');
  content.value?.querySelector('[data-section]')?.focus({ preventScroll: true });
}
defineExpose({ show: () => show(), showUses });
watch(open, (shown) => { if (!shown) emit('closed'); }, { flush: 'post' });
const guides = shallowRef(new Map());
const recent = ref(readRecent());

const W = (key, values) => browserText(props.locale, key, values);
const closeLabel = computed(() => (variableInspectorMessages[props.locale] ?? variableInspectorMessages.en).close);
const triggerLabel = computed(() => (PLACES.has(props.section) ? props.t(props.section) : props.t('chooseAnalysis')));
const items = computed(() => (open.value ? analysisItems(props.locale, props.t, guidesByExport, guides.value) : []));
const itemOf = computed(() => new Map(items.value.map((item) => [item.id, item])));

const found = computed(() => searchAnalyses(items.value, search.value));
const madeSet = computed(() => new Set(props.made));
const ready = ({ needs }) => Boolean(needs) && isReady(needs, madeSet.value);
// The list chosen by hand. It stays while the same search goes on; an empty one gives way to the other.
const chosen = ref('first');
watch([area, open], () => { chosen.value = 'first'; }, { flush: 'sync' });
watch(search, (now, before) => { if (!goesOn(now, before)) chosen.value = 'first'; }, { flush: 'sync' });
const searching = computed(() => Boolean(search.value.trim()));
const usesByHeading = computed(() => {
  const used = new Set(given.value?.uses.map(({ section }) => section));
  return AREAS.flatMap(({ id: page, groups }) => Object.entries(groups).map(([id, list]) => ({ id: `${page}.${id}`, list: list.split(' ').filter((name) => used.has(`rs:${name}`)).join(' ') })));
});
const groupSides = computed(() => {
  const groups = area.value === 'result' ? usesByHeading.value : area.value === 'common'
    ? COMMON.map(({ heading, list }) => ({ id: heading, list }))
    : Object.entries(AREAS.find(({ id }) => id === area.value).groups).map(([id, list]) => ({ id: `${area.value}.${id}`, list }));
  const groupsIn = (part) => groups.map(({ id, list }) => {
    const members = sectionsIn(list).map((section) => itemOf.value.get(section)).filter((item) => item && (area.value === 'result' || !item.only)).map((item) => (area.value === 'result' ? { ...item, needs: null, note: '' } : item));
    const items = ['common', 'result'].includes(area.value) ? { first: members, next: [] } : splitSteps(members);
    return { id, items: items[part] };
  }).filter(({ items }) => items.length).map(({ id, items: members }) => {
    // What holds for the whole group is said once, beside its heading.
    const shared = members.length > 1 && members.every(({ note }) => note && note === members[0].note) ? members[0].note : '';
    return { id, label: W(id), note: shared, items: shared ? members.map((item) => ({ ...item, note: '' })) : members };
  });
  return { first: groupsIn('first'), next: groupsIn('next') };
});
const foundSides = computed(() => splitSteps(found.value, ({ id }) => itemOf.value.get(id).needs));
const counts = computed(() => {
  const size = (part) => (searching.value ? foundSides.value[part].length : groupSides.value[part].reduce((sum, { items: members }) => sum + members.length, 0));
  return { first: size('first'), next: size('next') };
});
const both = computed(() => counts.value.first > 0 && counts.value.next > 0);
const side = computed(() => (both.value ? chosen.value : counts.value.first || !counts.value.next ? 'first' : 'next'));
const shown = computed(() => foundSides.value[side.value]);
const recentItems = computed(() => recent.value.map((id) => itemOf.value.get(id)).filter(Boolean));
const placeOf = (id) => { const { area: place, group } = PLACES.get(id); return `${W(place)} › ${W(group)}`; };

function readRecent() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((id) => PLACES.has(id)).slice(0, RECENT_COUNT) : [];
  } catch { return []; }
}

// The descriptions are searched too: loaded when the dialog is first opened. Without them, names and terms still work.
watch([open, () => props.locale], async ([shown, locale], [, before] = []) => {
  if (locale !== before) guides.value = new Map();
  if (!shown || guides.value.size) return;
  try {
    const texts = await loadGuideTexts(locale);
    if (props.locale === locale) guides.value = texts;
  } catch { /* the search goes on without the descriptions */ }
});
function choose(id) {
  recent.value = [id, ...recent.value.filter((item) => item !== id)].slice(0, RECENT_COUNT);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent.value)); } catch { /* a preference only */ }
  const use = !searching.value && area.value === 'result' && given.value.uses.find(({ section }) => section === id);
  if (use) emit('use', use);
  else emit('select', id);
  hide();
}
</script>

<template>
  <div class="analysis-picker relative min-w-0 font-sans text-fg">
    <button id="analysis-picker-button" ref="trigger" type="button" aria-haspopup="dialog" :aria-expanded="open ? 'true' : 'false'"
      class="analysis-picker-button browser-trigger flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input-line bg-surface px-3 text-left text-sm hover:bg-btn-secondary"
      @click="open ? hide() : show()">
      <span class="flex min-w-0 flex-col">
        <span class="text-xs text-fg-muted">{{ t('analysisArea') }}</span>
        <strong class="truncate">{{ triggerLabel }}</strong>
      </span>
      <span class="text-fg-muted"><AppIcon name="open" /></span>
    </button>
    <dialog v-if="open" id="analysis-picker-panel" ref="panel" :aria-label="t('analysisArea')"
      class="analysis-picker-panel browser-panel m-auto rounded-xl border border-line bg-surface p-0 text-fg shadow-xl"
      @cancel.prevent="hide()" @click="onPanelClick" @keydown="onKeydown">
      <div class="browser" :data-area="searching ? 'search' : area">
        <div class="browser-head">
          <label class="browser-search"><span class="sr-only">{{ W('search') }}</span>
            <input id="analysis-picker-search" ref="searchInput" v-model="search" type="search" autocomplete="off" :placeholder="W('search')" class="ui-input min-h-11 text-base">
          </label>
          <slot name="top" :hide="hide" />
          <button type="button" class="ui-button ui-button--secondary" @click="hide()">{{ closeLabel }}</button>
        </div>
        <nav class="browser-areas" :aria-label="W('areas')">
          <button v-for="entry in [{ id: 'common', icon: '★' }, ...AREAS]" :key="entry.id" type="button" :data-area-button="entry.id"
            :aria-current="!searching && area === entry.id ? 'true' : undefined" @click="showArea(entry.id)">
            <span aria-hidden="true" class="browser-area-icon">{{ entry.icon }}</span>{{ W(entry.id) }}
          </button>
        </nav>
        <div ref="content" class="browser-content" tabindex="-1">
          <template v-if="!searching">
            <div v-if="area !== 'common'" class="browser-title">
              <button type="button" class="browser-back ui-button ui-button--text" @click="showArea('common')"><AppIcon name="previous" /> {{ W('back') }}</button>
              <h2>{{ W(area === 'result' ? 'useResult' : area) }}</h2>
              <p v-if="area === 'result'" class="browser-count browser-given">{{ given.name }}</p>
              <p v-if="area === 'result' && given.robust" class="browser-count browser-given">{{ W('plainErrors') }}</p>
            </div>
            <section v-else-if="recentItems.length" class="browser-recent" aria-labelledby="analysis-recent">
              <h3 id="analysis-recent">{{ W('recent') }}</h3>
              <button v-for="item in recentItems" :key="item.id" type="button" class="ui-chip" :data-recent="item.id" @click="choose(item.id)">{{ item.name }}</button>
            </section>
          </template>
          <p v-if="searching" class="browser-count" :class="both ? 'sr-only' : 'browser-status'" role="status"><template v-if="side === 'next' && !both">{{ W('nextSteps') }}{{ ' ' }}</template>{{ found.length ? W('found', { n: found.length }) : W('none') }}</p>
          <div v-if="both" class="browser-sides" role="group" :aria-label="t('analysisArea')">
            <button v-for="part in ['first', 'next']" :key="part" type="button" :data-side="part" :aria-pressed="side === part ? 'true' : 'false'" @click="chosen = part">{{ W(part + 'Steps') }} {{ counts[part] }}</button>
          </div>
          <template v-if="searching">
            <ul class="browser-found">
              <li v-for="{ id, text } in shown.slice(0, SHOWN_AT_ONCE)" :key="id">
                <button type="button" class="browser-item" :data-section="id" :aria-current="id === section ? 'true' : undefined" @click="choose(id)">
                  <span class="browser-item-head"><span class="browser-name">{{ itemOf.get(id).name }}</span><span class="browser-place">{{ placeOf(id) }}</span></span>
                  <span v-if="text" class="browser-note">{{ markMatch(text, search)[0] }}<mark v-if="markMatch(text, search)[1]">{{ markMatch(text, search)[1] }}</mark>{{ markMatch(text, search)[2] }}</span>
                  <span v-if="(!text && itemOf.get(id).note) || ready(itemOf.get(id))" class="browser-note">{{ text ? '' : itemOf.get(id).note }} <span v-if="ready(itemOf.get(id))" class="browser-ready">✓ {{ W('ready') }}</span></span>
                </button>
              </li>
            </ul>
            <p v-if="shown.length > SHOWN_AT_ONCE" class="browser-count">{{ W('more', { n: shown.length - SHOWN_AT_ONCE }) }}</p>
          </template>
          <div v-else class="browser-groups">
            <section v-for="group in groupSides[side]" :key="group.id" class="browser-group" :data-group="group.id" :aria-labelledby="`analysis-group-${group.id}`">
              <h3 :id="`analysis-group-${group.id}`">{{ group.label }}<small v-if="group.note">{{ group.note }}</small></h3>
              <ul>
                <li v-for="item in group.items" :key="item.id">
                  <button type="button" class="browser-item" :data-section="item.id" :aria-current="item.id === section ? 'true' : undefined" @click="choose(item.id)">
                    <span class="browser-name">{{ item.name }}</span>
                    <span v-if="item.note || ready(item)" class="browser-note">{{ item.note }} <span v-if="ready(item)" class="browser-ready">✓ {{ W('ready') }}</span></span>
                  </button>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped src="./browser.css"></style>
