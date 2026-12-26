<script setup>
import AppIcon from './AppIcon.vue';
// The line above a Notebook result saying whose data it shows (docs/NOTEBOOK_DATA_CHANGES.ja.md §7.1):
// icon, colour and words for the card's state (services/analysis-signature.js), with what can be done.
// A card that matches the current data shows no band (a fixed one shows only that it is fixed); nothing is
// recalculated by itself, so a card whose data changed asks: rerun, duplicate and run, or fix without rerunning.
import { computed } from 'vue';
import { cardStatusMessages } from '../i18n/app-copy.js';
import { RSTATS_ENGINE_VERSION } from '../services/rstats.js';

const props = defineProps({
  record: { type: Object, required: true },
  // { state, reasons, canRunOnCurrent } from classifyCard
  status: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  formatDate: { type: Function, required: true },
  // The data the card was made from is available (a saved version or its input snapshot).
  canLoadCreation: { type: Boolean, default: false },
  // The settings on the screen are not those of the result (useAnalysisNotebook.js).
  settingsChanged: { type: Boolean, default: false },
});
const emit = defineEmits(['unfix', 'rerun', 'duplicate-run', 'fix', 'new-card', 'compare', 'run-on-current', 'review-settings', 'load-creation', 'map-columns', 'run-changed', 'restore-settings']);
const copy = computed(() => cardStatusMessages[props.locale] || cardStatusMessages.en);
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

const REASON_KEYS = { missing: 'reasonMissing', notNumeric: 'reasonNotNumeric', excluded: 'reasonExcluded' };
const view = computed(() => {
  const { state, reasons = [], canRunOnCurrent } = props.status;
  const c = copy.value;
  const fixed = Boolean(props.record.fixed);
  if (state === 'running') return { tone: 'info', icon: 'running', text: c.running };
  if (state === 'blocked') return { tone: 'error', icon: 'failed', text: c.blocked, reasons: reasons.map((reason) => fill(c[REASON_KEYS[reason.kind]] || reason.kind, { name: reason.name || c.unknownColumn })), note: c.createdData, loadCreation: props.canLoadCreation, mapColumns: true };
  if (state === 'otherData') {
    const snapshot = props.record.inputSnapshot?.dataset;
    return { tone: 'warning', icon: 'otherData', text: fill(c.otherData, { name: snapshot?.name || '—', date: props.formatDate(props.record.createdAt) }), runOnCurrent: canRunOnCurrent, loadCreation: props.canLoadCreation, mapColumns: true };
  }
  if (state === 'error') return { tone: 'error', icon: 'failed', text: fill(c.error, { message: props.record.errorMessage || '' }), review: true };
  // Before what the data did: running it with the settings of now settles both.
  if (props.settingsChanged) return { tone: 'warning', icon: 'stale', text: c.settingsChanged, runChanged: true };
  if (state === 'stale') return fixed ? { tone: 'warning', icon: 'stale', text: c.staleFixed, newCard: true, compare: Boolean(props.record.inputSnapshot && props.record.result) } : { tone: 'warning', icon: 'stale', text: c.staleChanged, rerun: true, duplicateRun: true, fix: true };
  // Kept from a work saved before the calculations were updated.
  if (props.record.result && props.record.engineVersion && props.record.engineVersion !== RSTATS_ENGINE_VERSION) return { tone: 'info', icon: 'stale', text: c.olderVersion, rerun: !fixed, newCard: fixed };
  return fixed ? { tone: 'ok', icon: '', text: '' } : null;
});
</script>

<template>
  <div v-if="view" class="card-status-band" :class="'card-status-band--' + view.tone" role="status" :aria-label="copy.bandLabel" :data-state="view.runChanged ? 'settings' : status.state">
    <span v-if="view.icon" class="card-status-icon"><AppIcon :name="view.icon" /></span>
    <div v-if="view.text" class="card-status-body">
      <p class="card-status-text">{{ view.text }}</p>
      <ul v-if="view.reasons?.length" class="card-status-reasons"><li v-for="reason in view.reasons" :key="reason">{{ reason }}</li></ul>
      <p v-if="view.note" class="card-status-note">{{ view.note }}</p>
      <div v-if="view.runChanged || view.rerun || view.newCard || view.compare || view.runOnCurrent || view.review || view.loadCreation || view.mapColumns" class="card-status-actions">
        <template v-if="view.runChanged">
          <button type="button" class="ui-button ui-button--secondary card-status-run-changed" @click="emit('run-changed')">{{ copy.runChanged }}</button>
          <button type="button" class="ui-button ui-button--secondary card-status-restore" @click="emit('restore-settings')">{{ copy.restoreSettings }}</button>
        </template>
        <button v-if="view.rerun" type="button" class="ui-button ui-button--secondary card-status-rerun" @click="emit('rerun')">{{ copy.rerun }}</button>
        <button v-if="view.duplicateRun" type="button" class="ui-button ui-button--secondary card-status-duplicate-run" @click="emit('duplicate-run')">{{ copy.duplicateRun }}</button>
        <button v-if="view.fix" type="button" class="ui-button ui-button--secondary card-status-fix" @click="emit('fix')">{{ copy.fixWithoutRerun }}</button>
        <button v-if="view.newCard" type="button" class="ui-button ui-button--secondary card-status-new" @click="emit('new-card')">{{ copy.newCard }}</button>
        <button v-if="view.compare" type="button" class="ui-button ui-button--secondary card-status-compare" @click="emit('compare')">{{ copy.compare }}</button>
        <button v-if="view.runOnCurrent" type="button" class="ui-button ui-button--secondary card-status-run" @click="emit('run-on-current')">{{ copy.runOnCurrent }}</button>
        <button v-if="view.loadCreation" type="button" class="ui-button ui-button--secondary card-status-load" @click="emit('load-creation')">{{ copy.loadCreation }}</button>
        <button v-if="view.mapColumns" type="button" class="ui-button ui-button--secondary card-status-map" @click="emit('map-columns')">{{ copy.mapColumns }}</button>
        <button v-if="view.review" type="button" class="ui-button ui-button--secondary card-status-review" @click="emit('review-settings')">{{ copy.reviewSettings }}</button>
      </div>
    </div>
    <div v-if="record.fixed" class="card-status-fixed">
      <span><AppIcon name="fixed" /> {{ copy.fixed }}</span>
      <button type="button" class="ui-button ui-button--text card-status-unfix" @click="emit('unfix')">{{ copy.unfix }}</button>
    </div>
  </div>
</template>

<style scoped>
.card-status-band {
  display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px 12px; margin: 12px 0; padding: 10px 12px;
  border: 1px solid var(--theme-border); border-left-width: 4px; border-radius: 6px; background: var(--theme-bg-secondary); font-size: 14px;
}
.card-status-band--ok { border-left-color: var(--theme-success); }
.card-status-band--info { border-left-color: var(--theme-brand-primary); }
.card-status-band--warning { border-left-color: var(--theme-warning); background: var(--theme-warning-bg); color: var(--theme-warning-text); }
.card-status-band--error { border-left-color: var(--theme-error); background: color-mix(in srgb, var(--theme-error) 8%, var(--theme-bg-primary)); }
.card-status-icon { font-size: 16px; font-weight: 700; line-height: 1.4; }
.card-status-body { flex: 1 1 18rem; min-width: 0; }
.card-status-text, .card-status-note { margin: 0; line-height: 1.5; }
.card-status-note { margin-top: 4px; color: var(--theme-text-secondary); }
.card-status-band--warning .card-status-note { color: inherit; }
.card-status-reasons { margin: 4px 0 0; padding-left: 1.2rem; }
.card-status-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.card-status-fixed { display: flex; align-items: center; gap: 8px; margin-left: auto; font-weight: 700; }
</style>
