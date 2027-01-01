<script setup>
// One analysis in the list of the report dialog: a row (number, handle, in or out, name), and below it, when open, what it
// shows. The dialog (ReportBuilder.vue) opens one at a time and owns the sections.
import { computed, useId } from 'vue';
import AppIcon from './AppIcon.vue';
import { partsOf, setPart } from '../services/report-outline.js';

const props = defineProps({
  section: { type: Object, required: true },
  // Left out of the report: null.
  number: { type: String, default: null },
  open: { type: Boolean, default: false },
  // The card has changed since: 'changed', or 'gone' when it cannot be read again. Of an added table or figure: 'old', when the
  // data have changed.
  source: { type: String, default: 'same' },
  // The name of the chapter this section goes on from, whether it is under it now or not.
  chapterName: { type: String, default: '' },
  handleProps: { type: Object, required: true },
  time: { type: String, default: '' },
  // Texts: `t` of the dialog, `say` of i18n/report-outline.js, `partName` for a key of REPORT_PARTS.
  t: { type: Function, required: true },
  say: { type: Function, required: true },
  partName: { type: Function, required: true },
  // Of an added table or figure: its words (i18n/report-items.js), and whether it is still among those of the project.
  itemWords: { type: Function, default: null },
  removable: { type: Boolean, default: false },
});
const emit = defineEmits(['toggle', 'include', 'refresh', 'apart', 'remove']);
const panelId = 'report-panel-' + useId();
const SHOWN_COLUMNS = 3;
const name = computed(() => props.section.title || props.section.sourceTitle || '');
const about = computed(() => {
  const columns = props.section.sourceColumns ?? [];
  const more = columns.length - SHOWN_COLUMNS;
  const names = [...columns.slice(0, SHOWN_COLUMNS), ...(more > 0 ? [props.say('more', { n: more })] : [])];
  return [names.join(', '), props.time].filter(Boolean).join(' · ');
});
</script>

<template>
  <div class="report-section-editor" :class="{ 'is-out': number === null, 'is-open': open }">
    <div class="report-section-row">
      <span class="report-section-number">{{ number ?? '–' }}</span>
      <button type="button" class="report-section-handle" v-bind="handleProps"><AppIcon name="drag" /></button>
      <label class="report-include"><input type="checkbox" :checked="section.included !== false" :aria-label="say('includeOne', { name })" @change="emit('include', $event.target.checked)" /></label>
      <button type="button" class="report-section-toggle" :aria-expanded="open" :aria-controls="open ? panelId : undefined" @click="emit('toggle')">
        <AppIcon name="open" class="report-section-caret" />
        <span class="report-section-name"><strong>{{ name }}</strong><small v-if="about">{{ about }}</small></span>
        <span v-if="source !== 'same'" class="report-section-changed"><AppIcon name="stale" /> {{ say('changed') }}</span>
      </button>
    </div>
    <div v-if="open" :id="panelId" class="report-section-panel">
      <p v-if="source !== 'same'" class="report-source-changed" role="status">{{ source === 'old' ? itemWords('old') : t('changed') }} <button v-if="source === 'changed'" type="button" @click="emit('refresh')">{{ t('refresh') }}</button></p>
      <label class="report-section-title"><span>{{ t('sectionTitle') }}</span><input v-model="section.title" type="text" maxlength="180" /></label>
      <label class="report-comment"><span>{{ t('comment') }}</span><textarea v-model="section.comment" rows="2" /></label>
      <fieldset class="report-section-options">
        <legend>{{ say('parts') }}</legend>
        <label v-for="part in partsOf(section)" :key="part.key"><input type="checkbox" :checked="part.on" :data-part="part.key" @change="setPart([section], part.key, $event.target.checked)" /> {{ partName(part.key) }}</label>
      </fieldset>
      <button v-if="chapterName" type="button" class="button button-secondary report-section-apart" @click="emit('apart', !section.apart)">{{ section.apart ? say('together', { name: chapterName }) : say('apart') }}</button>
      <button v-if="removable" type="button" class="button button-secondary report-section-apart" data-action="remove" @click="emit('remove')">{{ itemWords('remove') }}</button>
      <small class="report-source-id">revision {{ section.sourceDatasetRevision ?? '—' }}</small>
    </div>
  </div>
</template>

<style scoped>
.report-section-editor { border: 1px solid var(--theme-border); border-radius: 8px; background: var(--theme-bg-primary); }
.report-section-row { display: flex; align-items: center; min-width: 0; padding-left: 6px; }
.report-section-number { flex: none; min-width: 2em; color: var(--theme-text-secondary); font-size: 14px; font-variant-numeric: tabular-nums; text-align: right; }
.report-section-handle { flex: none; display: inline-grid; place-items: center; width: 32px; min-height: 44px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--theme-text-secondary); touch-action: none; cursor: grab; }
.report-section-handle:hover { background: var(--theme-btn-secondary-bg); color: var(--theme-text-primary); }
.report-include { flex: none; display: grid; place-items: center; width: 44px; height: 44px; cursor: pointer; }
.report-section-toggle { flex: 1; display: flex; align-items: center; gap: 8px; min-width: 0; min-height: 48px; padding: 6px 10px 6px 4px; border: 0; border-radius: 6px; background: transparent; color: var(--theme-text-primary); text-align: left; cursor: pointer; }
.report-section-toggle:hover { background: var(--theme-bg-secondary); }
.report-section-toggle:focus-visible, .report-section-handle:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: -2px; }
.report-section-caret { flex: none; }
.report-section-toggle[aria-expanded="false"] .report-section-caret { transform: rotate(-90deg); }
.report-section-name { flex: 1; display: grid; min-width: 0; font-size: 14px; line-height: 1.4; }
.report-section-name strong, .report-section-name small { overflow-wrap: anywhere; }
.report-section-name small { color: var(--theme-text-secondary); font-size: 14px; }
.report-section-changed { flex: none; color: var(--theme-warning-text); font-size: 14px; }
.is-out .report-section-name strong { color: var(--theme-text-secondary); font-weight: 400; }
.report-section-panel { display: grid; gap: 10px; padding: 10px 12px 12px; border-top: 1px solid var(--theme-border); }
.report-section-panel > * { margin: 0; }
.report-section-apart { justify-self: start; }
</style>
