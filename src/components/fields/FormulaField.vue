<script setup>
// The model as it will be fitted, in the names of the columns, and (folded) the formula itself for terms the pickers cannot
// express. `build` gives the formula of the chosen columns: the field follows the choice until the formula is changed by hand,
// and then says so, with a way back.
import { computed, watch } from 'vue';
import { formulaAliases } from '../../services/analysisData.js';
import { settingsRestored } from '../../services/settings-restored.js';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({
  ...fieldProps,
  build: { type: Function, default: null },
  hint: { type: String, default: '' }, // key of i18n/messages.js
});
const emit = defineEmits(['update:modelValue']);
const { context, value, O, label, helpKey } = useOption(props, emit);
const aliases = computed(() => formulaAliases(context.dataset.value));
const built = computed(() => props.build?.() ?? '');
const compact = (text) => String(text).replace(/\s+/g, '');
const byHand = computed(() => Boolean(props.build && value.value.trim() && compact(value.value) !== compact(built.value)));
// Did the field follow the choice before this change? While the columns change, a formula written by hand is written for the new
// ones first (composables/useAnalysisChoices.js) and can then read as the formula of the choice before.
let followed = true;
watch([value, built], () => { followed = !byHand.value; }, { immediate: true, flush: 'post' });
watch([built, settingsRestored], ([now, restored], [was, before]) => { if (restored === before && props.build && now && (!value.value.trim() || (followed && compact(value.value) === compact(was)))) value.value = now; });
const readable = computed(() => {
  const names = new Map(aliases.value.map(({ alias, variable }) => [alias, variable.label || variable.name]));
  return value.value.replace(/factor\s*\(\s*(v\d+)\s*\)/g, '$1').replace(/\bv\d+\b/g, (alias) => names.get(alias) ?? alias);
});
</script>

<template>
  <FormField :id="id" :label="label" :help="helpKey">
    <p v-if="readable.trim()" class="formula-readable">{{ readable }}</p>
    <p v-if="byHand" class="formula-by-hand" role="status">{{ O('formula.byHand') }} <button type="button" class="ui-button ui-button--text" @click="value = built">{{ O('formula.rebuild') }}</button></p>
    <details class="formula-edit" :open="byHand || !build">
      <summary>{{ O('formula.edit') }}</summary>
      <textarea :id="id" v-model="value" rows="2" spellcheck="false"></textarea>
      <p v-if="hint" class="option-field-note">{{ context.t(hint) }}</p>
      <div class="formula-aliases"><strong>{{ context.t('formulaAliases') }}</strong><span v-for="{ variable, alias } in aliases" :key="variable.id">{{ alias }} = {{ variable.label || variable.name }}</span></div>
    </details>
  </FormField>
</template>

<style scoped>
.formula-readable { margin: 0 0 4px; padding: 8px 12px; border-left: 3px solid var(--theme-brand-primary); background: var(--theme-bg-secondary); overflow-wrap: anywhere; font-size: 14px; line-height: 1.6; }
.formula-by-hand { margin: 4px 0; padding: 6px 10px; border: 1px solid var(--theme-warning-border); border-radius: 6px; background: var(--theme-warning-bg); color: var(--theme-warning-text); font-size: 14px; line-height: 1.6; }
.formula-edit > summary { min-height: 32px; font-weight: 400 !important; }
</style>
