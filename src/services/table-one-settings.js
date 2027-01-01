// The settings of Table 1 by dataset: kept by the tab and remembered in this browser (tab-settings.js), and written into the
// project (composables/useCentreSettings.js), also while the screen of Table 1 is closed.
import { keepTabSetting, tabSetting } from './tab-settings.js';
import { defaultTableOneSettings } from './table-one.js';

const STORAGE_KEY = 'rStatsStudioTableOne';
const tabKey = (id) => `${STORAGE_KEY}:${id}`;
const readStore = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; } };
const listOf = (value) => (Array.isArray(value) ? value : []);

export function normalizeTableOne(saved) {
  const base = defaultTableOneSettings();
  return {
    // Kept before "byContinuous" was a choice: the columns were in the table whenever there was no grouping.
    grouping: { ...base.grouping, byContinuous: !saved?.grouping?.column && saved?.continuousColumns?.length > 0, ...(saved?.grouping || {}) },
    targets: listOf(saved?.targets).filter((target) => target?.column),
    continuousColumns: listOf(saved?.continuousColumns),
    continuousOrder: listOf(saved?.continuousOrder),
    options: { ...base.options, ...(saved?.options || {}) },
    // { column: px }, for the columns whose heading was dragged.
    columnWidths: { ...(saved?.columnWidths || {}) },
  };
}

export const readTableOne = (id) => normalizeTableOne(tabSetting(tabKey(id), () => readStore()[id]));

/** True when they differ from those kept until now. */
export function writeTableOne(id, settings) {
  const changed = JSON.stringify(readTableOne(id)) !== JSON.stringify(normalizeTableOne(settings));
  keepTabSetting(tabKey(id), settings);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readStore(), [id]: settings })); } catch { /* a preference only */ }
  return changed;
}
