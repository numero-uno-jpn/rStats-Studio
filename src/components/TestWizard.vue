<script setup>
// The wizard that finds a test for comparing groups (UI specification §31): question cards that come in one after another,
// each holding the data needed to answer it, down to one recommended test with its reason. Answered cards stay and can be
// changed; the later answers that rested on them are taken back. The rules are in services/test-wizard.js. Nothing is
// changed outside until "Run" or "Look at the settings" (event `open`).
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import WizardCard from './WizardCard.vue';
import WizardDataFigure from './WizardDataFigure.vue';
import { loadRStatsAreas, loadRStatsPlot } from '../services/rstats.js';
import { smoothScroller } from '../services/smooth-scroll.js';
import { BELIEFS, recommendSummary } from '../services/table-one-wizard.js';
import {
  analysisFor, centreOf, comparesPairs, groupChoices, limitsOf, mixedModelFor, outcomeChoices, recommendation, repeatedChoices, stopReason, withAnswer, wizardCards, wizardFacts,
} from '../services/test-wizard.js';
import { testWizardLabel, testWizardTestName } from '../i18n/test-wizard.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  // The data as analyses see them (buildAnalysisDataset).
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['close', 'open']);
const label = computed(() => testWizardLabel(props.locale));
const L = (key, params) => label.value(key, params);

const rs = ref(null);
const plot = ref(null);
const loadError = ref('');
const element = ref(null);
const body = ref(null);
const cardList = ref(null);
const answers = ref({});

watch(() => props.open, async (open) => {
  if (!open) { if (element.value?.open) element.value.close(); return; }
  answers.value = {};
  loadError.value = '';
  if (!rs.value) loadRStatsAreas(['tests', 'descriptive']).then((areas) => { rs.value = areas; }).catch((error) => { loadError.value = error.message || String(error); });
  if (!plot.value) loadRStatsPlot().then((module) => { plot.value = module; }).catch(() => { /* the list stays without its small figures */ });
  await nextTick();
  if (!element.value?.open) element.value?.showModal();
  await nextTick();
  body.value?.focus();
});

const nameOf = (variable) => variable?.label || variable?.name || '';
const numberText = (value, digits = 4) => new Intl.NumberFormat(props.locale, { maximumSignificantDigits: digits }).format(value);
const answer = (key, value) => { answers.value = withAnswer(answers.value, key, value); };
const facts = computed(() => (rs.value ? wizardFacts(props.dataset, answers.value, rs.value) : { kind: null }));
const steps = computed(() => (props.open && rs.value ? wizardCards(answers.value, facts.value) : []));
const has = (step) => steps.value.includes(step);

// The first card: each column with its kind and a small figure of its values.
const outcomes = computed(() => (props.open ? outcomeChoices(props.dataset) : []));
function smallBars({ variable, kind }) {
  const values = props.dataset.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '' && !Number.isNaN(value));
  if (kind === 'continuous') {
    if (!plot.value) return [];
    try { return plot.value.histPlotData(values.map(Number).filter(Number.isFinite)).layers.bars.map((bar) => bar.count); } catch { return []; }
  }
  const counts = new Map((variable.levels ?? []).map((level) => [String(level), 0]));
  for (const value of values) counts.set(String(value), (counts.get(String(value)) ?? 0) + 1);
  return [...counts.values()].filter(Boolean);
}
const outcomeList = computed(() => outcomes.value.map((item) => {
  const bars = smallBars(item);
  const top = Math.max(1, ...bars);
  return { ...item, bars: bars.map((count) => count / top), count: new Set(props.dataset.rows.map((row) => row[item.variable.name]).filter((value) => value !== null && value !== undefined && value !== '').map(String)).size };
}));

const groupColumns = computed(() => (facts.value.kind ? groupChoices(props.dataset, answers.value.outcome) : []));
const repeatedColumns = computed(() => (facts.value.kind ? repeatedChoices(props.dataset, answers.value.outcome) : []));
function toggleRepeated(id) {
  const chosen = new Set(answers.value.repeated ?? []);
  if (!chosen.delete(id)) chosen.add(id);
  // In the order of the columns in the data, not of the clicks.
  answer('repeated', repeatedColumns.value.map((variable) => variable.id).filter((item) => chosen.has(item)));
}

// The data of the cards: numbers as histograms by group (or the differences), categories as counts.
const natureGroups = computed(() => (facts.value.differences ? [facts.value.differences] : facts.value.samples ?? []));
const natureName = computed(() => facts.value.differences?.label ?? nameOf(facts.value.outcome));
const centre = computed(() => centreOf(answers.value, facts.value));
const centreText = (cell, which) => (which === 'mean' ? `${numberText(cell?.mean)} (${numberText(cell?.sd, 3)})` : `${numberText(cell?.median)} [${numberText(cell?.q1)}, ${numberText(cell?.q3)}]`);
const seen = computed(() => {
  const shape = facts.value.shape;
  if (!shape) return [];
  const right = shape.side === 'right';
  const form = { symmetric: 'SeeSymmetric', slight: right ? 'SeeSlightRight' : 'SeeSlightLeft', clear: right ? 'SeeRight' : 'SeeLeft', unclear: 'SeeUnclear' }[shape.form];
  return [
    L('tableOneWizard' + form),
    ...(shape.outliers.length ? [L('tableOneWizardSeeOutliers', { count: shape.outliers.length, values: shape.outliers.slice(0, 5).map((value) => numberText(value)).join(', ') + (shape.outliers.length > 5 ? ', …' : '') })] : []),
    ...(shape.small && shape.form !== 'unclear' ? [L('tableOneWizardSeeSmall', { n: shape.smallest })] : []),
  ];
});
const looksSymmetric = computed(() => facts.value.shape?.form === 'symmetric' && !facts.value.shape.outliers.length);
const beliefText = (belief) => L('tableOneWizardBelief' + { symmetric: looksSymmetric.value ? 'SymmetricSeen' : 'SymmetricAnyway', skewed: 'Skewed', score: 'Score', unsure: 'Unsure' }[belief]);

const table = computed(() => {
  const data = facts.value.table;
  if (!data) return null;
  const totals = data.columns.map((_, j) => data.counts.reduce((sum, row) => sum + row[j], 0));
  const repeated = facts.value.design === 'repeated';
  return {
    head: data.columns.map((column) => (repeated ? `${nameOf(facts.value.columns[1])}: ${column}` : column)),
    rows: data.rows.map((level, i) => ({
      label: repeated ? `${nameOf(facts.value.outcome)}: ${level}` : level,
      cells: data.counts[i].map((count, j) => ({
        text: repeated || !totals[j] ? String(count) : `${count} (${numberText((100 * count) / totals[j], 3)}%)`,
        small: !repeated && facts.value.expected?.matrix[i]?.[j] < 5,
      })),
    })),
  };
});
const tooFewNote = computed(() => (facts.value.expected ? L(facts.value.expected.small ? 'tableOneWizardSmallLegend' : 'tableOneWizardExpectedOk', { min: numberText(facts.value.expected.min, 2) }) : ''));

// The conclusion.
const result = computed(() => (has('result') ? recommendation(answers.value, facts.value) : null));
const chosen = computed(() => answers.value.test ?? result.value?.test);
const testName = (test) => testWizardTestName(label.value, test);
const against = computed(() => (result.value ? result.value.against(chosen.value) : null));
const limits = computed(() => (result.value ? limitsOf(chosen.value, answers.value, facts.value) : []));
const pairsName = computed(() => (comparesPairs(chosen.value, answers.value) ? { 'welch-anova': 'Games–Howell', anova: 'Tukey', 'kruskal-wallis': 'Dunn (Holm)' }[chosen.value] : ''));
const natureReason = computed(() => {
  if (facts.value.kind !== 'continuous' || !centre.value || !has('nature')) return '';
  if (answers.value.belief === 'unsure') return L(recommendSummary(facts.value.shape).reason);
  return '';
});
const choiceGroups = computed(() => (result.value ? [
  { key: 'sound', tests: result.value.options.sound }, { key: 'discouraged', title: L('tableOneDiscouraged'), tests: result.value.options.discouraged },
].filter((group) => group.tests.length) : []));
const mixed = computed(() => (has('stop') && answers.value.unit === 'many' ? mixedModelFor(facts.value) : null));
const finish = (analysis, run) => emit('open', { ...analysis, run });

// Card names: an earlier answer changes the names of the cards below it, so that they come in anew.
const cards = computed(() => steps.value.map((step) => {
  const { outcome, design, group, repeated, ordered, pairs, belief } = answers.value;
  const about = [outcome, design, design === 'groups' ? group : (repeated ?? []).length > 1 ? 'more' : 'two'];
  return [step, ...({ outcome: [], design: [outcome], unit: about, nature: about, order: [...about, centre.value], pairs: [...about, centre.value, ordered], result: [...about, belief, ordered, pairs], stop: about }[step])].join('|');
}));
const cardName = (step) => cards.value[steps.value.indexOf(step)];
const domName = (step) => cardName(step)?.replace(/[^\p{L}\p{N}-]+/gu, '_') ?? step;
const cardState = (step) => (steps.value.at(-1) === step && !['result', 'stop'].includes(step) ? 'open' : 'done');

// A new card scrolls into view with its entrance; the focus goes with it, except while the arrow keys walk through choices.
let arrowed = false;
function onKeydown(event) { arrowed = event.key.startsWith('Arrow'); }
const scroller = smoothScroller();
onBeforeUnmount(() => scroller.stop());
watch(cards, (_, before) => {
  scroller.stop();
  if (props.open && before?.length && cardList.value) cardList.value.style.minHeight = `${cardList.value.offsetHeight}px`;
}, { flush: 'pre' });
watch(cards, async (names, before) => {
  const release = () => { if (cardList.value) cardList.value.style.minHeight = ''; };
  const last = names.at(-1);
  if (!last || !props.open || names.length === 1 || before?.includes(last)) { release(); return; }
  await nextTick();
  const node = cardList.value?.lastElementChild;
  if (!node) { release(); return; }
  // Several boxes can be ticked for repeated measurements: the focus stays with them.
  if (!arrowed && !cardList.value.contains(document.activeElement?.closest?.('[data-several]'))) node.focus({ preventScroll: true });
  scroller.reveal(body.value, node, { calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches, done: release });
}, { flush: 'post' });
</script>

<template>
  <dialog ref="element" class="test-wizard m-auto w-[min(60rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg" aria-labelledby="test-wizard-title" @cancel.prevent="emit('close')">
    <div v-if="open" class="test-wizard-frame flex h-[min(50rem,90vh)] flex-col gap-3 p-6">
      <div>
        <h2 id="test-wizard-title" class="m-0 text-xl font-bold leading-snug">{{ L('testWizardTitle') }}</h2>
        <p class="m-0 ui-help">{{ L('testWizardIntro') }}</p>
      </div>
      <section ref="body" class="test-wizard-body min-h-0 flex-1 overflow-auto" tabindex="-1" :aria-label="L('testWizardTitle')" @keydown.capture="onKeydown" @pointerdown.capture="arrowed = false">
        <p v-if="loadError" role="alert">{{ loadError }}</p>
        <p v-else-if="!rs" role="status">{{ L('tableOneLoading') }}</p>
        <div ref="cardList" class="test-wizard-cards">
          <WizardCard v-if="has('outcome')" :key="cardName('outcome')" :name="domName('outcome')" data-step="outcome" :state="cardState('outcome')" :title="L('testWizardOutcomeTitle')">
            <p v-if="!outcomeList.length" class="m-0">{{ L('testWizardNoColumns') }}</p>
            <fieldset v-else class="test-wizard-question"><legend>{{ L('testWizardOutcomeQuestion') }}</legend>
              <div class="test-wizard-columns">
                <label v-for="item in outcomeList" :key="item.variable.id"><input type="radio" name="test-wizard-outcome" :value="item.variable.id" :checked="answers.outcome === item.variable.id" @change="answer('outcome', item.variable.id)">
                  <span class="test-wizard-column"><span>{{ nameOf(item.variable) }}</span><small>{{ L('testWizardKind.' + item.kind, { count: item.count }) }}</small></span>
                  <svg class="test-wizard-bars" viewBox="0 0 60 24" preserveAspectRatio="none" aria-hidden="true"><rect v-for="(height, i) in item.bars" :key="i" :x="(60 * i) / item.bars.length + 0.5" :width="Math.max(0.5, 60 / item.bars.length - 1)" :y="24 - 24 * height" :height="24 * height" /></svg></label>
              </div>
            </fieldset>
          </WizardCard>

          <WizardCard v-if="has('design')" :key="cardName('design')" :name="domName('design')" data-step="design" :state="cardState('design')" :title="L('testWizardDesignTitle')">
            <fieldset class="test-wizard-question"><legend>{{ nameOf(facts.outcome) }}</legend>
              <label><input type="radio" name="test-wizard-design" value="groups" :checked="answers.design === 'groups'" @change="answer('design', 'groups')"> <span>{{ L('testWizardGroups') }}<small>{{ L('testWizardGroupsHelp') }}</small></span></label>
              <label><input type="radio" name="test-wizard-design" value="repeated" :checked="answers.design === 'repeated'" @change="answer('design', 'repeated')"> <span>{{ L('testWizardRepeated') }}<small>{{ L('testWizardRepeatedHelp') }}</small></span></label>
              <label><input type="radio" name="test-wizard-design" value="unsure" :checked="answers.design === 'unsure'" @change="answer('design', 'unsure')"> <span>{{ L('testWizardDesignUnsure') }}</span></label>
            </fieldset>
            <p v-if="answers.design === 'unsure'" class="test-wizard-seen" role="status">{{ L('testWizardDesignGuide') }}</p>
            <template v-else-if="answers.design === 'groups'">
              <label v-if="groupColumns.length" class="test-wizard-field"><span>{{ L('testWizardGroupColumn') }}</span>
                <select id="test-wizard-group" :value="answers.group ?? ''" @change="answer('group', $event.target.value || undefined)">
                  <option value="">{{ L('testWizardChoose') }}</option>
                  <option v-for="variable in groupColumns" :key="variable.id" :value="variable.id">{{ nameOf(variable) }}</option>
                </select></label>
              <p v-else class="m-0" role="status">{{ L('testWizardNoGroups') }}</p>
              <p v-if="facts.table || facts.samples" class="test-wizard-counts">{{ facts.groups.map((group, i) => `${group}: n = ${facts.samples ? facts.samples[i].cell.n : facts.table.counts.reduce((sum, row) => sum + row[i], 0)}`).join(' · ') }}</p>
            </template>
            <template v-else-if="answers.design === 'repeated'">
              <fieldset v-if="repeatedColumns.length" class="test-wizard-question" data-several><legend>{{ L('testWizardRepeatedColumns', { name: nameOf(facts.outcome) }) }}</legend>
                <label v-for="variable in repeatedColumns" :key="variable.id"><input type="checkbox" :value="variable.id" :checked="answers.repeated?.includes(variable.id)" @change="toggleRepeated(variable.id)"> <span>{{ nameOf(variable) }}</span></label>
              </fieldset>
              <p v-else class="m-0" role="status">{{ L('testWizardNoRepeated') }}</p>
            </template>
          </WizardCard>

          <WizardCard v-if="has('unit')" :key="cardName('unit')" :name="domName('unit')" data-step="unit" :state="cardState('unit')" :title="L('testWizardUnitTitle')">
            <p class="test-wizard-seen" :class="{ 'is-warning': facts.ids?.people }">{{ L('testWizardRowsUsed', { count: facts.total }) }}<br>{{ !facts.ids ? L('testWizardIdsNone') : facts.ids.people ? L('testWizardIdsRepeated', { name: nameOf(facts.ids.column), ...facts.ids }) : L('testWizardIdsUnique', { name: nameOf(facts.ids.column) }) }}</p>
            <fieldset class="test-wizard-question"><legend>{{ L('testWizardUnitQuestion') }}</legend>
              <label><input type="radio" name="test-wizard-unit" value="one" :checked="answers.unit === 'one'" @change="answer('unit', 'one')"> <span>{{ L('testWizardUnitOne') }}</span></label>
              <label><input type="radio" name="test-wizard-unit" value="many" :checked="answers.unit === 'many'" @change="answer('unit', 'many')"> <span>{{ L('testWizardUnitMany') }}</span></label>
            </fieldset>
          </WizardCard>

          <WizardCard v-if="has('nature')" :key="cardName('nature')" :name="domName('nature')" data-step="nature" :state="cardState('nature')" :title="natureName">
            <template #data><WizardDataFigure :name="natureName" :groups="natureGroups" :cell-text="centreText" :label="L" /></template>
            <div class="test-wizard-seen"><p v-for="line in seen" :key="line">{{ line }}</p></div>
            <fieldset class="test-wizard-question"><legend>{{ L(facts.differences ? 'testWizardDifferenceQuestion' : 'tableOneWizardBeliefQuestion') }}</legend>
              <label v-for="belief in BELIEFS" :key="belief"><input type="radio" name="test-wizard-belief" :value="belief" :checked="answers.belief === belief" @change="answer('belief', belief)"> <span>{{ beliefText(belief) }}</span></label>
            </fieldset>
          </WizardCard>

          <WizardCard v-if="has('order')" :key="cardName('order')" :name="domName('order')" data-step="order" :state="cardState('order')" :title="L('tableOneWizardGroupTitle', { name: nameOf(facts.group) })">
            <template v-if="facts.samples || table" #data>
              <WizardDataFigure v-if="facts.samples" :name="nameOf(facts.outcome)" :groups="facts.samples" :centres="['median']" :cell-text="centreText" :label="L" />
              <div v-else class="test-wizard-scroll"><table class="test-wizard-table"><thead><tr><td></td><th v-for="column in table.head" :key="column" scope="col">{{ column }}</th></tr></thead>
                <tbody><tr v-for="row in table.rows" :key="row.label"><th scope="row">{{ row.label }}</th><td v-for="(cell, j) in row.cells" :key="j">{{ cell.text }}</td></tr></tbody></table></div>
            </template>
            <p class="test-wizard-seen">{{ L('testWizardOrderShown', { order: facts.groups.join(' → ') }) }}</p>
            <fieldset class="test-wizard-question"><legend>{{ L('tableOneWizardGroupQuestion') }}</legend>
              <label><input type="radio" name="test-wizard-ordered" value="yes" :checked="answers.ordered === true" @change="answer('ordered', true)"> <span>{{ L('tableOneWizardYes') }}</span></label>
              <label><input type="radio" name="test-wizard-ordered" value="no" :checked="answers.ordered === false" @change="answer('ordered', false)"> <span>{{ L('tableOneWizardNo') }}</span></label>
            </fieldset>
          </WizardCard>

          <WizardCard v-if="has('pairs')" :key="cardName('pairs')" :name="domName('pairs')" data-step="pairs" :state="cardState('pairs')" :title="L('testWizardPairsTitle', { count: facts.groupCount })">
            <template v-if="facts.samples" #data><WizardDataFigure :name="nameOf(facts.outcome)" :groups="facts.samples" :centres="[centre]" :cell-text="centreText" :label="L" /></template>
            <fieldset class="test-wizard-question"><legend>{{ facts.groups.join(' / ') }}</legend>
              <label><input type="radio" name="test-wizard-pairs" value="all" :checked="answers.pairs === 'all'" @change="answer('pairs', 'all')"> <span>{{ L('testWizardPairsAll') }}<small>{{ L('testWizardPairsAllHelp') }}</small></span></label>
              <label><input type="radio" name="test-wizard-pairs" value="overall" :checked="answers.pairs === 'overall'" @change="answer('pairs', 'overall')"> <span>{{ L('testWizardPairsOverall') }}</span></label>
            </fieldset>
          </WizardCard>

          <WizardCard v-if="has('result')" :key="cardName('result')" :name="domName('result')" data-step="result" :data-test="chosen" state="done" :title="L(chosen === result.test ? 'testWizardResultTitle' : 'testWizardChosenTitle', { name: testName(chosen) })">
            <template v-if="natureGroups.length || table" #data>
              <WizardDataFigure v-if="natureGroups.length" :name="natureName" :groups="natureGroups" :centres="centre ? [centre] : []" :cell-text="centreText" :label="L" />
              <template v-else>
                <div class="test-wizard-scroll"><table class="test-wizard-table"><thead><tr><td></td><th v-for="column in table.head" :key="column" scope="col">{{ column }}</th></tr></thead>
                  <tbody><tr v-for="row in table.rows" :key="row.label"><th scope="row">{{ row.label }}</th><td v-for="(cell, j) in row.cells" :key="j">{{ cell.text }}{{ cell.small ? ' †' : '' }}</td></tr></tbody></table></div>
                <p v-if="tooFewNote && facts.design === 'groups'" class="test-wizard-counts">{{ tooFewNote }}</p>
              </template>
            </template>
            <div class="test-wizard-result">
              <p v-if="natureReason">{{ natureReason }}</p>
              <p v-if="chosen === result.test" class="test-wizard-reason">{{ L(result.reason) }}</p>
              <p v-if="pairsName">{{ L('testWizardPairsLine', { name: pairsName }) }}</p>
              <div><strong>{{ L('testWizardLimits') }}</strong><ul><li v-for="key in limits" :key="key">{{ L(key) }}</li></ul></div>
              <p class="test-wizard-counts">{{ L('testWizardSettings') }}</p>
              <details v-if="result.options.sound.length + result.options.discouraged.length > 1" class="test-wizard-other"><summary>{{ L('tableOneWizardOther') }}</summary>
                <div role="radiogroup" :aria-label="L('tableOneWizardOther')">
                  <template v-for="group in choiceGroups" :key="group.key">
                    <p v-if="group.title" class="test-wizard-other-title">{{ group.title }}</p>
                    <template v-for="test in group.tests" :key="test">
                      <label><input type="radio" name="test-wizard-test" :value="test" :checked="test === chosen" @change="answer('test', test)"> <span>{{ testName(test) }}<strong v-if="test === result.test" class="test-wizard-badge">{{ L('tableOneRecommended') }}</strong></span></label>
                      <p v-if="test === chosen && against" class="test-wizard-against" role="status">{{ L(against) }}</p>
                    </template>
                  </template>
                </div>
              </details>
              <div class="test-wizard-actions">
                <button type="button" class="test-wizard-run ui-button ui-button--primary" @click="finish(analysisFor(chosen, answers, facts), true)">{{ L('testWizardRun') }}</button>
                <button type="button" class="test-wizard-settings ui-button ui-button--secondary" @click="finish(analysisFor(chosen, answers, facts), false)">{{ L('testWizardSettingsOpen') }}</button>
              </div>
            </div>
          </WizardCard>

          <WizardCard v-if="has('stop')" :key="cardName('stop')" :name="domName('stop')" data-step="stop" state="done" :title="L('testWizardStopTitle')">
            <p class="m-0">{{ L(stopReason(answers, facts)) }}</p>
            <div v-if="mixed" class="test-wizard-actions"><button type="button" class="test-wizard-mixed ui-button ui-button--primary" @click="finish(mixed, false)">{{ L('testWizardMixed') }}</button></div>
          </WizardCard>
        </div>
      </section>
      <div class="flex justify-end"><button type="button" class="test-wizard-cancel ui-button ui-button--secondary" @click="emit('close')">{{ L('tableOneWizardCancel') }}</button></div>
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
.test-wizard-scroll { max-height: 260px; overflow: auto; }
.test-wizard-table { border-collapse: collapse; font-size: 14px; }
.test-wizard-table th, .test-wizard-table td { padding: 4px 14px 4px 0; border-bottom: 1px solid var(--line); text-align: left; font-weight: 400; white-space: nowrap; }
.test-wizard-table thead th { font-weight: 700; }
.test-wizard-result { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.test-wizard-result ul { margin: 4px 0 0; padding-left: 1.4em; list-style: disc; font-size: 14px; }
.test-wizard-other summary { width: fit-content; cursor: pointer; color: var(--theme-text-secondary); }
.test-wizard-other label { padding: 5px 0; }
.test-wizard-other-title { padding-top: 6px; border-top: 1px solid var(--line); color: var(--theme-text-secondary); font-size: 13px; font-weight: 700; }
.test-wizard-against { padding: 0 0 6px 24px; color: var(--theme-text-secondary); font-size: 13px; line-height: 1.5; }
.test-wizard-badge { margin-left: 6px; padding: 1px 6px; border: 1px solid currentColor; border-radius: 999px; color: var(--theme-success); font-size: 12px; white-space: nowrap; }
.test-wizard-actions { display: flex; flex-wrap: wrap; gap: 8px; }
@media (max-width: 640px), (max-height: 700px) { .test-wizard-frame { padding: 12px; gap: 8px; } }
@media (max-width: 640px) { .test-wizard-body { font-size: 14px; line-height: 1.45; } }
</style>
