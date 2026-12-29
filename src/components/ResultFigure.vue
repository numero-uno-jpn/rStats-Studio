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
import { createTranslator } from '../i18n/messages.js';
import { usePointNote } from '../composables/usePointDrawing.js';
import { useResultFigure, useThemeColors } from '../composables/useResultFigure.js';

const pointNote = usePointNote();
defineOptions({ inheritAttrs: false });
const props = defineProps({
  figureId: { type: String, required: true }, // its settings are kept under this name
  shape: { type: [String, Object], default: 'standard' }, // of FIGURE_SHAPES, or its name
  rowsHeight: { type: Number, default: 340 },
  extra: { type: [Number, Function], default: 0 }, // charts/figure-shape.js
  group: { type: Boolean, default: false },
  count: { type: Number, default: 1 },
  // The settings that do nothing for this figure.
  without: { type: Array, default: () => [] },
  series: { type: Number, default: undefined }, // how many colours a gradient is spread over
  // A figure drawn as a type of the chart tool takes its settings itself (ResultFigures.vue): { look: useResultFigure(),
  // sections, context }.
  tool: { type: Object, default: null },
  locale: { type: String, default: 'en' },
});

const record = inject('figureRecord', null);
const language = inject('figureLanguage', null);
const uiLocale = computed(() => language?.value || props.locale);
const colors = useThemeColors();
const keys = computed(() => (props.group ? GROUP_LOOK : SINGLE_LOOK).filter((key) => !props.without.includes(key)));
const { options, change, reset, width, resize, keep } = props.tool?.look ?? useResultFigure(() => record?.value ?? null, { id: () => props.figureId, keys: () => keys.value, base: figureDefaults });
const sections = computed(() => props.tool?.sections ?? ownSections([], keys.value));
const context = computed(() => ({ ...props.tool?.context, colors: colors.value }));
provide('figureLook', computed(() => (props.tool ? null : { ...options.value, series: props.series })));
defineExpose({ keep });
</script>

<template>
  <FigureArea :shape="FIGURE_SHAPES[shape] ?? shape" :rows-height="rowsHeight" :extra="extra" :group="group" :count="count" :width="width" :locale="uiLocale" :data-figure-area="figureId" @resize="resize">
    <template #default="{ height }">
      <slot :height="height"><PlotChart v-bind="$attrs" :height="height" :locale="locale" /></slot>
    </template>
    <template v-if="record" #settings>
      <ChartOptionsPanel :key="figureId" :model-value="options" :context="context" :sections="sections" :defaults="reset" :id-prefix="tool ? 'figure-option-' : `${figureId}-option-`" :locale="uiLocale" :t="createTranslator(uiLocale)" @update:model-value="change">
        <slot name="settings"></slot>
      </ChartOptionsPanel>
    </template>
  </FigureArea>
  <p v-if="pointNote" class="figure-point-note">{{ pointNote }}</p>
</template>

<style scoped>
.figure-point-note { margin: 6px 0 0; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
</style>
