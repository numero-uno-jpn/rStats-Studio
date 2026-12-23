<script setup>
// Settings of "Divide into groups": where the cut points come from, the points themselves between the names of the groups,
// which group a value equal to a point belongs to, and how the groups are called.
import { computed } from 'vue';
import AppIcon from '../AppIcon.vue';
import { transformText } from '../../i18n/data-transform.js';
import { CUT_METHODS } from '../../services/transforms/operations.js';

// { method, groups, breaks (numbers, or '' while empty), closed, style, own (names typed by the user) }
const params = defineModel({ type: Object, required: true });
const props = defineProps({
  locale: { type: String, required: true },
  labels: { type: Array, required: true },
  problem: { type: String, default: '' },
});
const T = computed(() => transformText(props.locale));
const MAX_GROUPS = 10;
const set = (patch) => { params.value = { ...params.value, ...patch }; };
const setBreak = (index, text) => set({ method: 'manual', breaks: params.value.breaks.map((value, i) => (i === index ? (text === '' ? '' : Number(text)) : value)) });
const names = () => (params.value.style === 'own' ? props.labels.slice() : null);
function addBreak() {
  const own = names();
  own?.push('');
  set({ method: 'manual', breaks: [...params.value.breaks, ''], ...(own ? { own } : {}) });
}
function removeBreak(index) {
  const own = names();
  own?.splice(index + 1, 1);
  set({ method: 'manual', breaks: params.value.breaks.filter((_, i) => i !== index), ...(own ? { own } : {}) });
}
const setName = (index, text) => set({ style: 'own', own: props.labels.map((name, i) => (i === index ? text : name)) });
const setStyle = (style) => set({ style, ...(style === 'own' ? { own: props.labels.slice() } : {}) });
const fewer = computed(() => ['width', 'count'].includes(params.value.method) && params.value.breaks.length > 0 && params.value.breaks.length + 1 < params.value.groups);
</script>

<template>
  <div class="transform-pair">
    <label class="transform-field">{{ T('cutMethod') }}
      <select id="transform-cut-method" class="transform-input" :value="params.method" @change="set({ method: $event.target.value })"><option v-for="method in CUT_METHODS" :key="method" :value="method">{{ T('cut.' + method) }}</option></select></label>
    <label v-if="['width', 'count'].includes(params.method)" class="transform-field">{{ T('groupCount') }}
      <select id="transform-groups" class="transform-input" :value="params.groups" @change="set({ groups: Number($event.target.value) })"><option v-for="n in MAX_GROUPS - 1" :key="n" :value="n + 1">{{ n + 1 }}</option></select></label>
  </div>
  <p v-if="fewer" class="transform-note">{{ T('fewerGroups', { n: params.breaks.length + 1 }) }}</p>
  <fieldset class="transform-groups">
    <legend>{{ T('groupsAndCuts') }}</legend>
    <template v-for="(name, index) in labels" :key="index">
      <input class="transform-input transform-group-name" type="text" :value="name" :aria-label="T('groupName', { n: index + 1 })" @input="setName(index, $event.target.value)">
      <div v-if="index < params.breaks.length" class="transform-cut">
        <input class="transform-input is-number transform-cut-point" type="number" step="any" :value="params.breaks[index]" :aria-label="T('cutPoint', { n: index + 1 })" @input="setBreak(index, $event.target.value)">
        <button v-if="params.breaks.length > 1" type="button" class="transform-remove" :aria-label="T('removeCut', { n: index + 1 })" :title="T('removeCut', { n: index + 1 })" @click="removeBreak(index)"><AppIcon name="close" /></button>
      </div>
    </template>
    <button v-if="params.breaks.length < MAX_GROUPS - 1" type="button" class="ui-button ui-button--text transform-add-cut" @click="addBreak">{{ T('addCut') }}</button>
  </fieldset>
  <p v-if="problem" class="transform-problem" role="alert">{{ problem }}</p>
  <div class="transform-pair">
    <label class="transform-field">{{ T('closed') }}
      <select id="transform-closed" class="transform-input" :value="params.closed" @change="set({ closed: $event.target.value })"><option value="left">{{ T('closed.left') }}</option><option value="right">{{ T('closed.right') }}</option></select></label>
    <label class="transform-field">{{ T('labelStyle') }}
      <select id="transform-style" class="transform-input" :value="params.style" @change="setStyle($event.target.value)"><option v-for="style in ['words', 'signs', 'numbers', 'own']" :key="style" :value="style">{{ T('style.' + style) }}</option></select></label>
  </div>
  <p class="transform-note">{{ T('cutKept') }}</p>
</template>

<style scoped>
.transform-groups { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; margin: 0; padding: 0; border: 0; }
.transform-group-name { width: min(100%, 18rem); }
.transform-cut { display: flex; align-items: center; gap: 6px; margin-left: 24px; padding-left: 12px; border-left: 2px solid var(--theme-border-hover); }
.transform-remove { width: 32px; height: 32px; border: 0; border-radius: 6px; background: none; color: var(--theme-text-secondary); cursor: pointer; }
.transform-remove:hover { background: var(--theme-btn-secondary-hover); color: var(--theme-text-primary); }
</style>
