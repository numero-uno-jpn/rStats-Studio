<script setup>
// A figure of a result with a drawing of its own (charts/), or a group of them, in its area: with its settings on the
// right and its size (FigureArea.vue). Without a slot it is one chart, and takes the props of PlotChart.vue. In the
// slot (`height`), the charts of a group stand in an element of the class "figure-group" and share the settings.
import { computed, inject, provide } from 'vue';
import FigureArea from './FigureArea.vue';
import PlotChart from './PlotChart.vue';
import ChartOptionsPanel from './ChartOptionsPanel.vue';
import { FIGURE_SHAPES } from '../charts/figure-shape.js';
import { GROUP_LOOK, SINGLE_LOOK, figureDefaults, ownSections } from '../charts/figure-look.js';
import { changedOptions, useResultFigure, useThemeColors, validOptions } from '../composables/useResultFigure.js';

defineOptions({ inheritAttrs: false });
const props = defineProps({
  figureId: { type: String, required: true }, // its settings are kept under this name
  shape: { type: String, default: 'standard' }, // a key of FIGURE_SHAPES
  rowsHeight: { type: Number, default: 340 },
  extra: { type: Number, default: 0 },
  count: { type: Number, default: 1 },
  group: { type: Boolean, default: false },
  // The settings that do nothing for this figure.
  without: { type: Array, default: () => [] },
  series: { type: Number, default: undefined }, // how many colours a gradient is spread over
  locale: { type: String, default: 'en' },
});

const record = inject('figureRecord', null);
const language = inject('figureLanguage', null);
const uiLocale = computed(() => language?.value || props.locale);
const colors = useThemeColors();
const { figure, keep, lookOf, keepLook } = useResultFigure(() => record?.value ?? null);

const keys = computed(() => (props.group ? GROUP_LOOK : SINGLE_LOOK).filter((key) => !props.without.includes(key)));
const base = figureDefaults();
// `palette` beside the looks: results saved before each figure had settings of its own.
const options = computed(() => ({ ...base, ...validOptions({ palette: figure.value.palette ?? 'theme' }, ['palette']), ...validOptions(lookOf(props.figureId).options, keys.value) }));
function change(next) {
  if (figure.value.palette !== undefined) keep({ palette: undefined });
  keepLook(props.figureId, { options: changedOptions(Object.fromEntries(keys.value.map((key) => [key, next[key]])), base) });
}
const sections = computed(() => ownSections([], keys.value));
provide('figureLook', computed(() => ({ ...options.value, series: props.series })));
defineExpose({ keep });
</script>

<template>
  <FigureArea :shape="FIGURE_SHAPES[shape]" :rows-height="rowsHeight" :extra="extra" :group="group" :count="count" :width="lookOf(figureId).width ?? null" :locale="uiLocale" :data-figure-area="figureId" @resize="(width) => keepLook(figureId, { width })">
    <template #default="{ height }">
      <slot :height="height"><PlotChart v-bind="$attrs" :height="height" :locale="locale" /></slot>
    </template>
    <template v-if="record" #settings>
      <ChartOptionsPanel :model-value="options" :context="{ colors }" :sections="sections" :defaults="() => ({ ...base })" :id-prefix="`${figureId}-option-`" :locale="uiLocale" :t="() => ''" @update:model-value="change">
        <slot name="settings"></slot>
      </ChartOptionsPanel>
    </template>
  </FigureArea>
</template>
