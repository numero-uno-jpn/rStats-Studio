<script setup>
// An (i) with a small figure above its text (docs/UI_SPECIFICATION.ja.md §91). The figure is hidden from screen readers:
// its captions and the text say the same. The colours are those of the charts, so that they follow the theme.
import { computed } from 'vue';
import { figureTip } from '../i18n/figure-tips.js';
import { optionText } from '../i18n/options/index.js';
import InfoTip from './InfoTip.vue';

const props = defineProps({
  name: { type: String, required: true, validator: (name) => ['pairing', 'box', 'interval'].includes(name) },
  locale: { type: String, required: true },
});
const T = computed(() => figureTip(props.locale));
const title = computed(() => T.value(props.name + '.title'));
// Before and after of the same people: everyone falls. Of separate people there is nothing to join.
const PAIRS = [[18, 34], [30, 45], [41, 60], [54, 68], [66, 84]];
const APART = [[20, 26, 41, 52, 70], [36, 47, 58, 72, 82]];
const BOX_ROWS = ['outlier', 'high', 'q3', 'median', 'q1', 'low'];
</script>

<template>
  <InfoTip class="figure-tip" hover :label="optionText(locale)('about', { name: title })">
    <div class="figure-tip-body">
      <strong>{{ title }}</strong>
      <div v-if="name === 'pairing'" class="figure-tip-two">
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
      <div v-else-if="name === 'box'" class="figure-tip-box">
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
      <div v-else class="figure-tip-two">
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
      <p class="figure-tip-text">{{ T(name + '.text') }}</p>
    </div>
  </InfoTip>
</template>

<style scoped>
.figure-tip-body { font-weight: 400; text-align: left; white-space: normal; word-break: normal; }
.figure-tip-body p { margin: 0; }
.figure-tip-body strong { display: block; margin-bottom: 8px; }
.figure-tip-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.figure-tip-two > div { min-width: 0; }
.figure-tip-two svg { display: block; width: 100%; height: auto; margin-bottom: 4px; border: 1px solid var(--theme-border); border-radius: 6px; }
.figure-tip-two p { line-height: 1.45; overflow-wrap: anywhere; }
.figure-tip-box { display: flex; }
.figure-tip-box svg { flex: none; }
.figure-tip-box ul { flex: 1; min-width: 0; margin: 0; padding: 0 0 0 6px; list-style: none; }
.figure-tip-box li { display: flex; align-items: center; height: 34px; line-height: 1.15; }
.figure-tip-text { margin-top: 10px !important; padding-top: 8px; border-top: 1px solid var(--theme-border); }
.line-a, .median, .box { fill: none; stroke: var(--theme-chart-series-1); stroke-width: 1.8; }
.line-a.wide { stroke-width: 2.4; }
.box { fill: color-mix(in srgb, var(--theme-chart-series-1) 18%, transparent); }
.median { stroke-width: 3.5; }
.dot-a { fill: var(--theme-chart-series-1); }
.dot-b { fill: var(--theme-chart-series-2); }
.lead { fill: none; stroke: var(--theme-chart-axis); stroke-dasharray: 2 3; }
.none { fill: none; stroke: var(--theme-text-primary); stroke-width: 1.6; stroke-dasharray: 5 4; }
</style>
