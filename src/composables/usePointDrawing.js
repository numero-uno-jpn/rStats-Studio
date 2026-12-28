import { computed, inject, provide, reactive, ref, watch } from 'vue';

/**
 * How figures with many points are drawn (charts/dense-dots.js), a setting of the app: 'shade' (a place is the darker the
 * more points lie on it), 'clear' (the same, with points that lie alone easier to see) or 'each' (every point an element).
 */
export const POINT_DRAWINGS = ['shade', 'clear', 'each'];
const STORAGE_KEY = 'rStatsStudioPoints';

function stored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return POINT_DRAWINGS.includes(value) ? value : 'shade';
  } catch {
    return 'shade';
  }
}

export const pointDrawing = ref(stored());
watch(pointDrawing, (value) => {
  try { localStorage.setItem(STORAGE_KEY, value); } catch { /* it still applies for this session */ }
});

const NOTE = Symbol('pointNote');

/** The note about such figures below a component's charts, once for all of them: each chart sets its own, or ''. */
export function usePointNote() {
  const notes = reactive(new Map());
  provide(NOTE, (id, text) => { if (text) notes.set(id, text); else notes.delete(id); });
  return computed(() => [...new Set(notes.values())].join(' '));
}
export const pointNoteOf = () => inject(NOTE, () => {});
