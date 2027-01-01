import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Digital Agency design system: text 4.5:1, non-text (borders, focus, icons, chart marks) 3:1.
const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
const themes = {};
for (const match of css.matchAll(/((?::root,\s*)?\[data-theme="([a-z-]+)"\])\s*\{([^}]*)\}/g)) {
  themes[match[2]] = Object.fromEntries([...match[3].matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function mix(values, [colour, pct, base]) {
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [a, b] = [channels(values[colour]), channels(values[base])];
  return '#' + a.map((c, i) => Math.round((c * pct + b[i] * (100 - pct)) / 100).toString(16).padStart(2, '0')).join('');
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const TEXT_PAIRS = [
  ['theme-text-primary', 'theme-bg-primary'], ['theme-text-primary', 'theme-bg-secondary'], ['theme-text-primary', 'theme-bg-tertiary'],
  ['theme-text-secondary', 'theme-bg-primary'], ['theme-text-secondary', 'theme-bg-secondary'],
  ['theme-text-primary', 'theme-btn-secondary-bg'], ['theme-text-primary', 'theme-input-bg'],
  ['theme-brand-primary', 'theme-bg-primary'], ['theme-btn-primary-text', 'theme-btn-primary-bg'], ['dads-on-brand', 'theme-brand-primary'],
  ['theme-success', 'theme-bg-primary'], ['theme-error', 'theme-bg-primary'], ['theme-warning', 'theme-bg-primary'],
  ['theme-warning-text', 'theme-warning-bg'],
  ...['theme-text-primary', 'theme-text-secondary', 'theme-brand-primary'].map((text) => [text, 'theme-account-bg']),
  // The cards of the Table 1 wizard (components/WizardCard.vue).
  ...['theme-card-open', 'theme-card-done'].flatMap((card) => [['theme-text-primary', card], ['theme-text-secondary', card]]),
  ['theme-toast-fg', 'theme-toast-info-bg'], ['theme-toast-fg', 'theme-toast-success-bg'], ['theme-toast-fg', 'theme-toast-warning-bg'], ['theme-toast-fg', 'theme-toast-error-bg'],
];
// Tinted surfaces that main.css builds with color-mix(in srgb, <colour> <pct>%, <base>): selected items,
// error panels and the Jspreadsheet header of a selected column.
const TINTED_TEXT_PAIRS = [
  ['theme-text-primary', ['theme-brand-primary', 10, 'theme-bg-primary']], ['theme-text-secondary', ['theme-brand-primary', 10, 'theme-bg-primary']],
  ['theme-brand-primary', ['theme-brand-primary', 10, 'theme-bg-primary']], ['theme-text-primary', ['theme-brand-primary', 14, 'theme-bg-primary']],
  ['theme-text-primary', ['theme-brand-primary', 18, 'theme-bg-secondary']], ['theme-error', ['theme-error', 8, 'theme-bg-primary']],
  ['theme-text-primary', 'theme-btn-secondary-hover'],
];
const NON_TEXT_PAIRS = [
  ['theme-input-border', 'theme-bg-primary'], ['theme-input-border', 'theme-input-bg'], ['theme-border-hover', 'theme-bg-primary'],
  ['dads-focus', 'theme-bg-primary'], ['theme-chart-numeric', 'theme-bg-primary'], ['theme-chart-categorical', 'theme-bg-primary'],
  ['theme-chart-axis', 'theme-bg-primary'],
  // The (i) (components/InfoTip.vue), wherever it stands.
  ...['theme-bg-primary', 'theme-bg-secondary', 'theme-bg-tertiary', 'theme-account-bg', 'theme-card-open', 'theme-card-done'].map((bg) => ['theme-info-icon', bg]),
  ...['theme-card-open', 'theme-card-done'].flatMap((card) => [['theme-chart-axis', card], ['theme-chart-series-1', card], ['dads-focus', card], ['theme-input-border', card]]),
  // Series colours of the charts (components/PlotChart.vue).
  ...[1, 2, 3, 4, 5, 6].map((n) => ['theme-chart-series-' + n, 'theme-bg-primary']),
];

test('the four themes are defined', () => {
  assert.deepEqual(Object.keys(themes).sort(), ['chic', 'dark', 'high-contrast', 'standard']);
});

for (const [name, values] of Object.entries(themes)) {
  test(`theme ${name}: text 4.5:1 and non-text 3:1`, () => {
    const failures = [];
    for (const [pairs, minimum] of [[TEXT_PAIRS, 4.5], [TINTED_TEXT_PAIRS, 4.5], [NON_TEXT_PAIRS, 3]]) {
      for (const [fg, bg] of pairs) {
        const background = Array.isArray(bg) ? mix(values, bg) : values[bg];
        assert.ok(values[fg] && background, `${name} defines ${fg} and ${bg}`);
        const ratio = contrast(values[fg], background);
        if (ratio < minimum) failures.push(`${fg} on ${bg}: ${ratio.toFixed(2)} < ${minimum}`);
      }
    }
    assert.deepEqual(failures, []);
  });
}

// Ordered categories run from --theme-chart-ordered-low (first) to the categorical colour (last), mixed in oklch
// (charts/theme-colors.js orderedColor). Each bar keeps 3:1 against the background: by its outline in the light themes
// (--theme-chart-ordered-outline), else by its own colour, the low end being the one nearest the background.
test('ordered categories keep 3:1 in every theme: the outline, or else the low end of the ramp', async () => {
  const { orderedColor } = await import('../src/charts/theme-colors.js');
  const outlines = Object.fromEntries([...css.matchAll(/\[data-theme="([a-z-]+)"\]\s*\{([^}]*)\}/g)]
    .map((match) => [match[1], match[2].match(/--theme-chart-ordered-outline:\s*([^;]+);/)?.[1].trim()]));
  const failures = [];
  for (const [name, values] of Object.entries(themes)) {
    const outline = outlines[name];
    const checked = outline && outline !== 'none' ? outline : values['theme-chart-ordered-low'];
    if (!checked) { failures.push(`${name}: no ordered colours`); continue; }
    const ratio = contrast(checked, values['theme-bg-primary']);
    if (ratio < 3) failures.push(`${name}: ${ratio.toFixed(2)}`);
    // The ramp ends at the theme's colours.
    if (orderedColor(values['theme-chart-ordered-low'], values['theme-chart-categorical'], 1) !== values['theme-chart-categorical'].toLowerCase()) failures.push(`${name}: last bar`);
  }
  assert.deepEqual(failures, []);
});
