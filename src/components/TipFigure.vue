<script setup>
// The small figure of an explanation, with its captions (docs/UI_SPECIFICATION.ja.md §91). The drawing is hidden from
// screen readers: the captions and the text around it say the same. The colours are those of the charts and follow the theme.
import { computed } from 'vue';
import { CORRELATIONS, FOLLOW_UP, REPEATED_INTERVALS, SPREAD } from '../data/tip-figures.js';
import { TIP_FIGURES, figureTip } from '../i18n/figure-tips.js';

const props = defineProps({
  name: { type: String, required: true, validator: (name) => TIP_FIGURES.includes(name) },
  locale: { type: String, required: true },
  // The choices of the setting, { value, name }: the captions of a figure with one drawing for each of them.
  choices: { type: Array, default: () => [] },
});
const T = computed(() => figureTip(props.locale));
const number = (value, digits) => value.toLocaleString(props.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });

// Before and after of the same people: everyone falls. Of separate people there is nothing to join.
const PAIRS = [[18, 34], [30, 45], [41, 60], [54, 68], [66, 84]];
const APART = [[20, 26, 41, 52, 70], [36, 47, 58, 72, 82]];
const BOX_ROWS = ['outlier', 'high', 'q3', 'median', 'q1', 'low'];

// The bell curve around `centre`, from z = `from` to `to`; with `close` it is the area down to the base.
function bell({ centre, unit, base, height, from = -3, to = 3, close = false }) {
  const points = Array.from({ length: 41 }, (_, i) => from + ((to - from) * i) / 40)
    .map((z) => `${(centre + z * unit).toFixed(1)} ${(base - height * Math.exp((-z * z) / 2)).toFixed(1)}`);
  return close ? `M${(centre + from * unit).toFixed(1)} ${base}L${points.join('L')}L${(centre + to * unit).toFixed(1)} ${base}Z` : `M${points.join('L')}`;
}
const P_CURVE = { centre: 150, unit: 42, base: 82, height: 70 };
const SIDE_CURVE = { centre: 50, unit: 15, base: 54, height: 44 };
const SMALL = 1.96; // the 5% of a two-sided test, half on each side
const ONE_SIDED = 1.645;
const SIDES = { 'two.sided': [[-3, -SMALL], [SMALL, 3]], less: [[-3, -ONE_SIDED]], greater: [[ONE_SIDED, 3]] };
const EFFECTS = [0.1, 0.5, 1];
const EFFECT_CURVE = { unit: 13, base: 54, height: 42 };

// Two groups with constant hazards, one twice the other: [value at a share of the time, range of the axis].
const CURVES = {
  surv: [(h, t) => Math.exp(-h * t), 0, 1],
  event: [(h, t) => 1 - Math.exp(-h * t), 0, 1],
  cumhaz: [(h, t) => h * t, 0, 2.4],
  cloglog: [(h, t) => Math.log(h * (0.05 * 20 ** t)), -3.2, 1.1], // the horizontal axis is the log of time
};
function curve(kind, hazard) {
  const [value, low, high] = CURVES[kind];
  return `M${Array.from({ length: 31 }, (_, i) => `${(10 + (80 * i) / 30).toFixed(1)} ${(54 - (46 * (value(hazard, i / 30) - low)) / (high - low)).toFixed(1)}`).join('L')}`;
}
const offered = (drawings) => props.choices.filter(({ value }) => value in drawings);
</script>

<template>
  <div class="tip-figure" :data-figure="name">
    <div v-if="name === 'pairing'" class="tip-panels">
      <div>
        <svg viewBox="0 0 140 100" aria-hidden="true" focusable="false">
          <path v-for="[before, after] in PAIRS" :key="before" class="line-a" :d="`M38 ${before}L102 ${after}`" />
          <template v-for="[before, after] in PAIRS" :key="before"><circle class="dot-a" cx="38" :cy="before" r="4.5" /><circle class="dot-a" cx="102" :cy="after" r="4.5" /></template>
        </svg>
        <p>{{ T('pairing.paired') }}</p>
      </div>
      <div>
        <svg viewBox="0 0 140 100" aria-hidden="true" focusable="false">
          <circle v-for="y in APART[0]" :key="'a' + y" class="dot-a" cx="38" :cy="y" r="4.5" />
          <rect v-for="y in APART[1]" :key="'b' + y" class="dot-b" x="98" :y="y - 4" width="8" height="8" />
        </svg>
        <p>{{ T('pairing.separate') }}</p>
      </div>
    </div>

    <div v-else-if="name === 'box'" class="tip-rows">
      <!-- Six parts at the same distance: each is level with its line of the list. -->
      <svg viewBox="0 0 84 204" width="84" height="204" aria-hidden="true" focusable="false">
        <path class="lead" d="M36 17H84M42 51H84M54 85H84M54 119H84M54 153H84M42 187H84" />
        <path class="line-a" d="M30 51V85M30 153V187M19 51H41M19 187H41" />
        <rect class="box" x="7" y="85" width="46" height="68" />
        <path class="median" d="M7 119H53" />
        <circle class="dot-b" cx="30" cy="17" r="4.5" />
      </svg>
      <ul><li v-for="row in BOX_ROWS" :key="row"><span>{{ T('box.' + row) }}</span></li></ul>
    </div>

    <div v-else-if="name === 'interval'" class="tip-panels">
      <div>
        <svg viewBox="0 0 140 56" aria-hidden="true" focusable="false">
          <path class="none" d="M50 4V52" /><path class="line-a wide" d="M28 28H108M28 21V35M108 21V35" /><circle class="dot-a" cx="68" cy="28" r="5.5" />
        </svg>
        <p>{{ T('interval.crosses') }}</p>
      </div>
      <div>
        <svg viewBox="0 0 140 56" aria-hidden="true" focusable="false">
          <path class="none" d="M50 4V52" /><path class="line-a wide" d="M72 28H124M72 21V35M124 21V35" /><circle class="dot-a" cx="98" cy="28" r="5.5" />
        </svg>
        <p>{{ T('interval.clear') }}</p>
      </div>
    </div>

    <div v-else-if="name === 'pvalue'" class="tip-single">
      <svg viewBox="0 0 300 90" aria-hidden="true" focusable="false">
        <path class="area-b" :d="bell({ ...P_CURVE, from: -3.2, to: -1.4, close: true })" /><path class="area-b" :d="bell({ ...P_CURVE, from: 1.4, to: 3.2, close: true })" />
        <path class="line-a" :d="bell({ ...P_CURVE, from: -3.2, to: 3.2 })" /><path class="axis" d="M8 82H292" />
        <path class="none" :d="`M${P_CURVE.centre + 1.4 * P_CURVE.unit} 8V82`" />
      </svg>
      <p>{{ T('pvalue.caption') }}</p>
    </div>

    <div v-else-if="name === 'level'" class="tip-single">
      <svg viewBox="0 0 300 96" aria-hidden="true" focusable="false">
        <path class="none" d="M4 48H296" />
        <path v-for="([low, high], index) in REPEATED_INTERVALS" :key="index" :class="low > 0 || high < 0 ? 'line-b' : 'line-a'" class="wide" :d="`M${10.5 + index * 14.7} ${48 - low * 10}V${48 - high * 10}`" />
      </svg>
      <p>{{ T('level.caption') }}</p>
    </div>

    <template v-else-if="name === 'sides'">
      <div class="tip-panels is-three">
        <div v-for="choice in offered(SIDES)" :key="choice.value">
          <svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">
            <path v-for="[from, to] in SIDES[choice.value]" :key="from" class="area-b" :d="bell({ ...SIDE_CURVE, from, to, close: true })" />
            <path class="line-a" :d="bell(SIDE_CURVE)" /><path class="axis" d="M4 54H96" />
          </svg>
          <p>{{ choice.name }}</p>
        </div>
      </div>
      <p>{{ T('sides.caption') }}</p>
    </template>

    <template v-else-if="name === 'spread'">
      <div class="tip-rows is-spread">
        <!-- Four rows, each level with its line of the list; 4 units are 1 of the value. -->
        <svg viewBox="0 0 156 112" width="156" height="112" aria-hidden="true" focusable="false">
          <path class="none" d="M78 4V108" />
          <circle v-for="(value, index) in SPREAD.values" :key="index" class="dot-a" :cx="78 + (value - 120) * 4" :cy="14 + (index % 3 - 1) * 5" r="2.6" />
          <path v-for="(half, index) in [SPREAD.sd, SPREAD.ci, SPREAD.sem]" :key="index" class="line-a wide" :d="`M${78 - half * 4} ${42 + index * 28}H${78 + half * 4}M${78 - half * 4} ${36 + index * 28}v12M${78 + half * 4} ${36 + index * 28}v12`" />
        </svg>
        <ul><li>{{ T('spread.values') }}</li><li>{{ T('spread.sd') }} ±{{ number(SPREAD.sd, 0) }}</li><li>{{ T('spread.ci') }} ±{{ number(SPREAD.ci, 1) }}</li><li>{{ T('spread.sem') }} ±{{ number(SPREAD.sem, 0) }}</li></ul>
      </div>
      <p>{{ T('spread.caption') }}</p>
    </template>

    <template v-else-if="name === 'smd'">
      <div class="tip-panels is-three">
        <div v-for="effect in EFFECTS" :key="effect">
          <svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">
            <path class="line-a" :d="bell({ ...EFFECT_CURVE, centre: 50 - (effect / 2) * EFFECT_CURVE.unit })" />
            <path class="line-b dashed" :d="bell({ ...EFFECT_CURVE, centre: 50 + (effect / 2) * EFFECT_CURVE.unit })" /><path class="axis" d="M4 54H96" />
          </svg>
          <p>{{ number(effect, 1) }}</p>
        </div>
      </div>
      <p>{{ T('smd.caption') }}</p>
    </template>

    <div v-else-if="name === 'correlation'" class="tip-panels is-three">
      <div v-for="plot in CORRELATIONS" :key="plot.name">
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle v-for="[x, y] in plot.points" :key="x" class="dot-a" :cx="x" :cy="100 - y" r="3.6" /></svg>
        <p>{{ T('correlation.' + plot.name) }}</p>
        <p class="tip-numbers">Pearson {{ number(plot.pearson, 2) }}<br>Spearman {{ number(plot.spearman, 2) }}</p>
      </div>
    </div>

    <div v-else-if="name === 'time'" class="tip-rows is-time">
      <svg viewBox="0 0 132 144" width="132" height="144" aria-hidden="true" focusable="false">
        <path class="axis" d="M6 4V140" />
        <template v-for="({ time, event }, index) in FOLLOW_UP" :key="index">
          <path class="line-a wide" :d="`M6 ${18 + index * 36}H${(event ? 6 : 1) + time * 9.5}`" />
          <circle :class="event ? 'dot-a' : 'ring-a'" :cx="6 + time * 9.5" :cy="18 + index * 36" r="5" />
        </template>
      </svg>
      <ul><li v-for="({ time, event }, index) in FOLLOW_UP" :key="index"><span><b>{{ time }}</b> {{ T(event ? 'time.event' : 'time.censored') }}</span></li></ul>
    </div>

    <template v-else-if="name === 'curves'">
      <div class="tip-panels">
        <div v-for="choice in offered(CURVES)" :key="choice.value">
          <svg viewBox="0 0 100 60" aria-hidden="true" focusable="false"><path class="axis" d="M10 4V54H94" /><path class="line-a" :d="curve(choice.value, 1.1)" /><path class="line-b dashed" :d="curve(choice.value, 2.2)" /></svg>
          <p>{{ choice.name }}</p>
        </div>
      </div>
      <p>{{ T('curves.caption') }}</p>
    </template>
  </div>
</template>

<style scoped>
.tip-figure { margin: 8px 0; font-weight: 400; text-align: left; white-space: normal; word-break: normal; }
.tip-figure p { margin: 0; line-height: 1.45; overflow-wrap: anywhere; hyphens: auto; }
.tip-panels { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tip-panels.is-three { grid-template-columns: repeat(3, 1fr); gap: 8px; }
.tip-panels > div { min-width: 0; }
.tip-panels + p, .tip-rows + p { margin-top: 6px; }
.tip-panels svg, .tip-single svg { display: block; width: 100%; height: auto; margin-bottom: 4px; border: 1px solid var(--theme-border); border-radius: 6px; }
.tip-numbers { color: var(--theme-text-secondary); font-size: 13px; font-variant-numeric: tabular-nums; }
.tip-rows { display: flex; }
.tip-rows svg { flex: none; }
.tip-rows ul { flex: 1; min-width: 0; margin: 0; padding: 0 0 0 6px; list-style: none; }
.tip-rows li { display: flex; align-items: center; height: 34px; line-height: 1.15; }
.tip-rows.is-spread li { height: 28px; }
.tip-rows.is-time li { height: 36px; }
.line-a, .line-b, .median, .box { fill: none; stroke: var(--theme-chart-series-1); stroke-width: 1.8; }
.line-b { stroke: var(--theme-chart-series-2); }
.wide { stroke-width: 2.4; }
.dashed { stroke-dasharray: 5 3; }
.box { fill: color-mix(in srgb, var(--theme-chart-series-1) 18%, transparent); }
.median { stroke-width: 3.5; }
.area-b { fill: color-mix(in srgb, var(--theme-chart-series-2) 55%, transparent); }
.dot-a { fill: var(--theme-chart-series-1); }
.dot-b { fill: var(--theme-chart-series-2); }
.ring-a { fill: var(--theme-bg-primary); stroke: var(--theme-chart-series-1); stroke-width: 2; }
.lead { fill: none; stroke: var(--theme-chart-axis); stroke-dasharray: 2 3; }
.axis { fill: none; stroke: var(--theme-chart-axis); }
.none { fill: none; stroke: var(--theme-text-primary); stroke-width: 1.6; stroke-dasharray: 5 4; }
</style>
