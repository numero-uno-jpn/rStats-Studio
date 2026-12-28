<script setup>
// The histogram of some numbers (rStats.js histPlotData). With `breaks`, the cut points are lines that are dragged or moved
// with the arrow keys; emits 'move' ({ index, value }).
import { computed, ref, watch } from 'vue';
import { loadRStatsPlot } from '../../services/rstats.js';

const props = defineProps({
  numbers: { type: Array, required: true },
  breaks: { type: Array, default: null },
  label: { type: String, required: true },
  lineLabel: { type: Function, default: () => '' },
});
const emit = defineEmits(['move']);
const WIDTH = 360;
const HEIGHT = 130;
const svg = ref(null);
const bars = ref([]);
const problem = ref('');
let version = 0;
watch(() => props.numbers, async (numbers) => {
  const current = ++version;
  let [made, failure] = [[], ''];
  try { if (numbers.length) made = (await loadRStatsPlot()).histPlotData(numbers).layers.bars; } catch (error) { failure = error?.message || String(error); }
  if (current === version) [bars.value, problem.value] = [made, failure];
}, { immediate: true });

const range = computed(() => (bars.value.length ? [bars.value[0].x0, bars.value.at(-1).x1] : [0, 1]));
const most = computed(() => bars.value.reduce((high, bar) => Math.max(high, bar.count), 1));
const x = (value) => ((value - range.value[0]) / (range.value[1] - range.value[0] || 1)) * WIDTH;
const lines = computed(() => (props.breaks ?? []).flatMap((value, index) => (Number.isFinite(value) ? [{ value, index, at: Math.min(WIDTH, Math.max(0, x(value))) }] : [])));
const step = computed(() => {
  const size = 10 ** Math.floor(Math.log10((range.value[1] - range.value[0]) / 50 || 1));
  return (range.value[1] - range.value[0]) / size > 250 ? size * 5 : size;
});
const tidy = (value) => Number((Math.round(value / step.value) * step.value).toPrecision(10));
/** A line stays between its neighbours. */
function move(index, value) {
  const { breaks } = props;
  const low = Number.isFinite(breaks[index - 1]) ? breaks[index - 1] : range.value[0];
  const high = Number.isFinite(breaks[index + 1]) ? breaks[index + 1] : range.value[1];
  const next = tidy(value);
  if (next > low && next < high && next !== breaks[index]) emit('move', { index, value: next });
}
let dragged = null;
function start(event, index) {
  dragged = index;
  event.currentTarget.setPointerCapture(event.pointerId);
}
function drag(event) {
  if (dragged === null) return;
  const box = svg.value.getBoundingClientRect();
  move(dragged, range.value[0] + ((event.clientX - box.left) / box.width) * (range.value[1] - range.value[0]));
}
function onKeydown(event, { index, value }) {
  const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[event.key];
  if (!by) return;
  event.preventDefault();
  move(index, value + by * step.value);
}
</script>

<template>
  <div class="value-histogram">
    <div class="value-histogram-plot">
      <svg ref="svg" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" preserveAspectRatio="none" role="img" :aria-label="label">
        <rect v-for="bar in bars" :key="bar.x0" :x="x(bar.x0) + 0.5" :width="Math.max(0.5, x(bar.x1) - x(bar.x0) - 1)" :y="HEIGHT - (bar.count / most) * (HEIGHT - 8)" :height="(bar.count / most) * (HEIGHT - 8)" />
        <line x1="0" :x2="WIDTH" :y1="HEIGHT - 0.5" :y2="HEIGHT - 0.5" />
      </svg>
      <div v-for="line in lines" :key="line.index" class="value-histogram-cut" :style="{ left: (line.at / WIDTH) * 100 + '%' }" role="slider" tabindex="0"
        :aria-label="lineLabel(line.index)" :aria-valuenow="line.value" :aria-valuemin="range[0]" :aria-valuemax="range[1]"
        @pointerdown.prevent="start($event, line.index); $event.currentTarget.focus()" @pointermove="drag" @pointerup="dragged = null" @pointercancel="dragged = null" @keydown="onKeydown($event, line)"><span>{{ line.value }}</span></div>
    </div>
    <p v-if="problem" class="value-histogram-problem" role="alert">{{ problem }}</p>
    <div v-else class="value-histogram-ends"><span>{{ range[0] }}</span><span>{{ range[1] }}</span></div>
  </div>
</template>

<style scoped>
.value-histogram-plot { position: relative; padding-top: 22px; }
.value-histogram svg { display: block; width: 100%; height: 130px; }
.value-histogram rect { fill: var(--theme-chart-numeric); }
.value-histogram line { stroke: var(--theme-chart-axis); }
.value-histogram-ends { display: flex; justify-content: space-between; color: var(--theme-text-secondary); font-size: 13px; font-variant-numeric: tabular-nums; }
.value-histogram-problem { margin: 0; color: var(--theme-text-secondary); font-size: 13px; }
.value-histogram-cut { position: absolute; top: 0; bottom: 0; width: 24px; margin-left: -12px; cursor: ew-resize; touch-action: none; }
.value-histogram-cut::before { position: absolute; top: 20px; bottom: 0; left: 11px; width: 2px; background: var(--theme-text-primary); content: ''; }
.value-histogram-cut span { position: absolute; top: 0; left: 50%; padding: 0 5px; transform: translateX(-50%); border-radius: 4px; background: var(--theme-text-primary); color: var(--theme-bg-primary); font-size: 13px; font-weight: 700; line-height: 20px; white-space: nowrap; }
.value-histogram-cut:focus-visible { border-radius: 4px; outline: 3px solid var(--dads-focus); outline-offset: 0; }
</style>
