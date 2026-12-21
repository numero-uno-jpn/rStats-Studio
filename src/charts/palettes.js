// The chart builder's colour palettes (settings "palette", charts/chart-options.js). Groups take the colours in order;
// with one colour, the first is used. "theme" follows the theme (--theme-chart-series-*); "gradient" runs from a base
// colour to a light tint, mixed in oklch. Several sets follow ReactiveStat's (chic, subway).
import { contrastRatio, hexToOklch, oklchToHex } from './theme-colors.js';

export const PALETTES = {
  theme: null,
  okabeIto: ['#0072b2', '#e69f00', '#009e73', '#cc79a7', '#56b4e9', '#d55e00', '#f0e442'],
  tableau: ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#ff9da7', '#9c755f', '#bab0ac'],
  chic: ['#0d4d8b', '#bf5f00', '#1e7a1a', '#9b1e1e', '#6b4c9a', '#6e3d2e', '#b7267a', '#606060', '#878c00', '#0e747d'],
  subway: ['#ff9500', '#009bbf', '#009944', '#f62e36', '#8f76d6', '#00ac9b', '#9c5e31', '#b6007a', '#b5b5ac', '#a9cc51'],
  pastel: ['#96d38c', '#febfb3', '#e1396c', '#fddc22', '#f4a460', '#7b68ee', '#90ee90', '#e6e6fa'],
  grey: ['#262626', '#525252', '#737373', '#969696', '#b8b8b8', '#d6d6d6'],
  gradient: null,
};
export const PALETTE_IDS = Object.keys(PALETTES);
export const GRADIENT_STEPS = 6;

/**
 * The colours of a palette, before reordering: the theme's series, a gradient around `base`, or a fixed set. The
 * gradient keeps the base's hue and runs from a shade (darker) to a tint (lighter, less saturated), starting on the
 * side that stands out from the background (the shade on a light background, the tint on a dark one).
 */
export function paletteBaseColors(id, { series = [], base = '#1d4ed8', background = '#ffffff' } = {}) {
  if (id === 'gradient') {
    const [L, C, h] = hexToOklch(/^#[0-9a-f]{6}$/i.test(base) ? base : '#1d4ed8');
    const shade = [Math.max(0.2, L * 0.55), C * 0.9, h];
    const tint = [L + (0.97 - L) * 0.75, C * 0.35, h];
    const steps = Array.from({ length: GRADIENT_STEPS }, (_, index) => {
      const k = index / (GRADIENT_STEPS - 1);
      return oklchToHex([shade[0] + (tint[0] - shade[0]) * k, shade[1] + (tint[1] - shade[1]) * k, h]);
    });
    return contrastRatio(steps[0], background) >= contrastRatio(steps[steps.length - 1], background) ? steps : steps.reverse();
  }
  return (id === 'theme' || !PALETTES[id] ? series : PALETTES[id]).filter(Boolean);
}

/** The palette in the user's order (`order`: indexes of the base colours; ignored when it does not fit). */
export function paletteColors(id, { series, base, background, order } = {}) {
  const colors = paletteBaseColors(id, { series, base, background });
  const valid = Array.isArray(order) && order.length === colors.length && order.every((index) => Number.isInteger(index) && index >= 0 && index < colors.length) && new Set(order).size === colors.length;
  return valid ? order.map((index) => colors[index]) : colors;
}

/** The order after moving the colour at `from` to `to` (drag and drop, or the arrow keys). */
export function movePaletteColor(order, length, from, to) {
  const current = Array.isArray(order) && order.length === length ? [...order] : Array.from({ length }, (_, index) => index);
  if (from === to || from < 0 || to < 0 || from >= length || to >= length) return current;
  const [moved] = current.splice(from, 1);
  current.splice(to, 0, moved);
  return current;
}
