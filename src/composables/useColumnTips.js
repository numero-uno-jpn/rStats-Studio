import { ref, watch } from 'vue';

/** Whether the headings of the result tables have an (i) (services/column-tips.js): a setting of the app, for those who know the terms. */
const STORAGE_KEY = 'rStatsStudioColumnTips';

function stored() {
  try { return localStorage.getItem(STORAGE_KEY) !== '0'; } catch { return true; }
}

export const showColumnTips = ref(stored());
watch(showColumnTips, (value) => {
  try { localStorage.setItem(STORAGE_KEY, value ? '1' : '0'); } catch { /* it still applies for this session */ }
});
