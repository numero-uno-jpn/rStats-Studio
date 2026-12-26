<script setup>
// The numbers of the CONSORT flow diagram (charts/consort.js), above the chart's settings.
import { computed } from 'vue';
import { chartKindText } from '../i18n/chart-kinds.js';
import { armName, CONSORT_DESIGNS, consortEmpty, included, MOST_ARMS, normalizeConsort, sequenceName, shownArms } from '../charts/consort.js';
import { unlessTyping } from '../services/typing.js';

const props = defineProps({ modelValue: { type: Object, required: true }, locale: { type: String, default: 'en' } });
const emit = defineEmits(['update:modelValue']);
const T = computed(() => chartKindText(props.locale));
const state = computed(() => normalizeConsort(props.modelValue, T.value));
const example = computed(() => !CONSORT_DESIGNS.includes(props.modelValue?.design));
const save = (changes) => emit('update:modelValue', { ...state.value, ...changes });
const number = (event) => Math.max(0, Math.round(Number(event.target.value) || 0));

/** The groups or sequences as shown: their names and fields, [key, label, kind]. */
const units = computed(() => {
  const N = (key, label = key) => [key, T.value(`consort.${label}`), 'number'];
  const R = (key) => [`${key}Reasons`, T.value('consort.reasons'), 'reasons'];
  if (state.value.design === 'crossover') {
    return { list: 'sequences', items: state.value.sequences.map((item, i) => ({ item, name: sequenceName(item, i), fields: [
      ['label', T.value('consort.name'), 'text'], N('allocated'),
      ['treatment1', `${T.value('consort.period1')}: ${T.value('consort.treatment')}`, 'text'], N('out1', 'out'), R('out1'),
      ['treatment2', `${T.value('consort.period2')}: ${T.value('consort.treatment')}`, 'text'], N('out2', 'out'), R('out2'), N('analysed'),
    ] })) };
  }
  const single = state.value.design === 'single';
  return { list: 'arms', items: shownArms(state.value).map((item, i) => ({ item, name: single ? T.value('consort.followup') : armName(item, i, T.value), fields: [
    ...(single ? [] : [['label', T.value('consort.name'), 'text'], N('allocated'), N('notReceived'), R('notReceived')]),
    N('lost'), R('lost'), N('discontinued'), R('discontinued'), N('analysed'), N('notAnalysed'), R('notAnalysed'),
  ] })) };
});
function setUnit(index, key, value) {
  const { list } = units.value;
  save({ [list]: state.value[list].map((item, i) => (i === index ? { ...item, [key]: value } : item)) });
}
/** Reasons are asked for where there is someone to explain, or where some are written. */
const asked = (item, [key, , kind]) => kind !== 'reasons' || item[key] || item[key.replace('Reasons', '')] > 0;
</script>

<template>
  <div class="consort-form">
    <p v-if="example" class="consort-hint">{{ T('consort.example') }}</p>
    <label>{{ T('consort.design') }}
      <select id="consort-design" :value="state.design" @change="save({ design: $event.target.value })">
        <option v-for="design in CONSORT_DESIGNS" :key="design" :value="design">{{ T('consort.design.' + design) }}</option>
      </select></label>
    <label v-if="state.design === 'parallel'">{{ T('consort.groups') }}
      <select id="consort-groups" :value="state.groups" @change="save({ groups: Number($event.target.value) })">
        <option v-for="n in MOST_ARMS - 1" :key="n" :value="n + 1">{{ n + 1 }}</option>
      </select></label>
    <button type="button" class="ui-button ui-button--text consort-clear" @click="emit('update:modelValue', consortEmpty(state))">{{ T('consort.clear') }}</button>
    <details open>
      <summary>{{ T('consort.enrollment') }}</summary>
      <div class="consort-fields">
        <label>{{ T('consort.assessed') }}<input id="consort-assessed" type="number" min="0" step="1" :value="unlessTyping('consort-assessed', state.assessed)" @change="save({ assessed: number($event) })"></label>
        <label>{{ T('consort.excluded') }}<input id="consort-excluded" type="number" min="0" step="1" :value="unlessTyping('consort-excluded', state.excluded)" @change="save({ excluded: number($event) })"></label>
        <label v-if="state.excluded || state.excludedReasons">{{ T('consort.reasons') }}<textarea id="consort-excluded-reasons" rows="3" :value="unlessTyping('consort-excluded-reasons', state.excludedReasons)" :placeholder="T('consort.reasonsHint')" @change="save({ excludedReasons: $event.target.value })"></textarea></label>
        <p>{{ T(state.design === 'single' ? 'consort.enrolled' : 'consort.randomized') }}: <strong>{{ included(state) }}</strong></p>
      </div>
    </details>
    <details v-for="({ item, name, fields }, index) in units.items" :key="units.list + index" open>
      <summary>{{ name }}</summary>
      <div class="consort-fields">
        <template v-for="field in fields" :key="field[0]">
          <label v-if="asked(item, field)">{{ field[1] }}
            <textarea v-if="field[2] === 'reasons'" :id="`consort-${index}-${field[0]}`" rows="2" :value="unlessTyping(`consort-${index}-${field[0]}`, item[field[0]])" :placeholder="T('consort.reasonsHint')" @change="setUnit(index, field[0], $event.target.value)"></textarea>
            <input v-else-if="field[2] === 'number'" :id="`consort-${index}-${field[0]}`" type="number" min="0" step="1" :value="unlessTyping(`consort-${index}-${field[0]}`, item[field[0]])" @change="setUnit(index, field[0], number($event))">
            <input v-else :id="`consort-${index}-${field[0]}`" type="text" :value="unlessTyping(`consort-${index}-${field[0]}`, item[field[0]])" :placeholder="field[0] === 'label' ? name : ''" @change="setUnit(index, field[0], $event.target.value)">
          </label>
        </template>
      </div>
    </details>
  </div>
</template>

<style scoped>
.consort-form { display: grid; gap: 10px; }
.consort-form p { margin: 0; }
.consort-hint { padding: 8px 10px; border-radius: 6px; background: var(--theme-btn-secondary-hover); }
.consort-form label { display: grid; gap: 4px; color: var(--theme-text-secondary); }
.consort-form :is(select, input, textarea) {
  box-sizing: border-box; width: 100%; min-width: 0; min-height: 40px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; resize: vertical;
}
.consort-clear { justify-self: start; }
.consort-form details { padding-bottom: 8px; border-bottom: 1px solid var(--line); }
.consort-form summary { padding: 4px 0; cursor: pointer; font-weight: 700; overflow-wrap: anywhere; }
.consort-form :is(select, input, textarea, summary):focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.consort-fields { display: grid; gap: 10px; padding-top: 6px; }
</style>
