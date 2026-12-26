// How the figures of a result are shown (the figure chosen, its settings and size): kept with the record as `figure`, so
// the Notebook, the project file and the report have the same ones. `looks` has them by figure:
// { [id]: { options: only the settings that differ from the figure's own, width } }.
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { normalizeChartOptions } from '../charts/chart-options.js';
import { readChartColors } from '../charts/theme-colors.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** The settings that differ from those a figure starts with. */
export const changedOptions = (options, base) => Object.fromEntries(Object.entries(options).filter(([key, value]) => !same(value, base[key])));

/** The saved settings that are still valid, of those a figure has. */
export function validOptions(saved, keys) {
  if (!saved || typeof saved !== 'object') return {};
  const normal = normalizeChartOptions(saved);
  return Object.fromEntries(keys.filter((key) => key in saved && same(normal[key], saved[key])).map((key) => [key, saved[key]]));
}

/** `figure` with the look of one of its figures; a look without any change is left out. */
export function withFigureLook(figure, id, look) {
  const { looks: before, ...rest } = figure ?? {};
  const { [id]: _before, ...others } = before ?? {};
  const kept = { ...(Object.keys(look.options ?? {}).length ? { options: look.options } : {}), ...(Number.isFinite(look.width) ? { width: look.width } : {}) };
  const looks = Object.keys(kept).length ? { ...others, [id]: kept } : others;
  return Object.keys(looks).length ? { ...rest, looks } : rest;
}

// A slider gives a value for every step: they are drawn at once and saved when it rests.
const SAVE_AFTER_MS = 200;

/** `record`: () => the record of the result; `id`, `keys` and `base`: () => the figure shown, the settings it has and what they start with. */
export function useResultFigure(record, { id: idOf, keys, base }) {
  const save = inject('saveResultFigure', null);
  const figure = ref({});
  let pending = null;
  let timer = 0;
  function flush() {
    clearTimeout(timer);
    if (!pending) return;
    const { of, id, look } = pending;
    pending = null;
    save?.(of.id, withFigureLook(of.id === record()?.id ? record().figure : of.figure, id, look));
  }
  watch(() => [record()?.id, record()?.figure], ([id]) => {
    if (pending && pending.of.id === id) return;
    flush();
    figure.value = { ...(record()?.figure ?? {}) };
  }, { immediate: true });
  onBeforeUnmount(flush);

  function keep(patch) {
    flush();
    figure.value = { ...figure.value, ...patch };
    if (record()) save?.(record().id, { ...(record().figure ?? {}), ...patch });
  }
  const lookOf = (id) => figure.value.looks?.[id] ?? {};
  function keepLook(id, patch) {
    if (pending && pending.id !== id) flush();
    const look = { ...lookOf(id), ...patch };
    figure.value = withFigureLook(figure.value, id, look);
    if (!record()) return;
    pending = { of: record(), id, look };
    clearTimeout(timer);
    timer = setTimeout(flush, SAVE_AFTER_MS);
  }

  const options = computed(() => ({
    ...base(),
    // Survival curves saved before each figure had settings of its own have a palette beside the looks.
    ...(idOf() === 'survival-curve' ? validOptions({ palette: figure.value.palette ?? 'theme' }, ['palette']) : {}),
    ...validOptions(lookOf(idOf()).options, keys()),
  }));
  function change(next) {
    if (figure.value.palette !== undefined) keep({ palette: undefined });
    keepLook(idOf(), { options: changedOptions(Object.fromEntries(keys().map((key) => [key, next[key]])), base()) });
  }
  const width = computed(() => lookOf(idOf()).width ?? null);
  const resize = (chosen) => keepLook(idOf(), { width: chosen });
  return { figure, keep, options, change, reset: () => ({ ...base() }), width, resize };
}

/** The theme's colours for the swatches of the palettes, read again when the theme changes. */
export function useThemeColors() {
  const colors = ref(typeof document === 'undefined' ? {} : readChartColors());
  let observer;
  onMounted(() => {
    observer = new MutationObserver(() => { colors.value = readChartColors(); });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  });
  onBeforeUnmount(() => observer?.disconnect());
  return colors;
}
