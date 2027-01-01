<script setup>
// An (i) with a title, a small figure if there is one, and a text (docs/UI_SPECIFICATION.ja.md §91, §100). For the (i) of a setting, which has
// its own texts, see fields/FormField.vue and SettingTip.vue: they take in the figure alone (TipFigure.vue).
import { computed } from 'vue';
import { columnTip } from '../i18n/column-tips.js';
import { TIP_FIGURES, figureTip } from '../i18n/figure-tips.js';
import { optionText } from '../i18n/options/index.js';
import InfoTip from './InfoTip.vue';
import TipFigure from './TipFigure.vue';

const props = defineProps({ name: { type: String, required: true }, locale: { type: String, required: true } });
const drawn = computed(() => TIP_FIGURES.includes(props.name));
const T = computed(() => (drawn.value ? figureTip : columnTip)(props.locale));
const title = computed(() => T.value(props.name + '.title'));
</script>

<template>
  <InfoTip class="figure-tip" hover :label="optionText(locale)('about', { name: title })">
    <div class="figure-tip-body">
      <strong>{{ title }}</strong>
      <TipFigure v-if="drawn" :name="name" :locale="locale" />
      <p class="figure-tip-text">{{ T(name + '.text') }}</p>
    </div>
  </InfoTip>
</template>

<style scoped>
.figure-tip-body { font-weight: 400; text-align: left; white-space: normal; word-break: normal; }
.figure-tip-body strong { display: block; }
.figure-tip-text { margin: 10px 0 0; padding-top: 8px; border-top: 1px solid var(--theme-border); }
</style>
