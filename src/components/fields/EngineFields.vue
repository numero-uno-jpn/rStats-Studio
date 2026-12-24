<script setup>
// The settings of a function as fields, drawn from its definition: which there are, their kind, choices, ranges and order, and
// whether they are folded (generated/field-tiers.js, as on the generated screens). The values are the settings of the
// analysis (src/data/engine-settings.js), so that saved records and reports stay as they are.
import { computed, inject } from 'vue';
import { ENGINE_DEFINITIONS, FIELDS_OF } from '../../data/engine-definitions.js';
import { optionText } from '../../i18n/options/index.js';
import CheckField from './CheckField.vue';
import ChoiceField from './ChoiceField.vue';
import MoreOptions from './MoreOptions.vue';
import NumberField from './NumberField.vue';

const props = defineProps({
  id: { type: String, required: true }, // the beginning of the ids
  of: { type: String, required: true }, // the function
  hidden: { type: Array, default: () => [] }, // settings without a part in what is chosen now
});
const { locale, t } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// Settings that mean the same everywhere have one name and one explanation.
const SHARED = {
  alternative: { label: 'ttestAlternative', help: 'alternative', set: 'alternative' },
  confLevel: { label: 'confidenceLevel', help: 'confidence', id: 'confidence', range: { min: 0.001, max: 0.999, step: 0.01, level: true } },
};
const kebab = (text) => text.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const fields = computed(() => FIELDS_OF[props.of].filter(({ name }) => !props.hidden.includes(name)).map(({ name, path, kind, basic }) => {
  const shared = SHARED[path] ?? {};
  return {
    basic, component: { choice: ChoiceField, check: CheckField, number: NumberField }[kind], name,
    given: {
      id: shared.id ? `${props.id}-${shared.id}` : kebab(name), name, help: shared.help ?? name, labelText: shared.label ? t(shared.label) : O.value(`label.${name}`) ?? t(name),
      ...(kind === 'choice' ? { set: shared.set ?? name, values: ENGINE_DEFINITIONS[name].choices } : {}), ...shared.range,
    },
  };
}));
const basic = computed(() => fields.value.filter((field) => field.basic));
const more = computed(() => fields.value.filter((field) => !field.basic));
</script>

<template>
  <component :is="field.component" v-for="field in basic" :key="field.name" v-bind="field.given" />
  <MoreOptions v-if="more.length">
    <component :is="field.component" v-for="field in more" :key="field.name" v-bind="field.given" />
  </MoreOptions>
</template>
