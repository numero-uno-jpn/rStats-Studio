import { computed, inject, onBeforeUnmount, watchEffect } from 'vue';
import { optionText } from '../../i18n/options/index.js';

/**
 * What the field components share. A field names the setting it edits (`name`, a key of useAnalysisOptions) and reads and
 * writes it itself; `modelValue` is for a value that is not a setting of its own (one entry of an object).
 * Words: the label is a key of i18n/messages.js; the explanations come from i18n/options (field.<help>, field.<help>.tip,
 * choice.<set>.<value>, choice.<set>.<value>.note).
 */
export const fieldProps = {
  id: { type: String, required: true },
  name: { type: String, default: '' },
  modelValue: { type: null, default: undefined },
  label: { type: String, default: '' }, // key of i18n/messages.js
  labelText: { type: String, default: '' }, // or the words themselves
  help: { type: String, default: '' }, // key of i18n/options when it is not the setting's name
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
};

export function useOption(props, emit) {
  const context = inject('analysisContext');
  const own = props.modelValue === undefined && props.name;
  const value = computed({
    get: () => (own ? context[props.name].value : props.modelValue),
    set: (next) => { if (own) context[props.name].value = next; else emit('update:modelValue', next); },
  });
  const O = computed(() => optionText(context.locale.value));
  const label = computed(() => props.labelText || context.t(props.label));
  const helpKey = computed(() => props.help || props.name);

  // "More settings" (MoreOptions.vue) lists the settings in it that are not at their default.
  const more = inject('moreOptions', null);
  if (more && own) {
    const key = Symbol(props.name);
    const initial = context.analysisOptionDefaults?.[props.name];
    watchEffect(() => more.set(key, {
      label: label.value,
      changed: JSON.stringify(value.value ?? '') !== JSON.stringify(initial ?? ''),
      reset: () => { value.value = structuredClone(initial); },
    }));
    onBeforeUnmount(() => more.remove(key));
  }
  return { context, value, O, label, helpKey };
}

/** The words of one choice: { value, name, note }. `code` adds the name used in R and rStats.js to the translated one. */
export function choiceWords(O, set, value, { code = false } = {}) {
  const words = O(`choice.${set}.${value}`);
  const name = words ?? String(value);
  return { value, missing: words === undefined, name: code && words && !words.includes(String(value)) ? `${words} (${value})` : name, note: O(`choice.${set}.${value}.note`) ?? '' };
}
