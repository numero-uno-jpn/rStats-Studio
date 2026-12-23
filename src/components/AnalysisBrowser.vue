<script setup>
// Choosing an analysis (docs/UI_SPECIFICATION.ja.md §38): a button with the current analysis opens a dialog with the
// areas on the left (data/analysis-areas.js) and the analyses of one area on the right, the common ones first. The
// search looks through all of them, their descriptions included (services/analysis-search.js). Keyboard: the search
// box gets focus, ↓/↑ move through the analyses, Enter chooses, Escape or a click outside closes and returns to the
// button. On a narrow screen the areas stand above the common analyses, and an area is a page of its own.
import { computed, nextTick, ref, shallowRef, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import guidesByExport from '../data/beginner-guides/by-export.json';
import { AREAS, COMMON, PLACES, sectionsIn } from '../data/analysis-areas.js';
import { browserText } from '../i18n/analysis-browser.js';
import { variableInspectorMessages } from '../i18n/app-copy.js';
import { analysisItems } from '../services/analysis-list.js';
import { markMatch, searchAnalyses } from '../services/analysis-search.js';
import { loadGuideTexts } from '../services/guide-texts.js';

const props = defineProps({
  section: { type: String, required: true },
  locale: { type: String, default: 'en' },
  t: { type: Function, required: true },
});
const emit = defineEmits(['select']);

const RECENT_KEY = 'rStatsStudioRecentAnalyses';
const RECENT_COUNT = 5;
const SHOWN_AT_ONCE = 60;

const open = ref(false);
const area = ref('common');
const search = ref('');
const trigger = ref(null);
const searchInput = ref(null);
const panel = ref(null);
const content = ref(null);
const guides = shallowRef(new Map());
const recent = ref(readRecent());

const W = (key, values) => browserText(props.locale, key, values);
const closeLabel = computed(() => (variableInspectorMessages[props.locale] ?? variableInspectorMessages.en).close);
const triggerLabel = computed(() => (PLACES.has(props.section) ? props.t(props.section) : props.t('chooseAnalysis')));
const items = computed(() => (open.value ? analysisItems(props.locale, props.t, guidesByExport, guides.value) : []));
const itemOf = computed(() => new Map(items.value.map((item) => [item.id, item])));

const found = computed(() => searchAnalyses(items.value, search.value));
const searching = computed(() => Boolean(search.value.trim()));
const groupsShown = computed(() => {
  const groups = area.value === 'common'
    ? COMMON.map(({ heading, list }) => ({ id: heading, list }))
    : Object.entries(AREAS.find(({ id }) => id === area.value).groups).map(([id, list]) => ({ id: `${area.value}.${id}`, list }));
  return groups.map(({ id, list }) => {
    const members = sectionsIn(list).map((section) => itemOf.value.get(section));
    // What holds for the whole group is said once, beside its heading.
    const shared = members.length > 1 && members.every(({ note }) => note && note === members[0].note) ? members[0].note : '';
    return { id, label: W(id), note: shared, items: shared ? members.map((item) => ({ ...item, note: '' })) : members };
  });
});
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
// The page scrolls beside the areas; on a narrow screen the whole dialog does.
watch([area, search], () => { for (const element of [content.value, content.value?.parentElement]) if (element) element.scrollTop = 0; }, { flush: 'post' });

async function show() {
  search.value = '';
  area.value = 'common';
  open.value = true;
  await nextTick();
  if (!panel.value?.open) panel.value?.showModal();
  searchInput.value?.focus();
}
defineExpose({ show });
function hide() {
  if (!open.value) return;
  panel.value?.close();
  open.value = false;
  trigger.value?.focus();
}
function choose(id) {
  recent.value = [id, ...recent.value.filter((item) => item !== id)].slice(0, RECENT_COUNT);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent.value)); } catch { /* a preference only */ }
  emit('select', id);
  hide();
}
async function showArea(id) {
  search.value = '';
  area.value = id;
  await nextTick();
  // On a narrow screen the pressed button is gone: go on at the top of the new page.
  if (document.activeElement === document.body || !document.activeElement?.checkVisibility?.()) content.value?.focus({ preventScroll: true });
}
const choices = () => [...(content.value?.querySelectorAll('[data-section], [data-recent]') ?? [])];
function moveFocus(event, step) {
  const list = choices();
  if (!list.length) return;
  event.preventDefault();
  const at = list.indexOf(document.activeElement);
  if (at === 0 && step < 0) { searchInput.value?.focus(); return; }
  const next = at < 0 ? (step > 0 ? 0 : list.length - 1) : Math.min(list.length - 1, at + step);
  list[next].focus();
}
function onKeydown(event) {
  if (event.isComposing) return; // the keys belong to the input method (Japanese, Chinese, Korean)
  if (event.key === 'ArrowDown') moveFocus(event, 1);
  else if (event.key === 'ArrowUp') moveFocus(event, -1);
  else if (event.key === 'Enter' && event.target === searchInput.value && found.value.length) {
    event.preventDefault();
    choose(found.value[0].id);
  }
}
// A click on the backdrop reaches the dialog element itself (its content covers the rest).
function onPanelClick(event) {
  if (event.target === panel.value) hide();
}
</script>

<template>
  <div class="analysis-picker relative min-w-0 font-sans text-fg">
    <button id="analysis-picker-button" ref="trigger" type="button" aria-haspopup="dialog" :aria-expanded="open ? 'true' : 'false'"
      class="analysis-picker-button flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input-line bg-surface px-3 text-left text-sm hover:bg-btn-secondary"
      @click="open ? hide() : show()">
      <span class="flex min-w-0 flex-col">
        <span class="text-xs text-fg-muted">{{ t('analysisArea') }}</span>
        <strong class="truncate">{{ triggerLabel }}</strong>
      </span>
      <span class="text-fg-muted"><AppIcon name="open" /></span>
    </button>
    <dialog v-if="open" id="analysis-picker-panel" ref="panel" :aria-label="t('analysisArea')"
      class="analysis-picker-panel m-auto rounded-xl border border-line bg-surface p-0 text-fg shadow-xl"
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
          <template v-if="searching">
            <p class="browser-count" role="status">{{ found.length ? W('found', { n: found.length }) : W('none') }}</p>
            <ul class="browser-found">
              <li v-for="{ id, text } in found.slice(0, SHOWN_AT_ONCE)" :key="id">
                <button type="button" class="browser-item" :data-section="id" :aria-current="id === section ? 'true' : undefined" @click="choose(id)">
                  <span class="browser-item-head"><span class="browser-name">{{ itemOf.get(id).name }}</span><span class="browser-place">{{ placeOf(id) }}</span></span>
                  <span v-if="text" class="browser-note">{{ markMatch(text, search)[0] }}<mark v-if="markMatch(text, search)[1]">{{ markMatch(text, search)[1] }}</mark>{{ markMatch(text, search)[2] }}</span>
                  <span v-else-if="itemOf.get(id).note" class="browser-note">{{ itemOf.get(id).note }}</span>
                </button>
              </li>
            </ul>
            <p v-if="found.length > SHOWN_AT_ONCE" class="browser-count">{{ W('more', { n: found.length - SHOWN_AT_ONCE }) }}</p>
          </template>
          <template v-else>
            <div v-if="area !== 'common'" class="browser-title">
              <button type="button" class="browser-back ui-button ui-button--text" @click="showArea('common')"><AppIcon name="previous" /> {{ W('back') }}</button>
              <h2>{{ W(area) }}</h2>
            </div>
            <section v-else-if="recentItems.length" class="browser-recent" aria-labelledby="analysis-recent">
              <h3 id="analysis-recent">{{ W('recent') }}</h3>
              <button v-for="item in recentItems" :key="item.id" type="button" class="ui-chip" :data-recent="item.id" @click="choose(item.id)">{{ item.name }}</button>
            </section>
            <div class="browser-groups">
              <section v-for="group in groupsShown" :key="group.id" class="browser-group" :data-group="group.id" :aria-labelledby="'analysis-group-' + group.id">
                <h3 :id="'analysis-group-' + group.id">{{ group.label }}<small v-if="group.note">{{ group.note }}</small></h3>
                <ul>
                  <li v-for="item in group.items" :key="item.id">
                    <button type="button" class="browser-item" :data-section="item.id" :aria-current="item.id === section ? 'true' : undefined" @click="choose(item.id)">
                      <span class="browser-name">{{ item.name }}</span>
                      <span v-if="item.note" class="browser-note">{{ item.note }}</span>
                    </button>
                  </li>
                </ul>
              </section>
            </div>
          </template>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.analysis-picker-panel { width: min(76rem, calc(100vw - 2rem)); max-width: none; max-height: none; overflow: hidden; }
.analysis-picker-panel::backdrop { background: rgb(0 0 0 / .25); }
.browser { display: grid; grid-template: auto minmax(0, 1fr) / 15rem minmax(0, 1fr); height: min(56rem, 88vh); }
.browser-head { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; padding: 16px; border-bottom: 1px solid var(--theme-border); }
.browser-search { flex: 1 1 18rem; }
.browser-search input { width: 100%; }
.browser-areas { display: flex; flex-direction: column; gap: 2px; padding: 12px 8px; overflow-y: auto; border-right: 1px solid var(--theme-border); }
.browser-areas button {
  display: flex; align-items: center; gap: 8px; min-height: 40px; flex: none; padding: 6px 10px; border: 0; border-radius: 6px; background: transparent;
  color: var(--theme-text-primary); font: inherit; font-size: 15px; line-height: 1.35; text-align: left; cursor: pointer;
}
.browser-areas button:hover { background: var(--theme-btn-secondary-hover); }
.browser-areas button[aria-current] { background: var(--theme-bg-secondary); box-shadow: inset 3px 0 0 var(--theme-brand-primary); font-weight: 700; }
.browser-area-icon { flex: none; width: 1.25rem; color: var(--theme-brand-primary); text-align: center; }
.browser-content { padding: 16px 20px 24px; overflow-y: auto; }
.browser-content:focus { outline: none; }
.browser-title { margin-bottom: 12px; }
.browser-title h2 { margin: 0; font-size: 20px; }
.browser-back { display: none; }
.browser-content h3 { margin: 0 0 4px; padding: 0 8px; color: var(--theme-text-primary); font-size: 15px; font-weight: 700; }
.browser-recent { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 16px; }
.browser-recent h3 { margin: 0; }
.browser-content h3 small { margin-left: 12px; color: var(--theme-text-secondary); font-size: 13px; font-weight: 400; }
.browser-group { margin-bottom: 20px; }
/* The first page: short groups in columns, none of them split. An area: its headings one below the other. */
.browser[data-area='common'] .browser-groups { columns: 17rem; column-gap: 20px; }
.browser[data-area='common'] .browser-group { break-inside: avoid; }
.browser:not([data-area='common']) .browser-group ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 0 12px; }
.browser:not([data-area='common']) .browser-group + .browser-group { padding-top: 16px; border-top: 1px solid var(--theme-border); }
.browser-content ul { margin: 0; padding: 0; list-style: none; }
.browser-item {
  display: flex; flex-direction: column; align-items: flex-start; gap: 1px; width: 100%; min-height: 32px; padding: 4px 8px; border: 1px solid transparent; border-radius: 6px;
  background: transparent; color: var(--theme-text-primary); font: inherit; line-height: 1.45; text-align: left; cursor: pointer;
}
.browser-item:hover { background: var(--theme-btn-secondary-hover); }
.browser-item[aria-current] { border-color: var(--theme-brand-primary); font-weight: 700; }
.browser-name { font-size: 15px; }
.browser-note { color: var(--theme-text-secondary); font-size: 13px; font-weight: 400; }
.browser-note mark { background: transparent; color: var(--theme-text-primary); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.browser-found { max-width: 56rem; }
.browser-found .browser-item { padding-block: 7px; }
.browser-item-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 12px; }
.browser-place { color: var(--theme-text-secondary); font-size: 13px; font-weight: 400; }
.browser-count { margin: 0 0 8px; padding: 0 8px; color: var(--theme-text-secondary); font-size: 14px; }
.browser button:focus-visible, .analysis-picker-button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 1px; }
@media (max-width: 720px) {
  .analysis-picker-panel { width: calc(100vw - 1rem); }
  .browser { display: block; height: calc(100dvh - 2rem); overflow-y: auto; }
  .browser-head { position: sticky; top: 0; z-index: 1; padding: 12px; background: var(--theme-bg-primary); }
  .browser-search { flex-basis: 100%; }
  .browser-areas { display: grid; grid-template-columns: 1fr 1fr; padding: 8px; overflow: visible; border-right: 0; border-bottom: 1px solid var(--theme-border); }
  .browser-areas button { min-height: 44px; }
  .browser-areas button[data-area-button='common'] { display: none; }
  .browser:not([data-area='common']) .browser-areas { display: none; }
  .browser-content { padding: 12px; overflow: visible; }
  .browser-back { display: inline-flex; align-items: center; gap: 6px; }
  .browser-item { min-height: 44px; justify-content: center; }
}
</style>
