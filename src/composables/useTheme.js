import { ref, watch } from 'vue';

// Colour theme (styles/theme.css), ported from Wasren's useTheme as an ES module.
// 'system' follows the OS dark-mode setting (light -> standard, dark -> dark).
export const THEMES = ['standard', 'chic', 'high-contrast', 'dark'];
const STORAGE_KEY = 'rStatsStudioTheme';

// Until main.css (hard-coded colours) has been replaced by the Tailwind theme, only the standard
// theme renders consistently; the setting is read but not offered in the UI yet.
const THEME_SELECTION_ENABLED = false;

function readStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'system' || THEMES.includes(stored) ? stored : 'standard';
  } catch {
    return 'standard';
  }
}

export function useTheme() {
  const preference = ref(THEME_SELECTION_ENABLED ? readStoredTheme() : 'standard');
  const media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const resolved = () => (preference.value === 'system' ? (media?.matches ? 'dark' : 'standard') : preference.value);
  const apply = () => document.documentElement.setAttribute('data-theme', resolved());
  apply();
  media?.addEventListener?.('change', () => { if (preference.value === 'system') apply(); });
  watch(preference, (value) => {
    apply();
    try { localStorage.setItem(STORAGE_KEY, value); } catch { /* the theme still applies for this session */ }
  });
  return { preference, themes: THEMES, selectionEnabled: THEME_SELECTION_ENABLED };
}
