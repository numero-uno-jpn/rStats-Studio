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
