<script setup>
// Settings of "Join another file": the file, which columns say that two rows belong together, and which rows stay.
import { computed, onBeforeUnmount, ref } from 'vue';
import { encodingChoices, importNotes, naTextNote, reshapeText } from '../../i18n/data-reshape.js';
import { importText } from '../../i18n/import-warnings.js';
import { readData } from '../../services/read-data.js';

const params = defineModel({ type: Object, required: true }); // { other, keys: [[id, id]], keep, reading }
const props = defineProps({ locale: { type: String, required: true }, dataset: { type: Object, required: true } });
const T = computed(() => reshapeText(props.locale));
const busy = computed(() => Boolean(params.value.reading)); // while it is read, nothing can be joined
const problem = ref('');
const input = ref(null);
let file = null;
let options = {}; // of the reader, for this file
let request = 0; // only the file asked for last counts
const set = (patch) => { params.value = { ...params.value, ...patch }; };

const NO_FILE = { other: null, keys: [['', '']] };
async function open(change = {}, before = {}) {
  const mine = ++request;
  options = { ...options, ...change };
  set({ ...before, reading: true });
  problem.value = '';
  try {
    const other = await readData(file, options, { locale: props.locale });
    if (mine !== request) return;
    // Columns with the same name probably mean the same: an ID first.
    const same = props.dataset.variables.flatMap((variable) => { const partner = other.variables.find(({ name }) => name.trim().toLowerCase() === variable.name.trim().toLowerCase()); return partner ? [[variable, partner]] : []; });
    const [found] = [...same].sort(([a], [b]) => (b.role === 'id') - (a.role === 'id'));
    set({ other, reading: false, keys: [found ? found.map(({ id }) => id) : ['', '']] });
  } catch (error) {
    if (mine !== request) return;
    set({ ...NO_FILE, reading: false });
    if (input.value) input.value.value = ''; // the same file can be chosen again once it is put right
    problem.value = `${T.value('cannotRead')} (${importText(error.message, props.locale)})`;
  }
}
function choose(event) {
  [file] = event.target.files;
  options = {};
  if (file) open({}, NO_FILE);
}
onBeforeUnmount(() => {
  request += 1;
  if (busy.value) set({ ...NO_FILE, reading: false });
});
const setKey = (at, side, id) => set({ keys: params.value.keys.map((pair, i) => (i === at ? pair.map((old, j) => (j === side ? id : old)) : pair)) });
</script>

<template>
  <div class="transform-field">
    <label for="reshape-file">{{ T('otherFile') }}</label>
    <input id="reshape-file" ref="input" class="transform-input" type="file" accept=".csv,.csv2,.tsv,.tab,.txt,.json,.yaml,.yml,.xlsx,.sas7bdat,.xpt,.sav,.zsav,.por,.dta" @change="choose">
    <p v-if="busy" class="transform-note" role="status">{{ T('reading') }}</p>
    <p v-else-if="problem" class="transform-problem" role="alert">{{ problem }}</p>
    <p v-else class="transform-note">{{ T('fileNote') }}</p>
  </div>
  <template v-if="params.other">
    <label v-if="params.other.importMetadata.availableSheets?.length > 1" class="transform-field">{{ T('sheet') }}
      <select class="transform-input" :value="params.other.importMetadata.sheet" @change="open({ xlsx: { sheet: $event.target.value } })"><option v-for="sheet in params.other.importMetadata.availableSheets" :key="sheet">{{ sheet }}</option></select></label>
    <label v-if="params.other.importMetadata.chooseEncoding" class="transform-field">{{ T('encoding') }}
      <select class="transform-input" :value="params.other.importMetadata.encoding" :disabled="busy" @change="open({ delimited: { encoding: $event.target.value } })"><option v-for="choice in encodingChoices(params.other.importMetadata.encoding, locale)" :key="choice.value" :value="choice.value">{{ choice.label }}</option></select>
      <span class="transform-note">{{ T('encodingNote') }}</span></label>
    <p v-for="note in importNotes(params.other.importMetadata, locale)" :key="note" class="transform-note">{{ note }}</p>
    <template v-if="naTextNote(params.other.importMetadata, locale)">
      <p class="transform-note">{{ naTextNote(params.other.importMetadata, locale) }}</p>
      <label class="join-na"><input type="checkbox" :checked="params.other.importMetadata.naText.kept" :disabled="busy" @change="open({ naText: $event.target.checked })"> {{ T('naOption') }}</label>
    </template>
    <fieldset class="join-keys">
      <legend>{{ T('keys') }}</legend>
      <p class="transform-note">{{ T('keysNote') }}</p>
      <div v-for="(pair, at) in params.keys" :key="at" class="join-pair">
        <label v-for="(data, side) in [dataset, params.other]" :key="side" class="transform-field">{{ T(side ? 'keyThere' : 'keyHere') }}
          <select class="transform-input" :data-key="side ? 'there' : 'here'" :value="pair[side]" @change="setKey(at, side, $event.target.value)"><option value="">—</option><option v-for="variable in data.variables" :key="variable.id" :value="variable.id">{{ variable.name }}</option></select></label>
        <button v-if="at" type="button" class="ui-button ui-button--text" @click="set({ keys: params.keys.filter((_, i) => i !== at) })">{{ T('removeKey') }}</button>
      </div>
      <button type="button" class="ui-button ui-button--text" @click="set({ keys: [...params.keys, ['', '']] })">{{ T('addKey') }}</button>
    </fieldset>
    <fieldset class="transform-choices is-list">
      <legend>{{ T('keep') }}</legend>
      <label v-for="keep in ['left', 'both', 'all']" :key="keep"><input type="radio" name="reshape-keep" :value="keep" :checked="params.keep === keep" @change="set({ keep })"> {{ T('keep.' + keep) }}</label>
    </fieldset>
  </template>
</template>

<style scoped>
.join-na { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 400; }
.join-keys { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; min-width: 0; margin: 0; padding: 0; border: 0; }
.join-pair { display: flex; flex-wrap: wrap; align-items: end; gap: 8px 16px; width: 100%; }
.join-pair .transform-field { flex: 1 1 11rem; }
</style>
