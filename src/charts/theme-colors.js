// Chart colours from the theme (styles/theme.css), so that charts follow the chosen theme. Charts
// never write colours themselves: PlotChart passes these to every chart spec.
const SERIES_COUNT = 6;

function read(style) {
  const value = (name) => style.getPropertyValue(name).trim();
  return {
    text: value('--theme-text-primary'),
    background: value('--theme-bg-primary'),
    axis: value('--theme-chart-axis'),
    muted: value('--theme-text-secondary'),
    // The colours of a column's distribution (the mini histograms): numeric green, categorical blue.
    numeric: value('--theme-chart-numeric'),
    categorical: value('--theme-chart-categorical'),
    // Ordered categories run from orderedLow (first) to categorical (last), mixed in oklch (orderedColor); light themes
    // outline those bars so that the light first bars keep 3:1 against the background ('none' in dark themes).
    orderedLow: value('--theme-chart-ordered-low'),
    orderedOutline: value('--theme-chart-ordered-outline'),
    series: Array.from({ length: SERIES_COUNT }, (_, index) => value('--theme-chart-series-' + (index + 1))),
  };
}

/** The colours of the theme in effect at `element` (the chart's host). */
export function readChartColors(element = document.documentElement) {
  return read(getComputedStyle(element));
}

/**
 * The standard theme's colours, whatever theme is shown: saved images and report figures use them
 * (white background, for print). Read from a hidden element marked data-theme="standard", so the
 * values stay in theme.css only.
 */
export function readStandardColors() {
  const probe = document.createElement('div');
  probe.setAttribute('data-theme', 'standard');
  probe.hidden = true;
  document.body.append(probe);
  try {
    return read(getComputedStyle(probe));
  } finally {
    probe.remove();
  }
}

export const CHART_FONT = 'Inter, "Noto Sans JP", "Noto Sans", system-ui, sans-serif';

// sRGB hex <-> oklch, for mixing the colours of ordered categories as CSS color-mix(in oklch, …) does.
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export function hexToOklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const [L, A, B] = [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI];
}
export function oklchToHex([L, C, h]) {
  const [A, B] = [C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)];
  const [l, m, s] = [(L + 0.3963377774 * A + 0.2158037573 * B) ** 3, (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, (L - 0.0894841775 * A - 1.291485548 * B) ** 3];
  return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((c) => Math.round(Math.min(1, Math.max(0, fromLinear(c))) * 255).toString(16).padStart(2, '0')).join('');
}

/** The colour of an ordered category at `position` (0 first … 1 last) between `low` and `high`, mixed in oklch. */
export function orderedColor(low, high, position) {
  if (!/^#[0-9a-f]{6}$/i.test(low ?? '') || !/^#[0-9a-f]{6}$/i.test(high ?? '')) return high || 'currentColor';
  const [a, b] = [hexToOklch(low), hexToOklch(high)];
  const turn = ((b[2] - a[2] + 540) % 360) - 180; // the shorter way round the hue circle
  return oklchToHex([a[0] + (b[0] - a[0]) * position, a[1] + (b[1] - a[1]) * position, a[2] + turn * position]);
}

/** The WCAG contrast ratio of two hex colours (for the palettes' warning). */
export function contrastRatio(a, b) {
  const luminance = (hex) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  if (!/^#[0-9a-f]{6}$/i.test(a ?? '') || !/^#[0-9a-f]{6}$/i.test(b ?? '')) return Infinity;
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Black or white, whichever is easier to read on the colour. */
export function readable(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return 'currentColor';
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).map((value) => ((value / 255) <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#000000' : '#ffffff';
}
