<script setup>
// The wizard that finds an analysis (UI specification §31): question cards that come in one after another, each holding
// the data needed to answer it, down to one recommended method with its reason. Answered cards stay and can be changed;
// the later answers that rested on them are taken back. The questions and the rules are in services/test-wizard/ (one flow
// per purpose); this component draws what a flow returns and knows no statistics. Nothing is changed outside until
// "Run" or "Look at the settings" (event `open`).
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import AnalysisVariablePicker from './AnalysisVariablePicker.vue';
import ColumnPages from './ColumnPages.vue';
import ColumnRow from './ColumnRow.vue';
import WizardCard from './WizardCard.vue';
import WizardFigure from './WizardFigure.vue';
import { loadRStatsArea } from '../services/rstats.js';
import { smoothScroller } from '../services/smooth-scroll.js';
import SortableList from './SortableList.vue';
import { changeAnswer, definitionsOf, isBlank, isFactKey, nameOf } from '../services/test-wizard/flow.js';
import { quickBars } from '../services/column-distribution.js';
import { flowOf, wizardSteps } from '../services/test-wizard/index.js';
import { testWizardSources } from '../data/test-wizard-sources.js';
import { testWizardLabel, testWizardTestName, wizardTextWriter } from '../i18n/test-wizard.js';

const props = defineProps({
  // The data as analyses see them (buildAnalysisDataset).
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  // The answers given before, when the wizard is opened again for the same data.
  initial: { type: Object, default: () => ({}) },
});
const emit = defineEmits(['close', 'open']);
const label = computed(() => testWizardLabel(props.locale));
const L = (key, params) => label.value(key, params);
const writer = computed(() => wizardTextWriter(props.locale));
const write = (text) => writer.value(text);

const areas = ref({});
const loadError = ref('');
const element = ref(null);
const body = ref(null);
const cardList = ref(null);
const answers = ref({ ...props.initial });

const needed = computed(() => (flowOf(answers.value.purpose) ? ['tests', 'descriptive', ...(flowOf(answers.value.purpose).areas ?? [])] : []));
watch(needed, (names) => {
  loadError.value = '';
  for (const name of names) {
    if (areas.value[name]) continue;
    loadRStatsArea(name).then((area) => { areas.value = { ...areas.value, [name]: area }; })
      .catch((error) => { if (needed.value.includes(name)) loadError.value = error.message || String(error); });
  }
}, { immediate: true });
const ready = computed(() => needed.value.every((name) => areas.value[name]));
onMounted(() => {
  element.value.showModal();
  body.value.focus();
});

const variablesById = computed(() => new Map(props.dataset.variables.map((variable) => [variable.id, variable])));
// The columns of a question whose choices are all columns: shown with their distributions.
function columnsOf(item) {
  const found = item.options.map((option) => variablesById.value.get(option.value));
  return found.every(Boolean) ? found : null;
}

const steps = computed(() => {
  // While the functions of a purpose are being loaded, its first card stays away.
  const purposeOnly = !ready.value;
  try {
    const all = wizardSteps({ dataset: props.dataset, answers: purposeOnly ? {} : answers.value, rs: areas.value });
    return { cards: all, error: '' };
  } catch (error) {
    return { cards: wizardSteps({ dataset: props.dataset, answers: {}, rs: areas.value }), error: error?.message || String(error) };
  }
});
const cards = computed(() => steps.value.cards);
const result = computed(() => cards.value.find((step) => step.id === 'result') ?? null);
const chosen = computed(() => answers.value.test ?? result.value?.test);
const testName = (test) => testWizardTestName(label.value, test);
const against = computed(() => result.value?.against?.(chosen.value) ?? null);
const sources = computed(() => testWizardSources[chosen.value] ?? []);
const choiceGroups = computed(() => (result.value ? [
  { key: 'sound', tests: result.value.options.sound }, { key: 'discouraged', title: L('tableOneDiscouraged'), tests: result.value.options.discouraged },
].filter((group) => group.tests.length) : []));
const titleOf = (step) => {
  if (step.id === 'result') return L(chosen.value === step.test ? 'testWizardResultTitle' : 'testWizardChosenTitle', { name: testName(chosen.value) });
  return write(step.title) || L('testWizardStopTitle');
};

const invalid = ref({});
// Facts about the columns stay known in another purpose.
const knownFacts = () => Object.fromEntries(Object.entries(answers.value).filter(([key]) => isFactKey(key)));
function answer(key, value) {
  invalid.value = {};
  if (key === 'purpose') { answers.value = { ...knownFacts(), purpose: value }; return; }
  answers.value = changeAnswer(flowOf(answers.value.purpose), answers.value, key, value);
}
function toggle(item, id) {
  const chosenIds = new Set(answers.value[item.key] ?? []);
  if (!chosenIds.delete(id)) chosenIds.add(id);
  // In the order of the columns in the data, not of the clicks.
  const ids = item.options.map((variable) => variable.id).filter((other) => chosenIds.has(other));
  answer(item.key, ids.length ? ids : undefined);
}
// An impossible number (null) stays marked while other answers change: it is why there is no result.
const isInvalid = (item) => Boolean(invalid.value[item.key]) || answers.value[item.key] === null;
function setNumber(item, event) {
  const text = event.target.value.trim();
  const value = Number(text);
  const fits = text !== '' && Number.isFinite(value) && !(item.integer && !Number.isInteger(value))
    && !(value < item.min) && !(value > item.max) && !(value <= item.above) && !(value >= item.below);
  // A number with an initial one: emptied, that one holds again; an impossible one stops the way to the result.
  const next = fits ? value : item.initial !== undefined && text !== '' ? null : undefined;
  if (answers.value[item.key] !== next) answer(item.key, next);
  invalid.value = { ...invalid.value, [item.key]: text !== '' && !fits };
}
// Categories being put in order: kept here until the order is confirmed, then in the answer.
const drafts = ref({});
const orderOf = (item) => {
  const list = answers.value[item.key] ?? drafts.value[item.key];
  return list?.length === item.levels.length && item.levels.every((level) => list.includes(level)) ? list : item.levels;
};
function moveLevel(item, from, to) {
  const list = [...orderOf(item)];
  list.splice(to, 0, ...list.splice(from, 1));
  if (answers.value[item.key]) answer(item.key, list); else drafts.value = { ...drafts.value, [item.key]: list };
}
const go = (target) => { answers.value = { ...knownFacts(), ...target.answers, purpose: target.purpose }; };
// Only the columns that were used in the end are changed in the data.
function finish(analysis, run) {
  const used = new Set(Object.entries(answers.value).flatMap(([key, value]) => (isFactKey(key) && key !== 'people' ? [] : value)));
  const definitions = Object.fromEntries(Object.entries(definitionsOf(answers.value)).filter(([id]) => used.has(id)));
  emit('open', { ...analysis, definitions, run, answers: answers.value });
}
const close = () => emit('close', answers.value);

// Small figures of the columns to choose from.
const present = (variable) => props.dataset.rows.map((row) => row[variable.name]).filter((value) => !isBlank(value));
function barsOf({ variable, kind }) {
  const values = present(variable);
  let counts = [];
  if (kind === 'continuous') {
    const numbers = values.map(Number).filter(Number.isFinite);
    if (!numbers.length) return [];
    counts = quickBars(numbers).map(({ count }) => count); // as in the worksheet and the pickers
  } else {
    const byLevel = new Map((variable.levels ?? []).map((level) => [String(level), 0]));
    for (const value of values) byLevel.set(String(value), (byLevel.get(String(value)) ?? 0) + 1);
    counts = [...byLevel.values()].filter(Boolean);
  }
  const top = Math.max(1, ...counts);
  return counts.map((count) => count / top);
}
// The small figure of a column, made when the column is first listed: a table can have thousands of columns.
const madeFigures = computed(() => { void props.dataset.rows; return new Map(); });
function figureOf(option) {
  const { id } = option.variable;
  if (!madeFigures.value.has(id)) madeFigures.value.set(id, { bars: barsOf(option), count: new Set(present(option.variable).map(String)).size });
  return madeFigures.value.get(id);
}

// Card names: an earlier answer changes the names of the cards that rest on it (step.about; without it, all earlier
// answers), so that they come in anew.
const names = computed(() => {
  const earlier = [];
  return cards.value.map((step) => {
    const name = [answers.value.purpose && step.id !== 'purpose' ? answers.value.purpose : '', step.id, JSON.stringify(step.about ?? earlier)].join('|');
    for (const item of step.items ?? []) if (item.key) earlier.push(answers.value[item.key] ?? null);
    return name;
  });
});
const domName = (index) => names.value[index].replace(/[^\p{L}\p{N}-]+/gu, '_');
const stateOf = (step) => (cards.value.at(-1) === step && !['result', 'stop'].includes(step.id) ? 'open' : 'done');

// A new card scrolls into view with its entrance; the focus goes with it, except while the arrow keys walk through choices.
let arrowed = false;
function onKeydown(event) { arrowed = event.key.startsWith('Arrow'); }
const scroller = smoothScroller();
onBeforeUnmount(() => { scroller.stop(); element.value?.close(); });
// A question that is added to the open card comes into view too.
watch(() => [names.value.at(-1), cards.value.at(-1)?.items?.length ?? 0], async ([name, count], [before, had]) => {
  if (name !== before || count <= had) return;
  await nextTick();
  if (cardList.value?.lastElementChild) scroller.reveal(body.value, cardList.value.lastElementChild, { calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches });
}, { flush: 'post' });
watch(names, (_, before) => {
  scroller.stop();
  if (before?.length && cardList.value) cardList.value.style.minHeight = `${cardList.value.offsetHeight}px`;
}, { flush: 'pre' });
watch(names, async (now, before) => {
  const release = () => { if (cardList.value) cardList.value.style.minHeight = ''; };
  const last = now.at(-1);
  if (now.length === 1 || before?.includes(last)) { release(); return; }
  await nextTick();
  const node = cardList.value?.lastElementChild;
  if (!node) { release(); return; }
  // Several boxes can be ticked in one question: the focus stays with them.
  if (!arrowed && !cardList.value.contains(document.activeElement?.closest?.('[data-several]'))) node.focus({ preventScroll: true });
  scroller.reveal(body.value, node, { calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches, done: release });
}, { flush: 'post' });
</script>

<template>
  <dialog ref="element" class="test-wizard m-auto w-[min(60rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg" aria-labelledby="test-wizard-title" @cancel.prevent="close">
    <div class="test-wizard-frame flex h-[min(50rem,90vh)] flex-col gap-3 p-6">
      <div>
        <h2 id="test-wizard-title" class="m-0 text-xl font-bold leading-snug">{{ L('testWizardTitle') }}</h2>
        <p class="m-0 ui-help">{{ L('testWizardIntro') }}</p>
      </div>
      <section ref="body" class="test-wizard-body min-h-0 flex-1 overflow-auto" tabindex="-1" :aria-label="L('testWizardTitle')" @keydown.capture="onKeydown" @pointerdown.capture="arrowed = false">
        <p v-if="loadError || steps.error" role="alert">{{ loadError || steps.error }}</p>
        <div ref="cardList" class="test-wizard-cards">
          <WizardCard v-for="(step, index) in cards" :key="names[index]" :name="domName(index)" :data-step="step.id" :data-test="step.id === 'result' ? chosen : undefined" :state="stateOf(step)" :title="titleOf(step)">
            <template v-if="step.data" #data><WizardFigure :figure="step.data" :write="write" :label="L" /></template>

            <template v-for="(item, at) in step.items ?? []" :key="item.key ?? at">
              <div v-if="item.type === 'seen'" class="test-wizard-seen" :class="{ 'is-warning': item.warning }" :role="item.status ? 'status' : undefined"><p v-for="(line, i) in item.lines" :key="i">{{ write(line) }}</p></div>
              <p v-else-if="item.type === 'note'" class="test-wizard-note">{{ write(item.text) }}</p>
              <p v-else-if="item.type === 'counts'" class="test-wizard-counts">{{ write(item.text) }}</p>

              <fieldset v-else-if="item.type === 'choice'" class="test-wizard-question"><legend>{{ write(item.legend) }}</legend>
                <div :class="item.columns ? 'test-wizard-choices--columns' : 'test-wizard-choices'">
                  <label v-for="option in item.options" :key="String(option.value)"><input type="radio" :name="'test-wizard-' + item.key" :value="String(option.value)" :checked="step.id === 'purpose' ? answers.purpose === option.value : answers[item.key] === option.value" @change="answer(item.key, option.value)"> <span>{{ write(option.label) }}<small v-if="option.help">{{ write(option.help) }}</small></span></label>
                </div>
              </fieldset>

              <template v-else-if="item.type === 'column'">
                <p v-if="!item.options.length" class="test-wizard-note" role="status">{{ write(item.empty) }}</p>
                <fieldset v-else class="test-wizard-question"><legend>{{ write(item.legend) }}</legend>
                  <ColumnPages v-slot="{ items }" :items="item.options" :names-of="(option) => [option.variable.name, option.variable.label]" :locale="locale" height="18rem"><div class="test-wizard-columns">
                    <label v-for="option in items" :key="option.variable.id"><input type="radio" :name="'test-wizard-' + item.key" :value="option.variable.id" :checked="answers[item.key] === option.variable.id" @change="answer(item.key, option.variable.id)">
                      <span class="test-wizard-column"><span>{{ nameOf(option.variable) }}</span><small>{{ L('testWizardKind.' + option.kind, { count: figureOf(option).count }) }}</small></span>
                      <svg class="test-wizard-bars" viewBox="0 0 60 24" preserveAspectRatio="none" aria-hidden="true"><rect v-for="(height, i) in figureOf(option).bars" :key="i" :x="(60 * i) / figureOf(option).bars.length + 0.5" :width="Math.max(0.5, 60 / figureOf(option).bars.length - 1)" :y="24 - 24 * height" :height="24 * height" /></svg></label>
                  </div></ColumnPages>
                </fieldset>
              </template>

              <template v-else-if="item.type === 'several'">
                <p v-if="!item.options.length" class="test-wizard-note" role="status">{{ write(item.empty) }}</p>
                <fieldset v-else class="test-wizard-question" data-several><legend>{{ write(item.legend) }}</legend>
                  <ColumnPages v-slot="{ items }" :items="item.options" :locale="locale" height="18rem"><div :class="item.options.length > 6 ? 'test-wizard-columns' : 'test-wizard-choices'">
                    <ColumnRow v-for="variable in items" :key="variable.id" v-slot="{ describedBy }" :variable="variable" :dataset="dataset" :locale="locale"><input type="checkbox" :value="variable.id" :checked="answers[item.key]?.includes(variable.id)" :aria-describedby="describedBy" @change="toggle(item, variable.id)"></ColumnRow>
                  </div></ColumnPages>
                </fieldset>
              </template>

              <template v-else-if="item.type === 'select'">
                <div v-if="item.options.length && columnsOf(item)" class="test-wizard-field"><label :for="'test-wizard-' + item.key">{{ write(item.label) }}</label>
                  <AnalysisVariablePicker :id="'test-wizard-' + item.key" :model-value="answers[item.key] ?? ''" :variables="columnsOf(item)" :dataset="dataset" :locale="locale" :allow-empty="Boolean(item.optional)" empty-label="—" @update:model-value="answer(item.key, $event || undefined)" /></div>
                <label v-else-if="item.options.length" class="test-wizard-field"><span>{{ write(item.label) }}</span>
                  <select :id="'test-wizard-' + item.key" :value="answers[item.key] ?? ''" @change="answer(item.key, $event.target.value || undefined)">
                    <option value="">{{ item.optional ? '—' : L('testWizardChoose') }}</option>
                    <option v-for="option in item.options" :key="option.value" :value="option.value">{{ write(option.label) }}</option>
                  </select></label>
                <p v-else class="test-wizard-note" role="status">{{ write(item.empty) }}</p>
              </template>

              <fieldset v-else-if="item.type === 'order'" class="test-wizard-question"><legend>{{ item.legend }}</legend>
                <SortableList :items="orderOf(item)" :item-key="(level) => level" :item-label="(level) => level" :label="item.legend" :locale="locale" numbered list-class="test-wizard-order" @move="(from, to) => moveLevel(item, from, to)">
                  <template #default="{ item: level }"><span class="test-wizard-column">{{ level }}</span></template>
                </SortableList>
                <label><input type="checkbox" :name="'test-wizard-' + item.key" :checked="Boolean(answers[item.key])" @change="answer(item.key, $event.target.checked ? orderOf(item) : undefined)"> <span>{{ L('testWizardOrderConfirm') }}</span></label>
              </fieldset>

              <div v-else-if="item.type === 'number'" class="test-wizard-field">
                <label :for="'test-wizard-' + item.key">{{ write(item.label) }}</label>
                <small v-if="item.help" :id="'test-wizard-help-' + item.key" class="test-wizard-counts">{{ write(item.help) }}</small>
                <div class="test-wizard-number">
                  <input :id="'test-wizard-' + item.key" type="number" step="any" inputmode="decimal" :value="answers[item.key] === undefined ? item.initial : answers[item.key]" :aria-describedby="item.help ? 'test-wizard-help-' + item.key : undefined" :aria-invalid="isInvalid(item) ? 'true' : undefined" @change="setNumber(item, $event)">
                  <span v-if="isInvalid(item)" class="test-wizard-number-error" role="alert">{{ L('testWizardNumberInvalid') }}</span>
                  <span v-else-if="answers[item.key] === undefined && item.initial === undefined" class="test-wizard-counts">{{ L('testWizardNumberNext') }}</span>
                </div>
              </div>
            </template>

            <div v-if="step.id === 'result'" class="test-wizard-result">
              <template v-if="chosen === step.test"><p v-for="(reason, i) in step.reasons" :key="i" class="test-wizard-reason">{{ write(reason) }}</p></template>
              <div v-if="step.used?.length" class="test-wizard-used"><strong>{{ L('planningUsedTitle') }}</strong><ul><li v-for="({ label, value }, i) in step.used" :key="i">{{ write(label) }}: {{ write(value) }}</li></ul></div>
              <p v-for="(line, i) in step.lines ?? []" :key="'line' + i">{{ write(line) }}</p>
              <div v-if="step.limits.length"><strong>{{ L('testWizardLimits') }}</strong><ul><li v-for="(limit, i) in step.limits" :key="i">{{ write(limit) }}</li></ul></div>
              <p v-if="step.note !== null" class="test-wizard-counts">{{ write(step.note) || L('testWizardSettings') }}</p>
              <p v-if="sources.length" class="test-wizard-sources">{{ L('testWizardSources') }}: <template v-for="(source, i) in sources" :key="source.url">{{ i ? '; ' : '' }}<a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.text }}</a></template></p>
              <details v-if="step.options.sound.length + step.options.discouraged.length > 1" class="test-wizard-other"><summary>{{ L('tableOneWizardOther') }}</summary>
                <div role="radiogroup" :aria-label="L('tableOneWizardOther')">
                  <template v-for="group in choiceGroups" :key="group.key">
                    <p v-if="group.title" class="test-wizard-other-title">{{ group.title }}</p>
                    <template v-for="test in group.tests" :key="test">
                      <label><input type="radio" name="test-wizard-test" :value="test" :checked="test === chosen" @change="answer('test', test)"> <span>{{ testName(test) }}<strong v-if="test === step.test" class="test-wizard-badge">{{ L('tableOneRecommended') }}</strong></span></label>
                      <p v-if="test === chosen && against" class="test-wizard-against" role="status">{{ write(against) }}</p>
                    </template>
                  </template>
                </div>
              </details>
              <div class="test-wizard-actions">
                <button type="button" class="test-wizard-run ui-button ui-button--primary" @click="finish(step.open(chosen), true)">{{ L('testWizardRun') }}</button>
                <button type="button" class="test-wizard-settings ui-button ui-button--secondary" @click="finish(step.open(chosen), false)">{{ L('testWizardSettingsOpen') }}</button>
              </div>
            </div>

            <div v-if="step.open?.length || step.go?.length" class="test-wizard-actions">
              <button v-for="(item, i) in step.go ?? []" :key="'go' + i" type="button" class="test-wizard-go ui-button ui-button--primary" @click="go(item)">{{ write(item.label) }}</button>
              <button v-for="(item, i) in step.id === 'stop' ? step.open ?? [] : []" :key="'open' + i" type="button" class="test-wizard-mixed ui-button ui-button--secondary" @click="finish(item.analysis, false)">{{ write(item.label) }}</button>
            </div>
          </WizardCard>
        </div>
        <p v-if="answers.purpose && !ready" role="status">{{ L('tableOneLoading') }}</p>
      </section>
      <div class="flex justify-end"><button type="button" class="test-wizard-cancel ui-button ui-button--secondary" @click="close">{{ L('tableOneWizardCancel') }}</button></div>
    </div>
  </dialog>
</template>

<style scoped>
.test-wizard::backdrop { background: rgb(0 0 0 / 0.4); }
/* scrollbar-color is inherited from the centre pane, where it is transparent until hovered. */
.test-wizard { scrollbar-color: var(--theme-border-hover) transparent; scrollbar-width: auto; }
.test-wizard-body { position: relative; padding-right: 4px; }
.test-wizard-body:focus { outline: none; }
.test-wizard-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; align-content: start; }
.test-wizard-question { display: grid; gap: 6px; min-width: 0; margin: 0; padding: 8px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--theme-bg-primary); }
.test-wizard-question legend { padding: 0 6px; border-radius: 4px; background: var(--theme-bg-primary); font-weight: 700; }
.test-wizard-question label, .test-wizard-other label { display: flex; align-items: flex-start; gap: 8px; cursor: pointer; }
.test-wizard-question input, .test-wizard-other input { flex: none; margin-top: 5px; }
.test-wizard-question small { display: block; color: var(--theme-text-secondary); font-size: 14px; }
.test-wizard-columns { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); gap: 4px 16px; }
.test-wizard-columns label { min-height: 44px; align-items: center; }
.test-wizard-columns input { margin-top: 0; }
.test-wizard-column { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.test-wizard-bars { flex: none; width: 60px; height: 24px; fill: var(--theme-text-secondary); }
.test-wizard-seen { margin: 0; padding: 6px 10px; border-left: 4px solid var(--theme-brand-primary); border-radius: 4px; background: var(--theme-bg-primary); }
.test-wizard-seen.is-warning { border-left-color: var(--theme-error, currentColor); font-weight: 700; }
.test-wizard-seen p, .test-wizard-result p { margin: 0; }
.test-wizard-counts { margin: 0; color: var(--theme-text-secondary); font-size: 14px; }
.test-wizard-field { display: grid; gap: 4px; }
.test-wizard-field select { width: 100%; min-width: 0; min-height: 44px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; }
.test-wizard-question :deep(.test-wizard-order) { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.test-wizard-question :deep(.sortable-item) { display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 2px 8px; border: 1px solid var(--line); border-radius: 6px; background: var(--theme-bg-primary); }
.test-wizard-result { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.test-wizard-result ul { margin: 4px 0 0; padding-left: 1.4em; list-style: disc; font-size: 14px; }
.test-wizard-other summary { width: fit-content; cursor: pointer; color: var(--theme-text-secondary); }
.test-wizard-other label { padding: 5px 0; }
.test-wizard-other-title { padding-top: 6px; border-top: 1px solid var(--line); color: var(--theme-text-secondary); font-size: 13px; font-weight: 700; }
.test-wizard-against { padding: 0 0 6px 24px; color: var(--theme-text-secondary); font-size: 13px; line-height: 1.5; }
.test-wizard-badge { margin-left: 6px; padding: 1px 6px; border: 1px solid currentColor; border-radius: 999px; color: var(--theme-success); font-size: 12px; white-space: nowrap; }
.test-wizard-choices--columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(24rem, 100%), 1fr)); gap: 8px 24px; }
.test-wizard-question > label { min-height: 28px; }
.test-wizard-number { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
.test-wizard-number input { width: 12rem; max-width: 100%; min-height: 44px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; }
.test-wizard-number input[aria-invalid="true"] { border-color: var(--theme-error); }
.test-wizard-number-error { color: var(--theme-error); font-size: 14px; }
.test-wizard-sources { font-size: 13px; }
.test-wizard-actions { display: flex; flex-wrap: wrap; gap: 8px; }
@media (max-width: 640px), (max-height: 700px) { .test-wizard-frame { padding: 12px; gap: 8px; } }
@media (max-width: 640px) { .test-wizard-body { font-size: 14px; line-height: 1.45; } }
</style>
