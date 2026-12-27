<script setup>
// A small editor for the last touches before a paper: words, added lines and brackets, colours, and saving the result
// (docs/UI_SPECIFICATION.ja.md §84). It works on a copy of the drawn figure; services/figure-editor.js has the rules.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, useId } from 'vue';
import { chartMenuMessages } from '../i18n/app-copy.js';
import { figureEditorWords } from '../i18n/figure-editor.js';
import { figureSaveWords } from '../i18n/figure-save.js';
import { canCopyImage, copyPng, svgBlob, svgToPngBlob, triggerChartDownload } from '../services/chart-export.js';
import { MAX_PRINT_PIXELS, printScale } from '../services/figure-size.js';
import {
  addPart, alignParts, boxOf, createHistory, DRAWN, figureParts, finishedFigure, hiddenCount, lookOf, moveBy, nodesOf, partAt,
  pointAt, pointsOf, prepareFigure, setLook, setPoints, setText, showHidden, takeAway,
} from '../services/figure-editor.js';
import { confirmDialog, notify } from '../composables/useNotifications.js';

const props = defineProps({
  // draw() → { svg, done, scales }: the figure in the standard colours, as it is saved.
  draw: { type: Function, required: true },
  title: { type: String, required: true },
  filename: { type: String, required: true },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['close']);

const id = useId();
const W = computed(() => figureEditorWords(props.locale));
const S = computed(() => figureSaveWords(props.locale));
const copy = computed(() => chartMenuMessages[props.locale] ?? chartMenuMessages.en);
const dialog = ref(null);
const canvas = ref(null);
const contentField = ref(null);
const svg = shallowRef(null);
const size = reactive({ width: 1, height: 1 });
const tool = ref('select');
const chosen = ref([]);
const whole = ref(true);
const width = ref('170');
const dpi = ref(300);
// Goes up with every change of the drawing: what is shown of it is read again.
const drawn = ref(0);
const parts = computed(() => { void drawn.value; return svg.value ? figureParts(svg.value) : []; });
const look = computed(() => { void drawn.value; return chosen.value.length === 1 ? lookOf(svg.value, chosen.value[0]) : null; });
const boxes = computed(() => { void drawn.value; return chosen.value.map((part) => boxOf(svg.value, part)).filter(Boolean); });
const hidden = computed(() => { void drawn.value; return svg.value ? hiddenCount(svg.value) : 0; });
const alignable = computed(() => { void drawn.value; return chosen.value.length > 1 && chosen.value.filter((part) => lookOf(svg.value, part)?.movable).length > 1; });
const ends = computed(() => {
  void drawn.value;
  const node = look.value && DRAWN.includes(look.value.added) ? nodesOf(svg.value, look.value.id)[0] : null;
  if (!node) return [];
  const [x1, y1, x2, y2] = pointsOf(node);
  return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
});
// The outline and the handles stay the same size on the screen.
const unit = computed(() => { void drawn.value; return size.width / (svg.value?.getBoundingClientRect().width || size.width); });

const partNames = computed(() => {
  const seen = new Map();
  return parts.value.map((part) => {
    const name = part.kind === 'marks' ? W.value.layer(part.name) : part.kind === 'text' ? `“${part.text.replace(/\n/g, ' ').slice(0, 40)}”` : [W.value(part.kind), part.text.slice(0, 30)].filter(Boolean).join(': ');
    seen.set(name, (seen.get(name) ?? 0) + 1);
    return { id: part.id, name: seen.get(name) > 1 ? `${name} (${seen.get(name)})` : name };
  });
});

let history = null;
const can = reactive({ undo: false, redo: false });
let saved = '';
function sync() { Object.assign(can, { undo: history.canUndo, redo: history.canRedo }); }
/** After a change: `keep` adds a step to undo. */
function changed(keep = true) {
  if (keep) { history.add(svg.value.innerHTML); sync(); }
  drawn.value += 1;
}
function go(way) {
  svg.value.innerHTML = history[way]();
  sync();
  chosen.value = chosen.value.filter((part) => nodesOf(svg.value, part).length && !nodesOf(svg.value, part)[0].closest('[data-hidden]'));
  drawn.value += 1;
}

function choose(part, more = false) {
  if (!part) { if (!more) chosen.value = []; return; }
  if (!more) chosen.value = [part];
  else chosen.value = chosen.value.includes(part) ? chosen.value.filter((item) => item !== part) : [...chosen.value, part];
}
async function editWords() {
  await nextTick();
  contentField.value?.focus();
  contentField.value?.select();
}
function put(kind, points) {
  const part = addPart(svg.value, kind, points, kind === 'text' ? W.value('newText') : kind === 'bracket' ? '*' : '');
  tool.value = 'select';
  choose(part);
  return part;
}
/** A tool chosen with the keyboard puts its mark in the middle: there is no dragging. */
function pickTool(name, event) {
  tool.value = name;
  if (name === 'select' || event.detail !== 0) return;
  const [x, y] = [size.width / 2, size.height / 2];
  put(name, name === 'text' ? [x, y] : [x - 40, y, x + 40, name === 'box' || name === 'arrow' ? y + 30 : y]);
  changed();
  if (name === 'text') editWords(); else canvas.value?.focus();
}

// Dragging: chosen parts, one end of an added mark, or a new mark.
let drag = null;
function onDown(event) {
  if (event.button !== 0 || !svg.value) return;
  const at = pointAt(svg.value, event);
  const end = event.target.dataset?.end;
  if (end !== undefined) drag = { kind: 'end', end: Number(end), part: chosen.value[0], at };
  else if (tool.value === 'text') {
    put('text', at);
    changed();
    editWords();
    event.preventDefault();
    return;
  } else if (tool.value !== 'select') drag = { kind: 'new', name: tool.value, from: at, at };
  else {
    const part = partAt(event.target);
    if (!part || event.shiftKey || !chosen.value.includes(part)) choose(part, event.shiftKey);
    if (part && chosen.value.includes(part)) drag = { kind: 'move', at };
  }
  canvas.value.setPointerCapture?.(event.pointerId);
}
function onMove(event) {
  if (!drag) return;
  const at = pointAt(svg.value, event);
  const [dx, dy] = [at[0] - drag.at[0], at[1] - drag.at[1]];
  if (!drag.moved && Math.hypot(dx, dy) < 3 * unit.value) return;
  drag.moved = true;
  if (drag.kind === 'move') for (const part of chosen.value) moveBy(svg.value, part, dx, dy);
  if (drag.kind === 'new') {
    drag.part ??= put(drag.name, [...drag.from, ...at]);
    drag.kind = 'end';
    drag.end = 1;
  }
  if (drag.kind === 'end') moveEnd(drag.part, drag.end, at, event.shiftKey);
  drag.at = at;
  changed(false);
}
function onUp() {
  if (drag?.moved) changed();
  drag = null;
}
/** With Shift, a line or an arrow stays level or upright. */
function moveEnd(part, end, [x, y], straight) {
  const [node] = nodesOf(svg.value, part);
  const points = pointsOf(node);
  const [ox, oy] = end ? points.slice(0, 2) : points.slice(2);
  if (node.dataset.added === 'bracket') {
    points[end * 2] = x;
    points[1] = points[3] = y;
  } else {
    const level = straight && node.dataset.added !== 'box' && (Math.abs(x - ox) > Math.abs(y - oy) ? 'y' : 'x');
    points[end * 2] = level === 'x' ? ox : x;
    points[end * 2 + 1] = level === 'y' ? oy : y;
  }
  setPoints(node, points);
}

function restyle(values, keep = true) {
  for (const part of chosen.value) setLook(svg.value, part, values, whole.value);
  changed(keep);
}
function write(value) {
  const [node] = nodesOf(svg.value, look.value.id);
  setText(node, value);
  if (DRAWN.includes(look.value.added)) setPoints(node, pointsOf(node));
  changed(false);
}
function away() {
  for (const part of chosen.value) takeAway(svg.value, part);
  chosen.value = [];
  changed();
}
function onKey(event) {
  if (event.key === 'Escape') {
    if (tool.value === 'select' && !chosen.value.length) return;
    // Lets go of the part first; the next Escape closes.
    event.preventDefault();
    event.stopPropagation();
    tool.value = 'select';
    chosen.value = [];
    return;
  }
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (step && chosen.value.length) {
    event.preventDefault();
    for (const part of chosen.value) moveBy(svg.value, part, ...step.map((value) => value * (event.shiftKey ? 10 : 1)));
    changed();
  }
  if (['Delete', 'Backspace'].includes(event.key) && chosen.value.length) { event.preventDefault(); away(); }
}
// The keys to undo in a field of words are the field's own.
function onShortcut(event) {
  if (!(event.ctrlKey || event.metaKey) || event.target.matches?.('textarea, input:not([type="color"])')) return;
  const key = event.key.toLowerCase();
  const way = key === 'y' || (key === 'z' && event.shiftKey) ? 'redo' : key === 'z' ? 'undo' : null;
  if (!way) return;
  event.preventDefault();
  event.stopPropagation();
  if (can[way]) go(way);
}

/** Runs `use` with the finished figure in the document (its styles are read), in its own size. */
async function withFinished(use) {
  const holder = document.createElement('div');
  holder.style.cssText = `position:fixed;left:-10000px;top:0;width:${size.width}px`;
  holder.setAttribute('data-theme', 'standard');
  const figure = finishedFigure(svg.value);
  figure.style.width = `${size.width}px`;
  holder.append(figure);
  document.body.append(holder);
  try { return await use(figure); } finally { holder.remove(); }
}
const png = () => ({ scale: printScale(size.width, Number(width.value), dpi.value), maxPixels: MAX_PRINT_PIXELS });
async function save(kind) {
  try {
    const widthMm = Number(width.value);
    const blob = await withFinished((figure) => (kind === 'svg' ? svgBlob(figure, { widthMm }) : svgToPngBlob(figure, { ...png(), widthMm })));
    triggerChartDownload(blob, `${props.filename}-edited.${kind}`);
    saved = svg.value.innerHTML;
  } catch { notify(copy.value.saveFailed, { tone: 'error' }); }
}
async function copyImage() {
  try {
    await withFinished((figure) => copyPng(figure, png()));
    saved = svg.value.innerHTML;
    notify(copy.value.copied, { tone: 'success' });
  } catch { notify(copy.value.copyFailed, { tone: 'error' }); }
}
async function leave() {
  if (svg.value && svg.value.innerHTML !== saved) {
    const sure = await confirmDialog({ title: W.value('leaveTitle'), message: W.value('leaveMessage'), confirmLabel: W.value('leave'), cancelLabel: W.value('stay'), danger: true });
    if (!sure) return;
  }
  emit('close');
}

let resized = null;
onMounted(async () => {
  dialog.value?.showModal();
  try {
    const { svg: figure, done, scales } = await props.draw();
    try {
      prepareFigure(figure, scales);
      Object.assign(size, { width: Number(figure.getAttribute('width')), height: Number(figure.getAttribute('height')) });
      const own = figure.cloneNode(true);
      own.removeAttribute('width');
      own.removeAttribute('height');
      own.setAttribute('class', `${own.getAttribute('class') ?? ''} figure-editor-svg`);
      if (!canvas.value) return;
      canvas.value.prepend(own);
      svg.value = own;
    } finally { done(); }
    history = createHistory(svg.value.innerHTML);
    saved = svg.value.innerHTML;
    resized = new ResizeObserver(() => { drawn.value += 1; });
    resized.observe(canvas.value);
    drawn.value += 1;
  } catch (error) { notify(copy.value.renderFailed.replace('{detail}', error?.message ?? ''), { tone: 'error' }); }
});
onBeforeUnmount(() => resized?.disconnect());

const TOOLS = ['select', 'text', 'line', 'arrow', 'box', 'bracket'];
const SIDES = ['left', 'centre', 'right', 'top', 'middle', 'bottom'];
const hint = computed(() => W.value(tool.value === 'select' ? 'howSelect' : tool.value === 'text' ? 'howText' : 'howDraw'));
</script>

<template>
  <dialog ref="dialog" class="figure-editor" :aria-labelledby="id + '-title'" @cancel.prevent="leave" @keydown="onShortcut">
    <div class="figure-editor-body">
      <header>
        <h2 :id="id + '-title'">{{ W('title') }}: {{ title }}</h2>
        <button type="button" class="ui-button ui-button--secondary" data-editor-close @click="leave">{{ copy.close }}</button>
      </header>
      <div class="figure-editor-tools" role="toolbar" :aria-label="W('tools')">
        <button v-for="name in TOOLS" :key="name" type="button" class="ui-button ui-button--secondary" :data-tool="name" :aria-pressed="tool === name" :disabled="!svg" @click="pickTool(name, $event)">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path v-if="name === 'select'" d="M5 2v14l3.6-3.4 2.3 5 2.2-1-2.3-4.9H16z" fill="currentColor" stroke="none" />
            <path v-else-if="name === 'text'" d="M4 6V4h12v2M10 4v12M7.5 16h5" />
            <path v-else-if="name === 'line'" d="M3 17L17 3" />
            <path v-else-if="name === 'arrow'" d="M3 17L16 4M9 4h7v7" />
            <path v-else-if="name === 'box'" d="M3 5h14v10H3z" />
            <path v-else d="M3 17V11h14v6M10 2v6M7.4 3.5l5.2 3M12.6 3.5l-5.2 3" />
          </svg>{{ W(name) }}</button>
        <span class="figure-editor-gap"></span>
        <button type="button" class="ui-button ui-button--secondary" data-editor-undo :disabled="!can.undo" @click="go('undo')">{{ W('undo') }}</button>
        <button type="button" class="ui-button ui-button--secondary" data-editor-redo :disabled="!can.redo" @click="go('redo')">{{ W('redo') }}</button>
      </div>
      <div class="figure-editor-main">
        <div class="figure-editor-paper">
          <div ref="canvas" class="figure-editor-canvas" data-theme="standard" :class="{ 'is-drawing': tool !== 'select' }" tabindex="0" role="group" :aria-label="W('canvas')"
            :style="{ aspectRatio: `${size.width} / ${size.height}`, '--figure-ratio': size.width / size.height }"
            @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @dblclick="look?.writable && editWords()" @keydown="onKey">
            <svg v-if="svg" class="figure-editor-marks" :viewBox="`0 0 ${size.width} ${size.height}`" aria-hidden="true">
              <rect v-for="(box, i) in boxes" :key="i" :x="box.x - 3 * unit" :y="box.y - 3 * unit" :width="box.width + 6 * unit" :height="box.height + 6 * unit" :stroke-width="1.5 * unit" :stroke-dasharray="`${5 * unit} ${3 * unit}`" />
              <circle v-for="(end, i) in ends" :key="'end' + i" :cx="end.x" :cy="end.y" :r="7 * unit" :stroke-width="2 * unit" :data-end="i" />
            </svg>
          </div>
        </div>
        <div class="figure-editor-panel">
          <p class="figure-editor-hint" role="status">{{ hint }}</p>
          <label class="figure-editor-row">{{ W('part') }}
            <select data-editor-part :value="chosen.length === 1 ? chosen[0] : ''" @change="choose($event.target.value)">
              <option value="">{{ chosen.length > 1 ? W('several', { n: chosen.length }) : W('nothing') }}</option>
              <option v-for="part in partNames" :key="part.id" :value="part.id">{{ part.name }}</option>
            </select></label>
          <template v-if="look">
            <label v-if="look.writable" class="figure-editor-row">{{ W(look.added === 'bracket' ? 'mark' : 'content') }}
              <textarea ref="contentField" data-editor-content rows="2" :value="look.text" @input="write($event.target.value)" @change="changed()"></textarea></label>
            <div class="figure-editor-pair">
              <label v-if="look.size !== null">{{ W('size') }} <input data-editor-size type="number" min="4" max="96" step="1" :value="look.size" @change="restyle({ size: Number($event.target.value) })"></label>
              <label v-if="look.width !== null">{{ W('lineWidth') }} <input data-editor-width type="number" min="0" max="20" step="0.25" :value="look.width" @change="restyle({ width: Number($event.target.value) })"></label>
              <label>{{ W('colour') }} <input data-editor-colour type="color" :value="look.colour" @input="restyle({ colour: $event.target.value }, false)" @change="changed()"></label>
            </div>
            <div v-if="look.size !== null" class="figure-editor-checks">
              <label><input data-editor-bold type="checkbox" :checked="look.bold" @change="restyle({ bold: $event.target.checked })"> {{ W('bold') }}</label>
              <label><input data-editor-italic type="checkbox" :checked="look.italic" @change="restyle({ italic: $event.target.checked })"> {{ W('italic') }}</label>
              <label v-if="look.tick"><input v-model="whole" type="checkbox"> {{ W('wholeAxis') }}</label>
            </div>
            <p v-if="look.kind === 'marks'" class="figure-editor-note">{{ W('dataStays') }}</p>
            <p v-else-if="look.tick === 'number'" class="figure-editor-note">{{ W('numbersStay') }}</p>
            <button type="button" class="ui-button ui-button--secondary" data-editor-away @click="away">{{ W(look.added ? 'remove' : look.kind === 'marks' ? 'hideLayer' : 'hide') }}</button>
          </template>
          <fieldset v-if="alignable"><legend>{{ W('align') }}</legend>
            <button v-for="side in SIDES" :key="side" type="button" class="ui-button ui-button--secondary" :data-align="side" @click="alignParts(svg, chosen, side); changed()">{{ W(side) }}</button></fieldset>
          <button v-if="hidden" type="button" class="ui-button ui-button--text" data-editor-show @click="showHidden(svg); changed()">{{ W('showHidden', { n: hidden }) }}</button>
        </div>
      </div>
      <footer>
        <p>{{ W('notKept') }}</p>
        <label>{{ S('width') }} <select v-model="width" data-editor-print-width><option value="85">{{ S('oneColumn') }}</option><option value="170">{{ S('twoColumns') }}</option></select></label>
        <label>{{ S('resolution') }} <select v-model.number="dpi" data-editor-dpi><option :value="300">300 dpi</option><option :value="600">600 dpi</option></select></label>
        <button v-if="canCopyImage()" type="button" class="ui-button ui-button--secondary" data-editor-copy :disabled="!svg" @click="copyImage">{{ copy.copyPng }}</button>
        <button type="button" class="ui-button ui-button--secondary" data-editor-save="svg" :disabled="!svg" @click="save('svg')">{{ copy.saveSvg }}</button>
        <button type="button" class="ui-button ui-button--primary" data-editor-save="png" :disabled="!svg" @click="save('png')">{{ copy.savePng }}</button>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
.figure-editor { box-sizing: border-box; margin: auto; width: calc(100vw - 2rem); max-width: 1500px; height: calc(100dvh - 2rem); max-height: none; padding: 0; overflow: hidden; border: 1px solid var(--theme-border); border-radius: 12px; background: var(--theme-bg-primary); color: var(--theme-text-primary); }
.figure-editor::backdrop { background: rgb(13 28 47 / 0.45); }
.figure-editor-body { box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; height: 100%; padding: 14px 16px; }
.figure-editor header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.figure-editor h2 { margin: 0; font-size: 18px; }
.figure-editor-tools { display: flex; flex-wrap: wrap; gap: 6px; }
.figure-editor-tools .ui-button { display: inline-flex; align-items: center; gap: 6px; }
.figure-editor-tools .ui-button[aria-pressed="true"] { border-color: var(--theme-text-primary); background: var(--theme-btn-secondary-hover); box-shadow: inset 0 0 0 1px var(--theme-text-primary); }
.figure-editor-tools svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; }
.figure-editor-gap { flex: 1; }
.figure-editor-main { flex: 1 1 0; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 14px; }
/* The paper is white in every theme, as the saved figure is. */
.figure-editor-paper { container-type: size; min-height: 0; display: grid; place-items: center; overflow: hidden; border: 1px solid var(--theme-border); border-radius: 8px; background: #fff; }
.figure-editor-canvas { position: relative; width: min(100cqw - 16px, (100cqh - 16px) * var(--figure-ratio)); touch-action: none; user-select: none; }
.figure-editor-canvas:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.figure-editor-canvas :deep(.figure-editor-svg) { display: block; width: 100%; height: 100%; max-width: none; }
.figure-editor-canvas :deep(.figure-editor-svg [data-edit]) { cursor: pointer; }
.figure-editor-canvas :deep(.figure-editor-svg [data-edit][data-added]), .figure-editor-canvas :deep(.figure-editor-svg text[data-edit]:not([data-tick])) { cursor: move; }
.figure-editor-canvas.is-drawing, .figure-editor-canvas.is-drawing :deep(*) { cursor: crosshair !important; }
.figure-editor-marks { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.figure-editor-marks rect { fill: none; stroke: #4338ca; }
.figure-editor-marks circle { fill: #fff; stroke: #4338ca; pointer-events: all; cursor: grab; }
.figure-editor-panel { min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 2px 6px 2px 2px; }
.figure-editor-hint, .figure-editor-note, .figure-editor footer p { margin: 0; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
.figure-editor-row, .figure-editor-pair label { display: grid; gap: 4px; font-size: 14px; font-weight: 700; }
.figure-editor-panel :is(select, textarea, input:not([type="checkbox"])) { box-sizing: border-box; width: 100%; min-height: 44px; font-weight: 400; }
.figure-editor-panel textarea { resize: none; padding: 8px; border: 1px solid var(--theme-input-border); border-radius: 6px; background: var(--theme-bg-primary); color: inherit; font: inherit; }
.figure-editor-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: end; }
.figure-editor-pair input[type="color"] { padding: 4px; }
.figure-editor-checks { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 14px; }
.figure-editor-checks label { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; }
.figure-editor-panel fieldset { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 0; padding: 0; border: 0; }
.figure-editor-panel legend { padding: 0 0 4px; font-size: 14px; font-weight: 700; }
.figure-editor-panel fieldset .ui-button { padding-inline: 4px; font-size: 14px; }
.figure-editor footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.figure-editor footer p { flex: 1 1 260px; }
.figure-editor footer label { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; }
.figure-editor footer select { min-height: 44px; }
@media (max-width: 800px) {
  .figure-editor { width: 100vw; max-width: none; height: 100dvh; border: 0; border-radius: 0; }
  .figure-editor-body { overflow-y: auto; }
  .figure-editor-main { flex: none; grid-template-columns: minmax(0, 1fr); }
  .figure-editor-paper { height: 45dvh; }
  .figure-editor-panel { overflow: visible; }
}
</style>
