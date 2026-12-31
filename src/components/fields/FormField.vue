<script setup>
// The frame of one setting: label, (i) with what it decides and what to do when unsure, the control, and a line below it.
// The (i) opens on hover, focus-click and tap, stays readable while the pointer is on it, and closes on Esc.
import { computed, inject } from 'vue';
import { optionText } from '../../i18n/options/index.js';
import InfoTip from '../InfoTip.vue';
import TipFigure from '../TipFigure.vue';

// The settings whose (i) has a small figure, by the key of their help.
const FIGURES = { confidence: 'level', alternative: 'sides', correlationMethod: 'correlation', survivalTime: 'time', survivalFun: 'curves' };

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  help: { type: String, default: '' },
  required: { type: Boolean, default: false },
  choices: { type: Array, default: () => [] }, // { value, name, note }: listed in the (i)
  current: { type: null, default: undefined },
  adviceText: { type: String, default: '' }, // what to do when unsure, of a field without a `help` key
  note: { type: String, default: '' },
  error: { type: String, default: '' },
  group: { type: Boolean, default: false }, // several controls under one label
  inline: { type: Boolean, default: false }, // the label is beside the control (a checkbox)
});
const { locale } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const what = computed(() => O.value(`field.${props.help}`) ?? '');
const advice = computed(() => O.value(`field.${props.help}.tip`) || props.adviceText);
const explained = computed(() => props.choices.filter((choice) => choice.note));
</script>

<template>
  <component :is="group ? 'fieldset' : 'div'" class="form-field option-field" :class="{ 'is-invalid': error, 'is-inline': inline }" :data-help="help || undefined">
    <component :is="group ? 'legend' : 'div'" class="option-field-head">
      <slot v-if="inline" />
      <label v-if="!group" :for="id">{{ label }}<span v-if="required" aria-hidden="true"> *</span></label>
      <span v-else>{{ label }}<span v-if="required" aria-hidden="true"> *</span></span>
      <InfoTip v-if="what || advice || explained.length || $slots.tip" hover :label="O('about', { name: label })">
        <strong class="option-tip-title">{{ label }}</strong>
        <TipFigure v-if="FIGURES[help]" :name="FIGURES[help]" :locale="locale" :choices="choices" />
        <p v-if="$slots.tip"><slot name="tip" /></p>
        <p v-if="what">{{ what }}</p>
        <dl v-if="explained.length" class="option-tip-choices">
          <div v-for="choice in explained" :key="String(choice.value)" :class="{ 'is-current': choice.value === current }"><dt>{{ choice.name }}</dt><dd>{{ choice.note }}</dd></div>
        </dl>
        <p v-if="advice" class="option-tip-advice"><b>{{ O('unsure') }}</b> {{ advice }}</p>
      </InfoTip>
    </component>
    <slot v-if="!inline" />
    <p v-if="error" :id="id + '-error'" class="option-field-error" role="alert">{{ error }}</p>
    <p v-else-if="note" :id="id + '-note'" class="option-field-note">{{ note }}</p>
    <slot name="below" />
  </component>
</template>

<style>
.options-card .option-field { max-width: 40rem; margin: 0 0 16px; }
.options-card fieldset.option-field { padding: 0; border: 0; }
.option-field-head { display: flex; align-items: center; gap: 2px; min-height: 24px; margin-bottom: 4px; padding: 0; }
.options-card .option-field-head label, .option-field-head > span { margin: 0; color: var(--theme-text-primary); font-size: 14px; font-weight: 700; line-height: 1.5; }
.options-card .option-field.is-inline { margin-bottom: 8px; }
.options-card .is-inline .option-field-head { gap: 8px; min-height: 32px; margin: 0; }
.options-card .is-inline .option-field-head label { font-weight: 500; }
.options-card .is-inline input[type="checkbox"] { flex: none; width: 20px; height: 20px; }
.option-field-note, .option-field-error { margin: 4px 0 0; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
.is-inline > .option-field-note { margin: 0 0 0 28px; }
.option-field-error { color: var(--theme-error); font-weight: 700; }
.options-card .option-field.is-invalid :is(input, textarea, select) { border: 2px solid var(--theme-error); }
.option-tip-title { display: block; margin-bottom: 2px; }
.info-tip-panel p { margin: 0 0 6px; }
.info-tip-panel p:last-child { margin-bottom: 0; }
.option-tip-choices { display: grid; gap: 6px; margin: 0 0 8px; }
.option-tip-choices > div { padding-left: 8px; border-left: 3px solid var(--theme-border); }
.option-tip-choices > .is-current { border-left-color: var(--theme-brand-primary); }
.option-tip-choices dt { font-weight: 700; }
.option-tip-choices dd { margin: 0; }
.option-tip-advice { padding-top: 6px; border-top: 1px solid var(--theme-border); }
/* Short fields side by side; one column where there is no room. */
.option-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: 0 20px; max-width: 40rem; align-items: start; }
</style>
