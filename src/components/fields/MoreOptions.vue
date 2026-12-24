<script setup>
// Settings whose defaults are right for most data, folded. The heading names those that are not at their default, so that a
// changed setting is never hidden; one button puts them back.
import { computed, inject, provide, shallowReactive } from 'vue';
import { optionText } from '../../i18n/options/index.js';

const props = defineProps({ title: { type: String, default: '' }, open: { type: Boolean, default: false } });
const { locale } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const fields = shallowReactive(new Map());
// A folded part inside another one: a changed setting is named on both.
const outer = inject('moreOptions', null);
provide('moreOptions', {
  set: (key, field) => { fields.set(key, field); outer?.set(key, field); },
  remove: (key) => { fields.delete(key); outer?.remove(key); },
});
const changed = computed(() => [...fields.values()].filter((field) => field.changed));
const reset = () => changed.value.forEach((field) => field.reset());
</script>

<template>
  <details class="more-options" :open="open">
    <summary><span>{{ props.title || O('more') }}</span> <small v-if="changed.length">{{ O('more.changed', { names: changed.map((field) => field.label).join(', ') }) }}</small><small v-else>{{ O('more.default') }}</small></summary>
    <div class="more-options-body">
      <slot />
      <button v-if="changed.length" type="button" class="ui-button ui-button--text" @click="reset">{{ O('more.reset') }}</button>
    </div>
  </details>
</template>

<style scoped>
.more-options { max-width: 40rem; margin: 0 0 16px; border: 1px solid var(--theme-border); border-radius: 8px; }
.more-options > summary { min-height: 44px; padding: 10px 12px; line-height: 1.6; }
.more-options > summary small { margin-left: 6px; color: var(--theme-text-secondary); font-size: 14px; font-weight: 400; }
.more-options > summary:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.more-options-body { padding: 4px 12px 8px; }
</style>
