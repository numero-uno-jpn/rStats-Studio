<script setup>
import AppIcon from './AppIcon.vue';
// Variable details: the definitions analyses apply to one column (services/data-definitions.js).
// Missing codes and a numeric missing range for every column; category order for categorical
// columns. Emits 'update' with a patch of the variable ({ missingCodes, missingRange, levels });
// an empty list or null removes that definition.
import { computed, ref, watch } from 'vue';
import { variableDefinitionMessages } from '../i18n/app-copy.js';
import InfoTip from './InfoTip.vue';
import { getInterfaceHelp } from '../i18n/help/interface.js';
import { isUserMissing, orderedLevels } from '../services/data-definitions.js';

const MAX_LEVELS = 50;
// Common missing-value codes offered when they occur in the column.
const COMMON_CODES = ['-9', '-99', '-999', '-9999', '99', '999', '9999', '.', 'NA', 'N/A', 'n/a', 'unknown', 'Unknown', '不明', '無回答', '未回答', '欠損'];

const props = defineProps({
  variable: { type: Object, required: true },
  rows: { type: Array, required: true },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['update']);

const copy = computed(() => variableDefinitionMessages[props.locale] || variableDefinitionMessages.en);
const help = (key) => getInterfaceHelp(props.locale, key) || getInterfaceHelp('en', key);
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
const idBase = computed(() => 'variable-definitions-' + props.variable.id);
const isBlank = (value) => value === null || value === undefined || value === '';
const values = computed(() => props.rows.map((row) => row[props.variable.name]));
const numeric = computed(() => ['number', 'integer'].includes(props.variable.type));
const categorical = computed(() => props.variable.role !== 'id'
  && (['nominal', 'ordinal'].includes(props.variable.role) || ['factor', 'text'].includes(props.variable.type)));

// --- missing values ---
const codes = computed(() => props.variable.missingCodes || []);
const blankCount = computed(() => values.value.filter(isBlank).length);
const userMissingCount = computed(() => values.value.filter((value) => isUserMissing(props.variable, value)).length);
// How many cells each code or the range makes missing (compared as text, as isUserMissing does).
const valueCounts = computed(() => {
  const counts = new Map();
  for (const value of values.value) {
    if (isBlank(value)) continue;
    const text = String(value).trim();
    counts.set(text, (counts.get(text) ?? 0) + 1);
  }
  return counts;
});
const codeCount = (code) => valueCounts.value.get(String(code).trim()) ?? 0;
const rangeCount = computed(() => {
  const range = props.variable.missingRange;
  if (!range || !numeric.value) return 0;
  return values.value.filter((value) => !isBlank(value) && Number.isFinite(Number(value)) && Number(value) >= range.low && Number(value) <= range.high).length;
});
const suggestedCodes = computed(() => COMMON_CODES.filter((code) => valueCounts.value.has(code) && !codes.value.includes(code)));
const codeDraft = ref('');
function addCode(code = codeDraft.value) {
  const text = String(code).trim();
  if (!text || codes.value.includes(text)) { codeDraft.value = ''; return; }
  emit('update', { missingCodes: [...codes.value, text] });
  codeDraft.value = '';
}
function removeCode(code) {
  emit('update', { missingCodes: codes.value.filter((item) => item !== code) });
}

const rangeLow = ref('');
const rangeHigh = ref('');
const rangeError = ref(false);
watch(() => [props.variable.id, props.variable.missingRange?.low, props.variable.missingRange?.high], () => {
  rangeLow.value = props.variable.missingRange ? String(props.variable.missingRange.low) : '';
  rangeHigh.value = props.variable.missingRange ? String(props.variable.missingRange.high) : '';
  rangeError.value = false;
}, { immediate: true });
function applyRange() {
  const low = Number(rangeLow.value);
  const high = Number(rangeHigh.value);
  if (String(rangeLow.value).trim() === '' || String(rangeHigh.value).trim() === ''
    || !Number.isFinite(low) || !Number.isFinite(high) || low > high) {
    rangeError.value = true;
    return;
  }
  rangeError.value = false;
  emit('update', { missingRange: { low, high } });
}
function clearRange() {
  rangeError.value = false;
  emit('update', { missingRange: null });
}

// --- category order ---
// Values counted after the missing definitions, so missing codes are not listed as categories.
const categoryValues = computed(() => values.value.filter((value) => !isUserMissing(props.variable, value)));
const distinctCount = computed(() => new Set(categoryValues.value.filter((value) => !isBlank(value)).map(String)).size);
const levels = computed(() => orderedLevels(props.variable, categoryValues.value, { includeUnobserved: true }));
const observed = computed(() => new Set(categoryValues.value.filter((value) => !isBlank(value)).map(String)));
const levelList = ref(null);

function setLevels(next) {
  emit('update', { levels: next });
}
function moveLevel(index, offset, focus = false) {
  const target = index + offset;
  if (target < 0 || target >= levels.value.length) return;
  const next = levels.value.slice();
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  setLevels(next);
  if (focus) requestAnimationFrame(() => levelList.value?.querySelectorAll('li')[target]?.focus());
}
function removeLevel(level) {
  setLevels(levels.value.filter((item) => item !== level));
}
function onLevelKeydown(event, index) {
  if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  moveLevel(index, event.key === 'ArrowUp' ? -1 : 1, true);
}
let dragIndex = -1;
const dropIndex = ref(-1);
function onDragStart(event, index) {
  dragIndex = index;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', levels.value[index]);
}
function onDrop(index) {
  if (dragIndex >= 0 && dragIndex !== index) moveLevel(dragIndex, index - dragIndex);
  dragIndex = -1;
  dropIndex.value = -1;
}
</script>

<template>
  <div class="variable-definitions flex flex-col gap-4 font-sans text-fg">
    <!-- Missing values as three rules, like SPSS's missing values and jamovi / JASP: empty cells are always
         missing; values (codes) and, for numbers, a range can be added. Each rule shows how many cells it makes
         missing. Nothing rewrites the data. -->
    <section class="variable-missing flex flex-col gap-2" :aria-labelledby="idBase + '-missing'">
      <div class="flex items-center gap-2"><h3 :id="idBase + '-missing'" class="m-0 ui-section-title">{{ copy.missingTitle }}</h3><InfoTip :label="help('missingCodes').label" :text="help('missingCodes').text" /></div>
      <p class="m-0 variable-missing-total"><strong>{{ fill(copy.totalMissing, { n: blankCount + userMissingCount, rows: values.length }) }}</strong></p>
      <p class="m-0 ui-help">{{ copy.missingHelp }}</p>
      <ol class="m-0 flex list-none flex-col gap-2 p-0">
        <li class="variable-missing-rule">
          <div class="variable-missing-rule-head"><span>1. {{ copy.blankRuleTitle }}</span><span class="variable-missing-rule-count"><span class="variable-blank-count">{{ blankCount }}</span> {{ copy.cells }}</span></div>
          <p class="m-0 ui-help">{{ copy.blankRuleText }}</p>
        </li>
        <li class="variable-missing-rule">
          <div class="variable-missing-rule-head"><span>2. {{ copy.codesTitle }}</span><span class="variable-missing-rule-count"><span class="variable-user-missing-count">{{ userMissingCount }}</span> {{ copy.cells }}</span></div>
          <p class="m-0 ui-help">{{ copy.codesHelp }}</p>
          <ul v-if="codes.length" class="m-0 list-none p-0 missing-code-list flex flex-wrap gap-2" :aria-label="copy.codesTitle">
            <li v-for="code in codes" :key="code" class="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 py-0.5 pl-3 pr-1 text-xs">
              <code class="font-mono">{{ code }}</code><span class="text-fg-muted">({{ codeCount(code) }})</span>
              <button type="button" class="ui-icon-button size-7 border-transparent" :aria-label="copy.remove + ': ' + code" @click="removeCode(code)"><AppIcon name="close" /></button>
            </li>
          </ul>
          <form class="flex flex-wrap items-center gap-2" @submit.prevent="addCode()">
            <label class="sr-only" :for="idBase + '-code'">{{ copy.codeInput }}</label>
            <input :id="idBase + '-code'" v-model="codeDraft" class="ui-input w-32" type="text" autocomplete="off" :placeholder="copy.codePlaceholder">
            <button type="submit" class="ui-button ui-button--secondary ui-button--dense" :disabled="!codeDraft.trim()">{{ copy.add }}</button>
          </form>
          <div v-if="suggestedCodes.length" class="flex flex-wrap items-center gap-2">
            <span class="ui-help">{{ copy.suggested }}</span>
            <button v-for="code in suggestedCodes" :key="code" type="button" class="ui-chip missing-code-suggestion" @click="addCode(code)">+ <code class="font-mono">{{ code }}</code> ({{ codeCount(code) }})</button>
          </div>
        </li>
        <li v-if="numeric" class="variable-missing-rule">
          <div class="variable-missing-rule-head"><span>3. {{ copy.rangeTitle }}</span><span class="variable-missing-rule-count">{{ rangeCount }} {{ copy.cells }}</span></div>
          <p class="m-0 ui-help">{{ copy.rangeHelp }}</p>
          <div class="flex flex-wrap items-center gap-2">
            <label class="flex items-center gap-1 text-xs">{{ copy.rangeLow }}<input :id="idBase + '-range-low'" v-model="rangeLow" class="ui-input w-20" type="text" inputmode="decimal" :aria-invalid="rangeError ? 'true' : 'false'"></label>
            <label class="flex items-center gap-1 text-xs">{{ copy.rangeHigh }}<input :id="idBase + '-range-high'" v-model="rangeHigh" class="ui-input w-20" type="text" inputmode="decimal" :aria-invalid="rangeError ? 'true' : 'false'"></label>
            <button type="button" class="ui-button ui-button--secondary ui-button--dense" @click="applyRange">{{ copy.applyRange }}</button>
            <button v-if="variable.missingRange" type="button" class="ui-button ui-button--text ui-button--dense" @click="clearRange">{{ copy.clearRange }}</button>
          </div>
          <p v-if="rangeError" class="m-0 text-xs text-danger" role="alert">{{ copy.rangeInvalid }}</p>
        </li>
      </ol>
    </section>

    <section v-if="categorical" class="flex flex-col gap-2" :aria-labelledby="idBase + '-levels'">
      <h3 :id="idBase + '-levels'" class="m-0 ui-section-title">{{ copy.levelsTitle }}</h3><InfoTip :label="help('levelOrder').label" :text="help('levelOrder').text" />
      <p v-if="distinctCount > MAX_LEVELS" class="ui-help">{{ fill(copy.tooManyLevels, { n: distinctCount, max: MAX_LEVELS }) }}</p>
      <template v-else-if="levels.length">
        <p class="m-0 ui-help">{{ copy.levelsHelp }}</p>
        <ol ref="levelList" class="m-0 list-none p-0 level-order-list flex flex-col gap-1" :aria-labelledby="idBase + '-levels'">
          <li v-for="(level, index) in levels" :key="level" tabindex="0" draggable="true" :data-level="level"
            class="flex items-center gap-2 rounded-md border bg-surface px-2 py-1 text-xs"
            :class="dropIndex === index ? 'border-brand' : 'border-line'"
            @keydown="onLevelKeydown($event, index)" @dragstart="onDragStart($event, index)"
            @dragover.prevent="dropIndex = index" @dragleave="dropIndex = -1" @drop.prevent="onDrop(index)">
            <span class="cursor-grab text-fg-muted"><AppIcon name="drag" /></span>
            <span class="min-w-6 text-fg-muted">{{ index + 1 }}.</span>
            <span class="flex-1 break-all">{{ level }}<span v-if="!observed.has(level)" class="ml-2 text-fg-muted">({{ copy.notObserved }})</span></span>
            <button type="button" class="ui-icon-button level-move-up" :disabled="index === 0" :aria-label="copy.moveUp + ': ' + level" @click="moveLevel(index, -1)"><AppIcon name="up" /></button>
            <button type="button" class="ui-icon-button level-move-down" :disabled="index === levels.length - 1" :aria-label="copy.moveDown + ': ' + level" @click="moveLevel(index, 1)"><AppIcon name="down" /></button>
            <button v-if="!observed.has(level)" type="button" class="ui-icon-button" :aria-label="copy.remove + ': ' + level" @click="removeLevel(level)"><AppIcon name="close" /></button>
          </li>
        </ol>
        <div><button v-if="variable.levels?.length" type="button" class="ui-button ui-button--text ui-button--dense level-order-reset" @click="setLevels([])">{{ copy.resetLevels }}</button></div>
      </template>
    </section>
  </div>
</template>
